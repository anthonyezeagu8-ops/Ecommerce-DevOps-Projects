const Review = require('../models/Review');
const Order = require('../models/Order');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const catchAsync = require('../utils/catchAsync');

// GET /api/v1/products/:id/reviews
const getProductReviews = catchAsync(async (req, res) => {
  const reviews = await Review.find({ product: req.params.id })
    .populate('user', 'firstName lastName avatar')
    .sort('-createdAt');

  res.status(200).json(new ApiResponse(200, reviews, 'Reviews retrieved.'));
});

// POST /api/v1/products/:id/reviews
const createReview = catchAsync(async (req, res, next) => {
  const productId = req.params.id;
  const { rating, title, comment } = req.body;

  const existing = await Review.findOne({ product: productId, user: req.user._id });
  if (existing) return next(ApiError.conflict('You have already reviewed this product.'));

  const hasPurchased = await Order.exists({
    user: req.user._id,
    'items.product': productId,
    status: { $in: ['delivered', 'shipped', 'processing'] },
  });

  const review = await Review.create({
    product: productId,
    user: req.user._id,
    rating,
    title,
    comment,
    isVerifiedPurchase: Boolean(hasPurchased),
  });

  res.status(201).json(new ApiResponse(201, review, 'Review submitted.'));
});

// PUT /api/v1/reviews/:id
const updateReview = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(ApiError.notFound('Review not found.'));
  if (String(review.user) !== String(req.user._id)) {
    return next(ApiError.forbidden('You can only update your own review.'));
  }

  const { rating, title, comment } = req.body;
  if (rating !== undefined) review.rating = rating;
  if (title !== undefined) review.title = title;
  if (comment !== undefined) review.comment = comment;

  await review.save();
  res.status(200).json(new ApiResponse(200, review, 'Review updated.'));
});

// DELETE /api/v1/reviews/:id
const deleteReview = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(ApiError.notFound('Review not found.'));
  if (String(review.user) !== String(req.user._id) && req.user.role !== 'admin') {
    return next(ApiError.forbidden('You can only delete your own review.'));
  }

  await Review.findOneAndDelete({ _id: review._id });
  res.status(200).json(new ApiResponse(200, null, 'Review deleted.'));
});

module.exports = { getProductReviews, createReview, updateReview, deleteReview };
