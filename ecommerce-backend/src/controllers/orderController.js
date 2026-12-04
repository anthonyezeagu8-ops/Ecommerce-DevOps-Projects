const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const catchAsync = require('../utils/catchAsync');
const ApiFeatures = require('../utils/apiFeatures');
const generateOrderNumber = require('../utils/generateOrderNumber');
const { calculateShippingFee } = require('./shippingController');

// POST /api/v1/orders — create an order from the user's current cart
const createOrder = catchAsync(async (req, res, next) => {
  const { shippingAddress, shippingMethod = 'standard' } = req.body;
  if (!shippingAddress) return next(ApiError.badRequest('Shipping address is required.'));

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) return next(ApiError.badRequest('Your cart is empty.'));

  // Verify stock availability for every item before committing the order
  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product.isActive) {
      return next(ApiError.badRequest(`Product "${product?.name || item.product}" is no longer available.`));
    }
    const availableStock = item.variantId ? product.variants.id(item.variantId)?.stock ?? 0 : product.stock;
    if (availableStock < item.quantity) {
      return next(ApiError.badRequest(`Insufficient stock for "${product.name}".`));
    }
  }

  const subtotal = cart.subtotal;
  const discount = cart.discount;
  const totalWeight = cart.items.reduce(
    (sum, item) => sum + (item.product.weightGrams || 0) * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee({
    method: shippingMethod,
    weightGrams: totalWeight,
    subtotal: subtotal - discount,
  });
  const total = subtotal - discount + shippingFee;

  const orderItems = cart.items.map((item) => {
    const variant = item.variantId ? item.product.variants.id(item.variantId) : null;
    return {
      product: item.product._id,
      name: item.product.name,
      image: item.product.images?.[0]?.url,
      variantId: item.variantId,
      variantLabel: variant ? `${variant.name}: ${variant.value}` : undefined,
      quantity: item.quantity,
      price: item.price,
    };
  });

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    shippingMethod,
    shippingFee,
    subtotal,
    discount,
    couponCode: cart.coupon?.code,
    total,
    expiresAt: new Date(Date.now() + 30 * 60 * 1000),
  });

  // Decrement stock for each purchased item/variant
  await Promise.all(
    cart.items.map((item) => {
      if (item.variantId) {
        return Product.updateOne(
          { _id: item.product._id, 'variants._id': item.variantId },
          { $inc: { 'variants.$.stock': -item.quantity, stock: -item.quantity } }
        );
      }
      return Product.updateOne({ _id: item.product._id }, { $inc: { stock: -item.quantity } });
    })
  );

  cart.items = [];
  cart.coupon = undefined;
  await cart.save();

  await Notification.create({
    user: req.user._id,
    type: 'order',
    title: 'Order placed',
    message: `Your order ${order.orderNumber} has been placed successfully.`,
    link: `/orders/${order._id}`,
  });

  res.status(201).json(new ApiResponse(201, order, 'Order created. Proceed to payment.'));
});

// GET /api/v1/orders
const getMyOrders = catchAsync(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const features = new ApiFeatures(Order.find(filter), req.query).sort().paginate();
  const orders = await features.query;
  const total = await Order.countDocuments(filter);

  res.status(200).json(
    new ApiResponse(200, { orders, pagination: { ...features.pagination, total } }, 'Orders retrieved.')
  );
});

// GET /api/v1/orders/:id
const getOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) return next(ApiError.notFound('Order not found.'));

  const isOwner = String(order.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return next(ApiError.forbidden('You do not have access to this order.'));
  }

  res.status(200).json(new ApiResponse(200, order, 'Order retrieved.'));
});

// GET /api/v1/orders/track/:orderNumber
const trackOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber });
  if (!order) return next(ApiError.notFound('Order not found.'));

  const isOwner = String(order.user) === String(req.user?._id);
  if (!isOwner && req.user?.role !== 'admin') {
    return next(ApiError.forbidden('You do not have access to this order.'));
  }

  res.status(200).json(
    new ApiResponse(
      200,
      {
        orderNumber: order.orderNumber,
        status: order.status,
        statusHistory: order.statusHistory,
        shippingProvider: order.shippingProvider,
        trackingNumber: order.trackingNumber,
      },
      'Tracking information retrieved.'
    )
  );
});

// PUT /api/v1/orders/:id/cancel
const cancelOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) return next(ApiError.notFound('Order not found.'));

  if (String(order.user) !== String(req.user._id)) {
    return next(ApiError.forbidden('You can only cancel your own orders.'));
  }
  if (['shipped', 'delivered', 'cancelled', 'refunded'].includes(order.status)) {
    return next(ApiError.badRequest(`Order cannot be cancelled once it is ${order.status}.`));
  }

  order.status = 'cancelled';
  order.cancelledAt = new Date();
  order.cancelReason = req.body.reason || 'Cancelled by customer';
  await order.save();

  // Restock items
  await Promise.all(
    order.items.map((item) => {
      if (item.variantId) {
        return Product.updateOne(
          { _id: item.product, 'variants._id': item.variantId },
          { $inc: { 'variants.$.stock': item.quantity, stock: item.quantity } }
        );
      }
      return Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
    })
  );

  res.status(200).json(new ApiResponse(200, order, 'Order cancelled.'));
});

// ---------- Admin ----------

// GET /api/v1/admin/orders
const getAllOrders = catchAsync(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

  const features = new ApiFeatures(Order.find(filter).populate('user', 'firstName lastName email'), req.query)
    .sort()
    .paginate();
  const orders = await features.query;
  const total = await Order.countDocuments(filter);

  res.status(200).json(
    new ApiResponse(200, { orders, pagination: { ...features.pagination, total } }, 'Orders retrieved.')
  );
});

// PUT /api/v1/admin/orders/:id/status
const updateOrderStatus = catchAsync(async (req, res, next) => {
  const { status, note } = req.body;
  const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];
  if (!validStatuses.includes(status)) return next(ApiError.badRequest('Invalid order status.'));

  const order = await Order.findById(req.params.id);
  if (!order) return next(ApiError.notFound('Order not found.'));

  order.status = status;
  if (note) order.statusHistory[order.statusHistory.length - 1].note = note;
  await order.save();

  await Notification.create({
    user: order.user,
    type: 'order',
    title: 'Order status updated',
    message: `Your order ${order.orderNumber} is now "${status}".`,
    link: `/orders/${order._id}`,
  });

  res.status(200).json(new ApiResponse(200, order, 'Order status updated.'));
});

// PUT /api/v1/admin/orders/:id/assign-shipping
const assignShipping = catchAsync(async (req, res, next) => {
  const { shippingProvider, trackingNumber } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return next(ApiError.notFound('Order not found.'));

  order.shippingProvider = shippingProvider;
  order.trackingNumber = trackingNumber;
  await order.save();

  res.status(200).json(new ApiResponse(200, order, 'Shipping details assigned.'));
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrder,
  trackOrder,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  assignShipping,
};
