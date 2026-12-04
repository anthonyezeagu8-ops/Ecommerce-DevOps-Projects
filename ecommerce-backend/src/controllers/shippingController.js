const env = require('../config/env');
const ApiResponse = require('../utils/ApiResponse');
const catchAsync = require('../utils/catchAsync');

// Static shipping method catalog. In a real system this might live in the DB
// or come from a shipping-provider integration (e.g. Shippo, EasyShip).
const SHIPPING_METHODS = [
  { code: 'standard', name: 'Standard Delivery', etaDays: '3-5', baseFee: env.DEFAULT_SHIPPING_FEE },
  { code: 'express', name: 'Express Delivery', etaDays: '1-2', baseFee: env.DEFAULT_SHIPPING_FEE * 2 },
  { code: 'pickup', name: 'Store Pickup', etaDays: '0-1', baseFee: 0 },
];

// GET /api/v1/shipping/methods
const getShippingMethods = catchAsync(async (req, res) => {
  res.status(200).json(new ApiResponse(200, SHIPPING_METHODS, 'Shipping methods retrieved.'));
});

/**
 * Calculate a shipping fee from cart weight/subtotal and destination.
 * This is a simple deterministic model; swap in a real carrier-rate API for production use.
 */
const calculateShippingFee = ({ method = 'standard', weightGrams = 0, subtotal = 0 }) => {
  if (subtotal >= env.FREE_SHIPPING_THRESHOLD) return 0;

  const methodConfig = SHIPPING_METHODS.find((m) => m.code === method) || SHIPPING_METHODS[0];
  const weightSurcharge = Math.floor(weightGrams / 1000) * 200; // +200 per kg over 1kg
  return methodConfig.baseFee + weightSurcharge;
};

// GET /api/v1/shipping/calculate?method=standard&weightGrams=1500&subtotal=15000
const calculateShipping = catchAsync(async (req, res) => {
  const { method, weightGrams, subtotal } = req.query;
  const fee = calculateShippingFee({
    method,
    weightGrams: Number(weightGrams) || 0,
    subtotal: Number(subtotal) || 0,
  });

  res.status(200).json(new ApiResponse(200, { method: method || 'standard', fee }, 'Shipping fee calculated.'));
});

module.exports = { getShippingMethods, calculateShipping, calculateShippingFee, SHIPPING_METHODS };
