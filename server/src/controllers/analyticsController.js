const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');

// @desc    Get Key Performance Indicators (KPIs)
// @route   GET /api/analytics/kpis
const getKPIs = async (req, res, next) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    // Aggregate today's completed revenue & order count
    const revenueStats = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: todayStart, $lte: todayEnd },
          orderStatus: { $ne: 'Cancelled' },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: {
              $cond: [{ $eq: ['$payment.status', 'Paid'] }, '$grandTotal', 0],
            },
          },
          completedOrders: {
            $sum: {
              $cond: [{ $eq: ['$orderStatus', 'Completed'] }, 1, 0],
            },
          },
          totalOrders: { $sum: 1 },
        },
      },
    ]);

    const activeOrdersCount = await Order.countDocuments({
      orderStatus: { $in: ['Pending', 'Preparing', 'Ready', 'Served'] },
    });

    const stats = revenueStats[0] || { totalRevenue: 0, completedOrders: 0, totalOrders: 0 };
    const avgOrderValue = stats.completedOrders > 0
      ? Math.round((stats.totalRevenue / stats.completedOrders) * 100) / 100
      : 0;

    res.json({
      success: true,
      kpis: {
        todaysRevenue: Math.round(stats.totalRevenue * 100) / 100,
        activeOrders: activeOrdersCount,
        totalOrdersToday: stats.totalOrders,
        completedOrdersToday: stats.completedOrders,
        avgOrderValue,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Peak Ordering Hours (Aggregation by hour of day)
// @route   GET /api/analytics/peak-hours
const getPeakHours = async (req, res, next) => {
  try {
    const peakHours = await Order.aggregate([
      {
        $match: {
          orderStatus: { $ne: 'Cancelled' },
        },
      },
      {
        $project: {
          hour: { $hour: { date: '$createdAt', timezone: '+05:30' } }, // Indian Standard Time default or local
          grandTotal: 1,
        },
      },
      {
        $group: {
          _id: '$hour',
          orderCount: { $sum: 1 },
          totalSales: { $sum: '$grandTotal' },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    // Format into 24-hour array
    const formatted = Array.from({ length: 24 }, (_, hour) => {
      const match = peakHours.find((h) => h._id === hour);
      const label = `${String(hour).padStart(2, '0')}:00`;
      return {
        hour: label,
        orderCount: match ? match.orderCount : 0,
        totalSales: match ? Math.round(match.totalSales) : 0,
      };
    });

    res.json({ success: true, peakHours: formatted });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Top 10 Selling Items (Volume & Revenue)
// @route   GET /api/analytics/top-items
const getTopSellingItems = async (req, res, next) => {
  try {
    const topItems = await Order.aggregate([
      {
        $match: {
          orderStatus: { $ne: 'Cancelled' },
        },
      },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.name',
          quantitySold: { $sum: '$items.quantity' },
          totalRevenue: {
            $sum: { $multiply: ['$items.price', '$items.quantity'] },
          },
        },
      },
      { $sort: { quantitySold: -1 } },
      { $limit: 8 },
      {
        $project: {
          name: '$_id',
          quantitySold: 1,
          totalRevenue: { $round: ['$totalRevenue', 2] },
          _id: 0,
        },
      },
    ]);

    res.json({ success: true, topItems });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Revenue Breakdown by Category
// @route   GET /api/analytics/category-revenue
const getRevenueByCategory = async (req, res, next) => {
  try {
    const categoryRevenue = await Order.aggregate([
      {
        $match: {
          orderStatus: { $ne: 'Cancelled' },
        },
      },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'menuitems',
          localField: 'items.menuItem',
          foreignField: '_id',
          as: 'menuInfo',
        },
      },
      { $unwind: { path: '$menuInfo', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'categories',
          localField: 'menuInfo.category',
          foreignField: '_id',
          as: 'categoryInfo',
        },
      },
      { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$categoryInfo.name',
          revenue: {
            $sum: { $multiply: ['$items.price', '$items.quantity'] },
          },
          itemCount: { $sum: '$items.quantity' },
        },
      },
      {
        $project: {
          category: { $ifNull: ['$_id', 'Other'] },
          revenue: { $round: ['$revenue', 2] },
          itemCount: 1,
          _id: 0,
        },
      },
      { $sort: { revenue: -1 } },
    ]);

    res.json({ success: true, categoryRevenue });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getKPIs,
  getPeakHours,
  getTopSellingItems,
  getRevenueByCategory,
};
