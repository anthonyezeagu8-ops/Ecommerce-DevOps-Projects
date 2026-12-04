const nodemailer = require('nodemailer');
const env = require('../config/env');
const logger = require('../utils/logger');

let transporter;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
      // Fail fast instead of hanging on the ~2 minute Nodemailer default —
      // some hosts (including some Render plans) can silently block or stall
      // outbound SMTP connections, and a slow/failed email should never be
      // allowed to hold up or crash the user-facing request that triggered it.
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 10000,
    });
  }
  return transporter;
};

/**
 * Send an email. This is treated as "best effort": if SMTP isn't configured,
 * or the send fails/times out for any reason, we log it and resolve normally
 * instead of throwing — so a broken or slow email provider can never crash
 * or block the request that triggered it (e.g. registration, password reset).
 */
const sendEmail = async ({ to, subject, html, text }) => {
  if (!env.SMTP_HOST || !env.SMTP_USER) {
    logger.warn(`SMTP not configured — skipping email to ${to}: "${subject}"`);
    return { skipped: true };
  }

  try {
    const info = await getTransporter().sendMail({
      from: `"${env.SMTP_FROM_NAME}" <${env.SMTP_FROM_EMAIL}>`,
      to,
      subject,
      html,
      text: text || html?.replace(/<[^>]*>/g, ''),
    });
    return info;
  } catch (err) {
    logger.error(`Failed to send email to ${to}: ${err.message}`);
    return { failed: true, error: err.message };
  }
};

const sendVerificationEmail = (to, token) => {
  const url = `${env.CLIENT_URL}/verify-email?token=${token}`;
  return sendEmail({
    to,
    subject: `Verify your email — ${env.APP_NAME}`,
    html: `<p>Welcome to ${env.APP_NAME}!</p><p>Please verify your email by clicking the link below:</p><p><a href="${url}">${url}</a></p><p>This link expires soon.</p>`,
  });
};

const sendPasswordResetEmail = (to, token) => {
  const url = `${env.CLIENT_URL}/reset-password?token=${token}`;
  return sendEmail({
    to,
    subject: `Reset your password — ${env.APP_NAME}`,
    html: `<p>You requested a password reset.</p><p>Click the link below to set a new password:</p><p><a href="${url}">${url}</a></p><p>If you did not request this, please ignore this email.</p>`,
  });
};

const sendOrderConfirmationEmail = (to, order) => {
  return sendEmail({
    to,
    subject: `Order Confirmed — ${order.orderNumber}`,
    html: `<p>Thank you for your order!</p><p>Order Number: <strong>${order.orderNumber}</strong></p><p>Total: <strong>${order.total}</strong></p><p>We'll notify you when it ships.</p>`,
  });
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendOrderConfirmationEmail,
};
