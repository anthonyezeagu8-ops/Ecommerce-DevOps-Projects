const express = require('express');
const productController = require('../controllers/productController');
const reviewController = require('../controllers/reviewController');
const { protect, restrictTo } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const { createProductValidator } = require('../validators/productValidator');
const { createReviewValidator } = require('../validators/reviewValidator');

const router = express.Router();

router.get('/', productController.getProducts);
router.get('/search', productController.searchProducts);
router.get('/category/:categoryId', productController.getProductsByCategory);
router.get('/:id', productController.getProduct);
router.get('/:id/reviews', reviewController.getProductReviews);

router.post('/:id/reviews', protect, validate(createReviewValidator), reviewController.createReview);

router.post(
  '/',
  protect,
  restrictTo('admin'),
  upload.array('images', 6),
  validate(createProductValidator),
  productController.createProduct
);
router.put('/:id', protect, restrictTo('admin'), upload.array('images', 6), productController.updateProduct);
router.delete('/:id', protect, restrictTo('admin'), productController.deleteProduct);

module.exports = router;
