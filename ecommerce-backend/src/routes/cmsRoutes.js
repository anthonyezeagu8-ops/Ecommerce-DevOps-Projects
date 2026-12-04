const express = require('express');
const cmsController = require('../controllers/cmsController');
const { protect, restrictTo } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/pages/:slug', cmsController.getPage);
router.get('/banners', cmsController.getBanners);

router.post('/admin/pages', protect, restrictTo('admin'), cmsController.upsertPage);
router.post('/admin/banners', protect, restrictTo('admin'), upload.single('image'), cmsController.createBanner);
router.delete('/admin/banners/:id', protect, restrictTo('admin'), cmsController.deleteBanner);

module.exports = router;
