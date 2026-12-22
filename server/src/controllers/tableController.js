const Table = require('../models/Table');
const Order = require('../models/Order');

// @desc    Get all tables with current status and active order
// @route   GET /api/tables
const getTables = async (req, res, next) => {
  try {
    const { section, status } = req.query;
    const query = {};
    if (section && section !== 'All') query.section = section;
    if (status && status !== 'All') query.status = status;

    const tables = await Table.find(query)
      .populate({
        path: 'currentOrder',
        populate: { path: 'waiter', select: 'name role' },
      })
      .populate('assignedWaiter', 'name role')
      .sort({ tableNumber: 1 });

    res.json({ success: true, count: tables.length, tables });
  } catch (error) {
    next(error);
  }
};

// @desc    Update table status
// @route   PATCH /api/tables/:id/status
const updateTableStatus = async (req, res, next) => {
  try {
    const { status, assignedWaiter } = req.body;
    const table = await Table.findById(req.params.id);

    if (!table) {
      return res.status(404).json({ success: false, message: 'Table not found' });
    }

    if (status) table.status = status;
    if (assignedWaiter !== undefined) table.assignedWaiter = assignedWaiter;

    // If marked Available, ensure currentOrder is cleared
    if (status === 'Available') {
      table.currentOrder = null;
      table.isMerged = false;
      table.mergedWith = [];
    }

    await table.save();

    const populatedTable = await Table.findById(table._id)
      .populate('currentOrder')
      .populate('assignedWaiter', 'name');

    // Broadcast table status update
    const io = req.app.get('io');
    if (io) {
      io.emit('table_status_updated', {
        tableId: table._id,
        table: populatedTable,
      });
    }

    res.json({ success: true, table: populatedTable });
  } catch (error) {
    next(error);
  }
};

// @desc    Transfer or Merge Table Order
// @route   POST /api/tables/:id/transfer
const transferTable = async (req, res, next) => {
  try {
    const sourceTableId = req.params.id;
    const { targetTableId, action } = req.body; // action: 'transfer' | 'merge'

    const sourceTable = await Table.findById(sourceTableId);
    const targetTable = await Table.findById(targetTableId);

    if (!sourceTable || !targetTable) {
      return res.status(404).json({ success: false, message: 'Source or target table not found' });
    }

    if (!sourceTable.currentOrder) {
      return res.status(400).json({ success: false, message: 'Source table has no active order to transfer' });
    }

    const order = await Order.findById(sourceTable.currentOrder);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Active order not found' });
    }

    if (action === 'transfer') {
      if (targetTable.status !== 'Available') {
        return res.status(400).json({ success: false, message: 'Target table must be Available to transfer an order' });
      }

      // Reassign order to target table
      order.table = targetTable._id;
      await order.save();

      targetTable.currentOrder = order._id;
      targetTable.status = 'Occupied';
      targetTable.assignedWaiter = sourceTable.assignedWaiter;
      await targetTable.save();

      sourceTable.currentOrder = null;
      sourceTable.status = 'Needs Cleaning';
      await sourceTable.save();
    } else if (action === 'merge') {
      // Merge tables
      if (targetTable.status === 'Occupied' && targetTable.currentOrder) {
        const targetOrder = await Order.findById(targetTable.currentOrder);
        if (targetOrder) {
          // Combine items into target order
          targetOrder.items.push(...order.items);
          targetOrder.subtotal += order.subtotal;
          targetOrder.taxes.totalTax += order.taxes.totalTax;
          targetOrder.grandTotal += order.grandTotal;
          await targetOrder.save();

          // Cancel or mark source order merged
          order.orderStatus = 'Cancelled';
          await order.save();
        }
      }

      sourceTable.isMerged = true;
      sourceTable.mergedWith.push(targetTable._id);
      sourceTable.status = 'Occupied';
      await sourceTable.save();
    }

    const io = req.app.get('io');
    if (io) {
      const allTables = await Table.find().populate('currentOrder').populate('assignedWaiter', 'name');
      io.emit('tables_bulk_updated', allTables);
    }

    res.json({ success: true, message: `Table successfully ${action}red` });
  } catch (error) {
    next(error);
  }
};

// @desc    Create Table (Admin)
// @route   POST /api/tables
const createTable = async (req, res, next) => {
  try {
    const table = new Table(req.body);
    await table.save();
    res.status(201).json({ success: true, table });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTables, updateTableStatus, transferTable, createTable };
