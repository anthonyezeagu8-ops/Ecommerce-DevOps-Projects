const axios = require('axios');
const crypto = require('crypto');
const env = require('../config/env');

const paystackApi = axios.create({
  baseURL: 'https://api.paystack.co',
  headers: {
    Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
    'Content-Type': 'application/json',
  },
});

/**
 * Initialize a Paystack transaction.
 * amount must be passed in the base currency unit (e.g. Naira) — Paystack expects kobo.
 */
const initializeTransaction = async ({ email, amount, reference, metadata = {}, callback_url }) => {
  const { data } = await paystackApi.post('/transaction/initialize', {
    email,
    amount: Math.round(amount * 100), // convert to kobo
    reference,
    metadata,
    callback_url,
  });
  return data;
};

const verifyTransaction = async (reference) => {
  const { data } = await paystackApi.get(`/transaction/verify/${encodeURIComponent(reference)}`);
  return data;
};

/**
 * Validate the X-Paystack-Signature header on incoming webhooks.
 */
const verifyWebhookSignature = (rawBody, signature) => {
  const hash = crypto
    .createHmac('sha512', env.PAYSTACK_SECRET_KEY || '')
    .update(rawBody)
    .digest('hex');
  return hash === signature;
};

module.exports = {
  paystackApi,
  initializeTransaction,
  verifyTransaction,
  verifyWebhookSignature,
};
