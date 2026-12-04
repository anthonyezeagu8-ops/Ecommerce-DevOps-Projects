const express = require('express');
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Standalone routes for updating/deleting a specific review by its own id
// (creation and listing are nested under /products/:id/reviews — see productRoutes.js)
router.put('/:id', protect, reviewController.updateReview);
router.delete('/:id', protect, reviewController.deleteReview);

module.exports = router;
