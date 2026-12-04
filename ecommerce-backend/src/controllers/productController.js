const Product = require('../models/Product');
const Category = require('../models/Category');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const catchAsync = require('../utils/catchAsync');
const ApiFeatures = require('../utils/apiFeatures');
const { uploadBuffer, deleteImage } = require('../utils/cloudinaryUpload');

// GET /api/v1/products
const getProducts = catchAsync(async (req, res) => {
  const baseQuery = Product.find({ isActive: true }).populate('category', 'name slug');

  const features = new ApiFeatures(baseQuery, req.query)
    .filter()
    .search(['name', 'description', 'tags'])
    .sort()
    .limitFields()
    .paginate();

  const [products, total] = await Promise.all([
    features.query,
    Product.countDocuments({ isActive: true }),
  ]);

  const { page, limit } = features.pagination;

  res.status(200).json(
    new ApiResponse(
      200,
      {
        products,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      },
      'Products retrieved.'
    )
  );
});

// GET /api/v1/products/search?q=...
const searchProducts = catchAsync(async (req, res, next) => {
  if (!req.query.q) return next(ApiError.badRequest('A search query "q" is required.'));
  req.query.search = req.query.q;
  return getProducts(req, res, next);
});

// GET /api/v1/products/category/:categoryId
const getProductsByCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.categoryId);
  if (!category) return next(ApiError.notFound('Category not found.'));

  req.query.category = req.params.categoryId;
  return getProducts(req, res, next);
});

// GET /api/v1/products/:id
const getProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug')
    .populate({
      path: 'reviews',
      populate: { path: 'user', select: 'firstName lastName avatar' },
      options: { sort: '-createdAt', limit: 10 },
    });

  if (!product) return next(ApiError.notFound('Product not found.'));
  res.status(200).json(new ApiResponse(200, product, 'Product retrieved.'));
});

// POST /api/v1/products (admin)
const createProduct = catchAsync(async (req, res, next) => {
  const payload = { ...req.body };

  if (payload.variants && typeof payload.variants === 'string') {
    payload.variants = JSON.parse(payload.variants);
  }
  if (payload.tags && typeof payload.tags === 'string') {
    payload.tags = payload.tags.split(',').map((t) => t.trim());
  }

  const category = await Category.findById(payload.category);
  if (!category) return next(ApiError.badRequest('Invalid category.'));

  if (req.files && req.files.length) {
    const uploads = await Promise.all(
      req.files.map((file) => uploadBuffer(file.buffer, 'ecommerce/products'))
    );
    payload.images = uploads.map((result, idx) => ({
      url: result.secure_url,
      publicId: result.public_id,
      isPrimary: idx === 0,
    }));
  }

  const product = await Product.create(payload);
  res.status(201).json(new ApiResponse(201, product, 'Product created.'));
});

// PUT /api/v1/products/:id (admin)
const updateProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(ApiError.notFound('Product not found.'));

  const payload = { ...req.body };

  if (payload.variants && typeof payload.variants === 'string') {
    payload.variants = JSON.parse(payload.variants);
  }
  if (payload.tags && typeof payload.tags === 'string') {
    payload.tags = payload.tags.split(',').map((t) => t.trim());
  }

  if (req.files && req.files.length) {
    const uploads = await Promise.all(
      req.files.map((file) => uploadBuffer(file.buffer, 'ecommerce/products'))
    );
    const newImages = uploads.map((result) => ({ url: result.secure_url, publicId: result.public_id }));
    payload.images = [...product.images, ...newImages];
  }

  Object.assign(product, payload);
  await product.save();

  res.status(200).json(new ApiResponse(200, product, 'Product updated.'));
});

// DELETE /api/v1/products/:id (admin)
const deleteProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(ApiError.notFound('Product not found.'));

  await Promise.all((product.images || []).map((img) => deleteImage(img.publicId)));
  await product.deleteOne();

  res.status(200).json(new ApiResponse(200, null, 'Product deleted.'));
});

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByCategory,
  searchProducts,
};
