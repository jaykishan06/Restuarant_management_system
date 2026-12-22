const InventoryItem = require('../models/InventoryItem');

// @desc    Get all inventory items
// @route   GET /api/inventory
const getInventory = async (req, res, next) => {
  try {
    const { category } = req.query;
    const query = {};
    if (category && category !== 'All') {
      query.category = category;
    }

    const items = await InventoryItem.find(query).sort({ category: 1, name: 1 });
    res.json({ success: true, count: items.length, items });
  } catch (error) {
    next(error);
  }
};

// @desc    Get items below threshold
// @route   GET /api/inventory/low-stock
const getLowStockItems = async (req, res, next) => {
  try {
    const items = await InventoryItem.find({
      $expr: { $lte: ['$currentStock', '$minThreshold'] },
    }).sort({ currentStock: 1 });

    res.json({ success: true, count: items.length, items });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new inventory item (Admin/Manager)
// @route   POST /api/inventory
const createInventoryItem = async (req, res, next) => {
  try {
    const item = new InventoryItem(req.body);
    await item.save();
    res.status(201).json({ success: true, item });
  } catch (error) {
    next(error);
  }
};

// @desc    Update inventory item (Admin/Manager)
// @route   PUT /api/inventory/:id
const updateInventoryItem = async (req, res, next) => {
  try {
    const item = await InventoryItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found' });
    }

    res.json({ success: true, item });
  } catch (error) {
    next(error);
  }
};

// @desc    Quick Restock an Inventory Item
// @route   PATCH /api/inventory/:id/restock
const restockInventoryItem = async (req, res, next) => {
  try {
    const { quantityAdded } = req.body;
    if (!quantityAdded || Number(quantityAdded) <= 0) {
      return res.status(400).json({ success: false, message: 'Please provide a valid restock quantity > 0' });
    }

    const item = await InventoryItem.findByIdAndUpdate(
      req.params.id,
      {
        $inc: { currentStock: Number(quantityAdded) },
        $set: { lastRestocked: new Date() },
      },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found' });
    }

    res.json({
      success: true,
      item,
      message: `Successfully restocked ${quantityAdded} ${item.unit} of ${item.name}`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete inventory item (Admin)
// @route   DELETE /api/inventory/:id
const deleteInventoryItem = async (req, res, next) => {
  try {
    const item = await InventoryItem.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found' });
    }
    res.json({ success: true, message: 'Inventory item removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInventory,
  getLowStockItems,
  createInventoryItem,
  updateInventoryItem,
  restockInventoryItem,
  deleteInventoryItem,
};
