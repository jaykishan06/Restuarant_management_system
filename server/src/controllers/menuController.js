const MenuItem = require('../models/MenuItem');

// @desc    Get all menu items with search and filters
// @route   GET /api/menu
const getMenuItems = async (req, res, next) => {
  try {
    const { category, dietaryType, search, isAvailable } = req.query;
    const query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (dietaryType && dietaryType !== 'All') {
      query.dietaryType = dietaryType;
    }

    if (isAvailable !== undefined && isAvailable !== 'All') {
      query.isAvailable = isAvailable === 'true';
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const items = await MenuItem.find(query)
      .populate('category', 'name icon')
      .populate('recipe.inventoryItem', 'name unit currentStock minThreshold')
      .sort({ name: 1 });

    res.json({ success: true, count: items.length, items });
  } catch (error) {
    next(error);
  }
};

// @desc    Create menu item (Admin/Manager)
// @route   POST /api/menu
const createMenuItem = async (req, res, next) => {
  try {
    const item = new MenuItem(req.body);
    await item.save();

    const populated = await MenuItem.findById(item._id)
      .populate('category', 'name')
      .populate('recipe.inventoryItem', 'name unit');

    res.status(201).json({ success: true, item: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update menu item (Admin/Manager)
// @route   PUT /api/menu/:id
const updateMenuItem = async (req, res, next) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('category', 'name')
      .populate('recipe.inventoryItem', 'name unit');

    if (!item) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    res.json({ success: true, item });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle item availability (Out of Stock / In Stock)
// @route   PATCH /api/menu/:id/toggle-availability
const toggleAvailability = async (req, res, next) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    item.isAvailable = !item.isAvailable;
    await item.save();

    // Broadcast live event across all POS screens
    const io = req.app.get('io');
    if (io) {
      io.emit('item_availability_updated', {
        menuItemId: item._id,
        isAvailable: item.isAvailable,
        name: item.name,
      });
    }

    res.json({
      success: true,
      isAvailable: item.isAvailable,
      message: `${item.name} is now marked ${item.isAvailable ? 'In Stock' : 'Out of Stock (86)'}`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete menu item
// @route   DELETE /api/menu/:id
const deleteMenuItem = async (req, res, next) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }
    res.json({ success: true, message: 'Menu item deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMenuItems,
  createMenuItem,
  updateMenuItem,
  toggleAvailability,
  deleteMenuItem,
};
