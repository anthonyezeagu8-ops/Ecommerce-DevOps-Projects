const Category = require('../models/Category');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const catchAsync = require('../utils/catchAsync');
const { uploadBuffer, deleteImage } = require('../utils/cloudinaryUpload');

// GET /api/v1/categories
const getCategories = catchAsync(async (req, res) => {
  const categories = await Category.find({ parent: null }).populate('subCategories');
  res.status(200).json(new ApiResponse(200, categories, 'Categories retrieved.'));
});

// GET /api/v1/categories/:id
const getCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id).populate('subCategories');
  if (!category) return next(ApiError.notFound('Category not found.'));
  res.status(200).json(new ApiResponse(200, category, 'Category retrieved.'));
});

// POST /api/v1/categories
const createCategory = catchAsync(async (req, res) => {
  const payload = { ...req.body };

  if (req.file) {
    const result = await uploadBuffer(req.file.buffer, 'ecommerce/categories');
    payload.image = { url: result.secure_url, publicId: result.public_id };
  }

  const category = await Category.create(payload);
  res.status(201).json(new ApiResponse(201, category, 'Category created.'));
});

// PUT /api/v1/categories/:id
const updateCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) return next(ApiError.notFound('Category not found.'));

  const payload = { ...req.body };

  if (req.file) {
    if (category.image?.publicId) await deleteImage(category.image.publicId);
    const result = await uploadBuffer(req.file.buffer, 'ecommerce/categories');
    payload.image = { url: result.secure_url, publicId: result.public_id };
  }

  Object.assign(category, payload);
  await category.save();

  res.status(200).json(new ApiResponse(200, category, 'Category updated.'));
});

// DELETE /api/v1/categories/:id
const deleteCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) return next(ApiError.notFound('Category not found.'));

  const childCount = await Category.countDocuments({ parent: category._id });
  if (childCount > 0) {
    return next(ApiError.badRequest('Cannot delete a category that has sub-categories.'));
  }

  if (category.image?.publicId) await deleteImage(category.image.publicId);
  await category.deleteOne();

  res.status(200).json(new ApiResponse(200, null, 'Category deleted.'));
});

module.exports = { getCategories, getCategory, createCategory, updateCategory, deleteCategory };
