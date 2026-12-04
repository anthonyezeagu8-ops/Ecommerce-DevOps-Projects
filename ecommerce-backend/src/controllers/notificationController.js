const Notification = require('../models/Notification');
const ApiResponse = require('../utils/ApiResponse');
const catchAsync = require('../utils/catchAsync');

// GET /api/v1/notifications
const getNotifications = catchAsync(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort('-createdAt').limit(50);
  const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });

  res.status(200).json(new ApiResponse(200, { notifications, unreadCount }, 'Notifications retrieved.'));
});

// POST /api/v1/notifications/mark-read
const markAsRead = catchAsync(async (req, res) => {
  const { notificationIds } = req.body;

  const filter = { user: req.user._id };
  if (Array.isArray(notificationIds) && notificationIds.length) {
    filter._id = { $in: notificationIds };
  }

  await Notification.updateMany(filter, { isRead: true });

  res.status(200).json(new ApiResponse(200, null, 'Notifications marked as read.'));
});

module.exports = { getNotifications, markAsRead };
