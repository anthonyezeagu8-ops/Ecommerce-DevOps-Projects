const express = require('express');
const orderController = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.post('/', orderController.createOrder);
router.get('/', orderController.getMyOrders);
router.get('/track/:orderNumber', orderController.trackOrder);
router.get('/:id', orderController.getOrder);
router.put('/:id/cancel', orderController.cancelOrder);

module.exports = router;
