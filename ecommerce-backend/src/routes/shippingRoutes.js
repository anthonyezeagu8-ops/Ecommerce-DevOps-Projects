const express = require('express');
const shippingController = require('../controllers/shippingController');

const router = express.Router();

router.get('/methods', shippingController.getShippingMethods);
router.get('/calculate', shippingController.calculateShipping);

module.exports = router;
