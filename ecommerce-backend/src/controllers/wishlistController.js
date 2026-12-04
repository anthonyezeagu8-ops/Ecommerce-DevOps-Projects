const Wishlist = require('../models/Wishlist');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const catchAsync = require('../utils/catchAsync');

const getOrCreateWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) wishlist = await Wishlist.create({ user: userId, products: [] });
  return wishlist;
};

// GET /api/v1/wishlist
const getWishlist = catchAsync(async (req, res) => {
  const wishlist = await (await getOrCreateWishlist(req.user._id)).populate({
    path: 'products',
    select: 'name price images stock ratingsAverage',
  });
  res.status(200).json(new ApiResponse(200, wishlist, 'Wishlist retrieved.'));
});

// POST /api/v1/wishlist/items
const addToWishlist = catchAsync(async (req, res, next) => {
  const { productId } = req.body;
  if (!productId) return next(ApiError.badRequest('productId is required.'));

  const wishlist = await getOrCreateWishlist(req.user._id);
  if (!wishlist.products.some((p) => String(p) === String(productId))) {
    wishlist.products.push(productId);
    await wishlist.save();
  }

  res.status(200).json(new ApiResponse(200, wishlist, 'Product added to wishlist.'));
});

// DELETE /api/v1/wishlist/items/:productId
const removeFromWishlist = catchAsync(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  wishlist.products = wishlist.products.filter((p) => String(p) !== String(req.params.productId));
  await wishlist.save();

  res.status(200).json(new ApiResponse(200, wishlist, 'Product removed from wishlist.'));
});

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
