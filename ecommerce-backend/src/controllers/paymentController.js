const { v4: uuidv4 } = require('uuid');
const Payment = require('../models/Payment');
const Order = require('../models/Order');
const User = require('../models/User');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const catchAsync = require('../utils/catchAsync');
const logger = require('../utils/logger');
const env = require('../config/env');
const paystackService = require('../services/paystackService');
const { sendOrderConfirmationEmail } = require('../services/emailService');

// POST /api/v1/payments/initialize
const initializePayment = catchAsync(async (req, res, next) => {
  const { orderId } = req.body;
  if (!orderId) return next(ApiError.badRequest('orderId is required.'));

  const order = await Order.findById(orderId);
  if (!order) return next(ApiError.notFound('Order not found.'));
  if (String(order.user) !== String(req.user._id)) {
    return next(ApiError.forbidden('You do not have access to this order.'));
  }
  if (order.paymentStatus === 'paid') {
    return next(ApiError.badRequest('This order has already been paid for.'));
  }

  const reference = `PSK-${uuidv4()}`;

  const paystackResponse = await paystackService.initializeTransaction({
    email: req.user.email,
    amount: order.total,
    reference,
    metadata: { orderId: String(order._id), orderNumber: order.orderNumber, userId: String(req.user._id) },
    callback_url: `${env.CLIENT_URL}/payment/callback`,
  });

  const payment = await Payment.create({
    user: req.user._id,
    order: order._id,
    reference,
    amount: order.total,
    authorizationUrl: paystackResponse.data.authorization_url,
    rawResponse: paystackResponse,
  });

  order.paymentReference = reference;
  await order.save();

  res.status(200).json(
    new ApiResponse(
      200,
      { authorizationUrl: paystackResponse.data.authorization_url, reference, payment },
      'Payment initialized.'
    )
  );
});

// GET /api/v1/payments/verify?reference=...
const verifyPayment = catchAsync(async (req, res, next) => {
  const { reference } = req.query;
  if (!reference) return next(ApiError.badRequest('reference is required.'));

  const payment = await Payment.findOne({ reference });
  if (!payment) return next(ApiError.notFound('Payment record not found.'));

  const verification = await paystackService.verifyTransaction(reference);
  const { status, channel, paid_at: paidAt, gateway_response: gatewayResponse } = verification.data;

  payment.status = status === 'success' ? 'success' : 'failed';
  payment.channel = channel;
  payment.paidAt = paidAt ? new Date(paidAt) : undefined;
  payment.gatewayResponse = gatewayResponse;
  payment.rawResponse = verification;
  await payment.save();

  if (status === 'success') {
    const order = await Order.findById(payment.order);
    if (order && order.paymentStatus !== 'paid') {
      order.paymentStatus = 'paid';
      if (order.status === 'pending') order.status = 'processing';
      await order.save();

      const user = await User.findById(order.user);
      if (user) await sendOrderConfirmationEmail(user.email, order);

      await Notification.create({
        user: order.user,
        type: 'payment',
        title: 'Payment successful',
        message: `Payment for order ${order.orderNumber} was successful.`,
        link: `/orders/${order._id}`,
      });
    }
  }

  res.status(200).json(new ApiResponse(200, payment, 'Payment verified.'));
});

// POST /api/v1/payments/webhook — Paystack server-to-server event
const paystackWebhook = catchAsync(async (req, res) => {
  const signature = req.headers['x-paystack-signature'];
  const isValid = paystackService.verifyWebhookSignature(req.rawBody, signature);

  if (!isValid) {
    logger.warn('Received Paystack webhook with invalid signature');
    return res.status(401).json({ success: false, message: 'Invalid signature' });
  }

  const event = req.body;

  if (event.event === 'charge.success') {
    const { reference, status, channel, paid_at: paidAt, gateway_response: gatewayResponse } = event.data;

    const payment = await Payment.findOne({ reference });
    if (payment && payment.status !== 'success') {
      payment.status = status === 'success' ? 'success' : payment.status;
      payment.channel = channel;
      payment.paidAt = paidAt ? new Date(paidAt) : undefined;
      payment.gatewayResponse = gatewayResponse;
      await payment.save();

      const order = await Order.findById(payment.order);
      if (order && order.paymentStatus !== 'paid') {
        order.paymentStatus = 'paid';
        if (order.status === 'pending') order.status = 'processing';
        await order.save();
      }
    }
  }

  // Always acknowledge receipt so Paystack does not keep retrying
  res.status(200).json({ received: true });
});

// GET /api/v1/payments/history
const getPaymentHistory = catchAsync(async (req, res) => {
  const payments = await Payment.find({ user: req.user._id }).sort('-createdAt').populate('order', 'orderNumber total status');
  res.status(200).json(new ApiResponse(200, payments, 'Payment history retrieved.'));
});

// GET /api/v1/admin/payments
const getAllPayments = catchAsync(async (req, res) => {
  const payments = await Payment.find()
    .sort('-createdAt')
    .populate('user', 'firstName lastName email')
    .populate('order', 'orderNumber total status');

  res.status(200).json(new ApiResponse(200, payments, 'All payments retrieved.'));
});

module.exports = {
  initializePayment,
  verifyPayment,
  paystackWebhook,
  getPaymentHistory,
  getAllPayments,
};
