const Order = require('../models/Order');
const Table = require('../models/Table');
const MenuItem = require('../models/MenuItem');
const InventoryItem = require('../models/InventoryItem');
const Settings = require('../models/Settings');
const { calculateOrderTotals, generateReceiptPayload } = require('../utils/receiptGenerator');

// Helper to generate sequential order number
const generateOrderNumber = async () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const count = await Order.countDocuments();
  return `ORD-${dateStr}-${String(count + 1).padStart(4, '0')}`;
};

// @desc    Create new Order (Dine-In, Takeaway, Delivery)
// @route   POST /api/orders
const createOrder = async (req, res, next) => {
  try {
    const { orderType, tableId, items, discount, customerInfo } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'An order must contain at least one item' });
    }

    if (orderType === 'Dine-In' && !tableId) {
      return res.status(400).json({ success: false, message: 'Table selection is required for Dine-In orders' });
    }

    // Fetch restaurant tax settings
    const settings = await Settings.findOne() || { cgstRate: 2.5, sgstRate: 2.5 };

    // Validate and build enriched item list
    const enrichedItems = [];
    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem) {
        return res.status(404).json({ success: false, message: `Menu item not found: ${item.menuItem}` });
      }

      if (!menuItem.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `Item "${menuItem.name}" is currently marked Out of Stock (86).`,
        });
      }

      enrichedItems.push({
        menuItem: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity || 1,
        spiceLevel: item.spiceLevel || 'Medium',
        selectedAddOns: item.selectedAddOns || [],
        kitchenNotes: item.kitchenNotes || '',
        itemStatus: 'Pending',
      });
    }

    // Compute totals
    const totals = calculateOrderTotals(
      enrichedItems,
      discount,
      settings.cgstRate || 2.5,
      settings.sgstRate || 2.5
    );

    const orderNumber = await generateOrderNumber();

    const order = new Order({
      orderNumber,
      orderType: orderType || 'Dine-In',
      table: tableId || null,
      customerInfo: customerInfo || {},
      waiter: req.user ? req.user._id : null,
      items: enrichedItems,
      orderStatus: 'Pending',
      kitchenTimer: {
        startedAt: new Date(),
      },
      subtotal: totals.subtotal,
      discount: {
        type: discount?.type || 'percentage',
        value: discount?.value || 0,
        amount: totals.discountAmount,
      },
      taxes: {
        cgst: totals.cgstAmount,
        sgst: totals.sgstAmount,
        totalTax: totals.totalTax,
      },
      grandTotal: totals.grandTotal,
      isParked: false,
    });

    await order.save();

    // If Dine-In, update Table status to Occupied and assign currentOrder
    let table = null;
    if (orderType === 'Dine-In' && tableId) {
      table = await Table.findByIdAndUpdate(
        tableId,
        {
          status: 'Occupied',
          currentOrder: order._id,
          assignedWaiter: req.user ? req.user._id : null,
        },
        { new: true }
      ).populate('assignedWaiter', 'name');
    }

    const populatedOrder = await Order.findById(order._id)
      .populate('table', 'tableNumber section capacity')
      .populate('waiter', 'name role')
      .populate('items.menuItem', 'name price category dietaryType');

    // Emit Socket.io events
    const io = req.app.get('io');
    if (io) {
      // 1. Send live ticket to KDS with sound chime trigger
      io.emit('new_order', {
        order: populatedOrder,
        alertChime: true,
      });

      // 2. Broadcast table status change to Floor Plan
      if (table) {
        io.emit('table_status_updated', {
          tableId: table._id,
          table,
        });
      }
    }

    res.status(201).json({ success: true, order: populatedOrder });
  } catch (error) {
    next(error);
  }
};

// @desc    Get orders with optional status/type filter
// @route   GET /api/orders
const getOrders = async (req, res, next) => {
  try {
    const { status, orderType, activeOnly, isParked } = req.query;
    const query = {};

    if (status && status !== 'All') {
      query.orderStatus = status;
    }

    if (activeOnly === 'true') {
      query.orderStatus = { $nin: ['Completed', 'Cancelled'] };
    }

    if (orderType && orderType !== 'All') {
      query.orderType = orderType;
    }

    if (isParked !== undefined) {
      query.isParked = isParked === 'true';
    }

    const orders = await Order.find(query)
      .populate('table', 'tableNumber section capacity')
      .populate('waiter', 'name role')
      .populate('items.menuItem', 'name dietaryType')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order details
// @route   GET /api/orders/:id
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('table', 'tableNumber section capacity')
      .populate('waiter', 'name role')
      .populate('items.menuItem', 'name price category dietaryType');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order workflow status (Pending -> Preparing -> Ready -> Served)
// @route   PATCH /api/orders/:id/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, itemId, itemStatus } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Update individual item status if itemId provided
    if (itemId && itemStatus) {
      const item = order.items.id(itemId);
      if (item) {
        item.itemStatus = itemStatus;
      }
    }

    // Update overall order status
    if (status) {
      order.orderStatus = status;
      if (status === 'Preparing' && !order.kitchenTimer.startedAt) {
        order.kitchenTimer.startedAt = new Date();
      } else if (status === 'Ready') {
        order.kitchenTimer.readyAt = new Date();
        // Also mark all items Ready if not already
        order.items.forEach((it) => {
          if (it.itemStatus === 'Pending' || it.itemStatus === 'Preparing') {
            it.itemStatus = 'Ready';
          }
        });
      } else if (status === 'Served') {
        order.kitchenTimer.servedAt = new Date();
        order.items.forEach((it) => (it.itemStatus = 'Served'));
      }
    }

    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate('table', 'tableNumber section capacity')
      .populate('waiter', 'name role');

    // Broadcast status change to KDS and POS
    const io = req.app.get('io');
    if (io) {
      io.emit('order_status_updated', {
        orderId: order._id,
        orderStatus: order.orderStatus,
        order: populatedOrder,
      });
    }

    res.json({ success: true, order: populatedOrder });
  } catch (error) {
    next(error);
  }
};

// @desc    Hold / Park Order or Toggle Park State
// @route   PATCH /api/orders/:id/park
const toggleParkOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.isParked = !order.isParked;
    await order.save();

    res.json({
      success: true,
      isParked: order.isParked,
      message: `Order #${order.orderNumber} ${order.isParked ? 'Parked' : 'Resumed'}`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Checkout Order, Process Payment, Auto-Deduct Inventory, Free Table
// @route   POST /api/orders/:id/checkout
const checkoutOrder = async (req, res, next) => {
  try {
    const { paymentMethod, splitDetails, discount } = req.body;
    const order = await Order.findById(req.params.id)
      .populate({
        path: 'items.menuItem',
        populate: {
          path: 'recipe.inventoryItem',
        },
      })
      .populate('table');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.orderStatus === 'Completed') {
      return res.status(400).json({ success: false, message: 'Order is already checked out and completed' });
    }

    // Apply any updated discount at checkout
    if (discount) {
      const settings = (await Settings.findOne()) || { cgstRate: 2.5, sgstRate: 2.5 };
      const totals = calculateOrderTotals(
        order.items,
        discount,
        settings.cgstRate || 2.5,
        settings.sgstRate || 2.5
      );
      order.discount = {
        type: discount.type,
        value: discount.value,
        amount: totals.discountAmount,
      };
      order.subtotal = totals.subtotal;
      order.taxes.cgst = totals.cgstAmount;
      order.taxes.sgst = totals.sgstAmount;
      order.taxes.totalTax = totals.totalTax;
      order.grandTotal = totals.grandTotal;
    }

    // Record payment
    order.payment = {
      method: paymentMethod || 'Cash',
      splitDetails: splitDetails || [],
      paidAt: new Date(),
      status: 'Paid',
    };
    order.orderStatus = 'Completed';
    await order.save();

    // Auto-deduct inventory based on recipes
    const lowStockAlerts = [];
    for (const item of order.items) {
      const menuItem = item.menuItem;
      if (menuItem && menuItem.recipe && menuItem.recipe.length > 0) {
        for (const ingredient of menuItem.recipe) {
          const invId = ingredient.inventoryItem?._id || ingredient.inventoryItem;
          const totalDeduction = Number(ingredient.quantityRequired) * Number(item.quantity);

          if (invId) {
            const updatedInv = await InventoryItem.findByIdAndUpdate(
              invId,
              { $inc: { currentStock: -totalDeduction } },
              { new: true }
            );

            // Check if stock fell below minimum threshold
            if (updatedInv && updatedInv.currentStock <= updatedInv.minThreshold) {
              lowStockAlerts.push({
                id: updatedInv._id,
                name: updatedInv.name,
                currentStock: updatedInv.currentStock,
                minThreshold: updatedInv.minThreshold,
                unit: updatedInv.unit,
              });
            }
          }
        }
      }
    }

    // Free the table and mark status as 'Needs Cleaning'
    let updatedTable = null;
    if (order.table) {
      updatedTable = await Table.findByIdAndUpdate(
        order.table._id || order.table,
        {
          status: 'Needs Cleaning',
          currentOrder: null,
          isMerged: false,
          mergedWith: [],
        },
        { new: true }
      );
    }

    // Fetch settings for thermal invoice
    const settings = await Settings.findOne();
    const receiptPayload = generateReceiptPayload(order, settings);

    // Broadcast socket updates
    const io = req.app.get('io');
    if (io) {
      if (updatedTable) {
        io.emit('table_status_updated', {
          tableId: updatedTable._id,
          table: updatedTable,
        });
      }

      io.emit('order_status_updated', {
        orderId: order._id,
        orderStatus: 'Completed',
        order,
      });

      if (lowStockAlerts.length > 0) {
        io.emit('low_stock_alert', lowStockAlerts);
      }
    }

    res.json({
      success: true,
      message: 'Order checked out and paid successfully',
      order,
      receipt: receiptPayload,
      lowStockAlerts,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  toggleParkOrder,
  checkoutOrder,
};
