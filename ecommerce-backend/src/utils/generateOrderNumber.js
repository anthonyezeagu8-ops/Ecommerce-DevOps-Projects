const env = require('../config/env');

// e.g. ORD-20260716-8F3K9C
const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${env.ORDER_PREFIX}-${datePart}-${randomPart}`;
};

module.exports = generateOrderNumber;
