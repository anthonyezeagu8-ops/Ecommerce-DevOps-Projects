const Page = require('../models/Page');
const Banner = require('../models/Banner');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const catchAsync = require('../utils/catchAsync');
const { uploadBuffer, deleteImage } = require('../utils/cloudinaryUpload');

// GET /api/v1/pages/:slug
const getPage = catchAsync(async (req, res, next) => {
  const page = await Page.findOne({ slug: req.params.slug, isPublished: true });
  if (!page) return next(ApiError.notFound('Page not found.'));
  res.status(200).json(new ApiResponse(200, page, 'Page retrieved.'));
});

// GET /api/v1/banners
const getBanners = catchAsync(async (req, res) => {
  const banners = await Banner.getActive();
  res.status(200).json(new ApiResponse(200, banners, 'Banners retrieved.'));
});

// ---------- Admin CMS management ----------

// POST /api/v1/admin/pages (admin)
const upsertPage = catchAsync(async (req, res) => {
  const { slug, title, content, isPublished } = req.body;
  const page = await Page.findOneAndUpdate(
    { slug },
    { slug, title, content, isPublished },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  res.status(200).json(new ApiResponse(200, page, 'Page saved.'));
});

// POST /api/v1/admin/banners (admin)
const createBanner = catchAsync(async (req, res, next) => {
  const payload = { ...req.body };

  if (req.file) {
    const result = await uploadBuffer(req.file.buffer, 'ecommerce/banners');
    payload.image = { url: result.secure_url, publicId: result.public_id };
  } else if (!payload.image) {
    return next(ApiError.badRequest('Banner image is required.'));
  }

  const banner = await Banner.create(payload);
  res.status(201).json(new ApiResponse(201, banner, 'Banner created.'));
});

// DELETE /api/v1/admin/banners/:id (admin)
const deleteBanner = catchAsync(async (req, res, next) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) return next(ApiError.notFound('Banner not found.'));

  if (banner.image?.publicId) await deleteImage(banner.image.publicId);
  await banner.deleteOne();

  res.status(200).json(new ApiResponse(200, null, 'Banner deleted.'));
});

module.exports = { getPage, getBanners, upsertPage, createBanner, deleteBanner };
