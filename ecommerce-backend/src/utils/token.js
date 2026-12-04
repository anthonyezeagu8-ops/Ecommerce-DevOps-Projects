const jwt = require('jsonwebtoken');
const env = require('../config/env');

const generateAccessToken = (userId) =>
  jwt.sign({ id: userId, type: 'access' }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES,
  });

const generateRefreshToken = (userId) =>
  jwt.sign({ id: userId, type: 'refresh' }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES,
  });

const generateResetPasswordToken = (userId) =>
  jwt.sign({ id: userId, type: 'reset' }, env.JWT_RESET_PASSWORD_SECRET, {
    expiresIn: env.JWT_RESET_PASSWORD_EXPIRES,
  });

const generateVerifyEmailToken = (userId) =>
  jwt.sign({ id: userId, type: 'verify' }, env.JWT_VERIFY_EMAIL_SECRET, {
    expiresIn: env.JWT_VERIFY_EMAIL_EXPIRES,
  });

const verifyAccessToken = (token) => jwt.verify(token, env.JWT_ACCESS_SECRET);
const verifyRefreshToken = (token) => jwt.verify(token, env.JWT_REFRESH_SECRET);
const verifyResetPasswordToken = (token) => jwt.verify(token, env.JWT_RESET_PASSWORD_SECRET);
const verifyEmailToken = (token) => jwt.verify(token, env.JWT_VERIFY_EMAIL_SECRET);

const generateAuthTokens = (userId) => ({
  accessToken: generateAccessToken(userId),
  refreshToken: generateRefreshToken(userId),
});

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  generateResetPasswordToken,
  generateVerifyEmailToken,
  verifyAccessToken,
  verifyRefreshToken,
  verifyResetPasswordToken,
  verifyEmailToken,
  generateAuthTokens,
};
