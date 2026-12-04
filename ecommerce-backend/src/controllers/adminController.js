const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const catchAsync = require('../utils/catchAsync');

// GET /api/v1/admin/dashboard/stats
const getDashboardStats = catchAsync(async (req, res) => {
  const [totalOrders, totalUsers, totalProducts, salesAgg, topProducts, ordersByStatus] = await Promise.all([
    Order.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, totalSales: { $sum: '$total' }, orderCount: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $unwind: '$items' },
      { $group: { _id: '$items.product', name: { $first: '$items.name' }, unitsSold: { $sum: '$items.quantity' } } },
      { $sort: { unitsSold: -1 } },
      { $limit: 5 },
    ]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        totalOrders,
        totalUsers,
        totalProducts,
        totalSales: salesAgg[0]?.totalSales || 0,
        paidOrderCount: salesAgg[0]?.orderCount || 0,
        topProducts,
        ordersByStatus,
      },
      'Dashboard stats retrieved.'
    )
  );
});

// GET /api/v1/admin/users
const getUsers = catchAsync(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;

  const users = await User.find(filter).sort('-createdAt');
  res.status(200).json(new ApiResponse(200, users, 'Users retrieved.'));
});

// PUT /api/v1/admin/users/:id/role
const updateUserRole = catchAsync(async (req, res, next) => {
  const { role } = req.body;
  if (!['customer', 'admin', 'seller'].includes(role)) {
    return next(ApiError.badRequest('Invalid role. Must be customer, admin, or seller.'));
  }

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true });
  if (!user) return next(ApiError.notFound('User not found.'));

  res.status(200).json(new ApiResponse(200, user, 'User role updated.'));
});

// GET /api/v1/admin/analytics?period=daily|weekly|monthly
const getAnalytics = catchAsync(async (req, res) => {
  const period = req.query.period || 'monthly';
  const dateFormat = { daily: '%Y-%m-%d', weekly: '%Y-%U', monthly: '%Y-%m' }[period] || '%Y-%m';

  const analytics = await Order.aggregate([
    { $match: { paymentStatus: 'paid' } },
    {
      $group: {
        _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
        sales: { $sum: '$total' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json(new ApiResponse(200, { period, analytics }, 'Analytics retrieved.'));
});

module.exports = { getDashboardStats, getUsers, updateUserRole, getAnalytics };
