const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const catchAsync = require('../utils/catchAsync');

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
};

const populateCart = (cart) => cart.populate({
  path: 'items.product',
  select: 'name price images stock variants isActive',
});

const getVariantPrice = (product, variantId) => {
  if (!variantId) return product.price;
  const variant = product.variants.id(variantId);
  if (!variant) throw ApiError.badRequest('Invalid product variant.');
  return product.price + (variant.priceModifier || 0);
};

// GET /api/v1/cart
const getCart = catchAsync(async (req, res) => {
  const cart = await populateCart(await getOrCreateCart(req.user._id));
  res.status(200).json(new ApiResponse(200, cart, 'Cart retrieved.'));
});

// POST /api/v1/cart/items
const addItem = catchAsync(async (req, res, next) => {
  const { productId, quantity = 1, variantId = null } = req.body;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) return next(ApiError.notFound('Product not found.'));

  const availableStock = variantId ? product.variants.id(variantId)?.stock ?? 0 : product.stock;
  if (availableStock < quantity) return next(ApiError.badRequest('Insufficient stock for this product.'));

  const price = getVariantPrice(product, variantId);
  const cart = await getOrCreateCart(req.user._id);

  const existingItem = cart.items.find(
    (item) => String(item.product) === String(productId) && String(item.variantId || '') === String(variantId || '')
  );

  if (existingItem) {
    existingItem.quantity += Number(quantity);
  } else {
    cart.items.push({ product: productId, variantId, quantity, price });
  }

  await cart.save();
  res.status(200).json(new ApiResponse(200, await populateCart(cart), 'Item added to cart.'));
});

// PUT /api/v1/cart/items/:itemId
const updateItem = catchAsync(async (req, res, next) => {
  const { quantity } = req.body;
  if (!quantity || quantity < 1) return next(ApiError.badRequest('Quantity must be at least 1.'));

  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) return next(ApiError.notFound('Cart item not found.'));

  item.quantity = quantity;
  await cart.save();

  res.status(200).json(new ApiResponse(200, await populateCart(cart), 'Cart item updated.'));
});

// DELETE /api/v1/cart/items/:itemId
const removeItem = catchAsync(async (req, res, next) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) return next(ApiError.notFound('Cart item not found.'));

  item.deleteOne();
  await cart.save();

  res.status(200).json(new ApiResponse(200, await populateCart(cart), 'Item removed from cart.'));
});

// DELETE /api/v1/cart
const clearCart = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  cart.coupon = undefined;
  await cart.save();

  res.status(200).json(new ApiResponse(200, cart, 'Cart cleared.'));
});

// POST /api/v1/cart/apply-coupon
const applyCoupon = catchAsync(async (req, res, next) => {
  const { code } = req.body;
  if (!code) return next(ApiError.badRequest('Coupon code is required.'));

  const cart = await getOrCreateCart(req.user._id);
  const coupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (!coupon) return next(ApiError.notFound('Coupon not found.'));

  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (!coupon.isValid(subtotal)) {
    return next(ApiError.badRequest('This coupon is invalid, expired, or the order does not meet its minimum amount.'));
  }

  cart.coupon = {
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
  };
  await cart.save();

  res.status(200).json(new ApiResponse(200, await populateCart(cart), 'Coupon applied.'));
});

// DELETE /api/v1/cart/remove-coupon
const removeCoupon = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.coupon = undefined;
  await cart.save();

  res.status(200).json(new ApiResponse(200, await populateCart(cart), 'Coupon removed.'));
});

module.exports = { getCart, addItem, updateItem, removeItem, clearCart, applyCoupon, removeCoupon };
