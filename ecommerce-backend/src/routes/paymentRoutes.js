const express = require('express');
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// NOTE: the webhook route is mounted separately in app.js (before the JSON body
// parser) so we can capture the raw request body needed for signature verification.

router.post('/initialize', protect, paymentController.initializePayment);
router.get('/verify', protect, paymentController.verifyPayment);
router.get('/history', protect, paymentController.getPaymentHistory);

module.exports = router;
