const express = require('express');
const adminController = require('../controllers/adminController');
const orderController = require('../controllers/orderController');
const paymentController = require('../controllers/paymentController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

router.use(protect, restrictTo('admin'));

router.get('/dashboard/stats', adminController.getDashboardStats);
router.get('/users', adminController.getUsers);
router.put('/users/:id/role', adminController.updateUserRole);
router.get('/analytics', adminController.getAnalytics);

router.get('/orders', orderController.getAllOrders);
router.put('/orders/:id/status', orderController.updateOrderStatus);
router.put('/orders/:id/assign-shipping', orderController.assignShipping);

router.get('/payments', paymentController.getAllPayments);

module.exports = router;
