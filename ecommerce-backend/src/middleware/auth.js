const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { verifyAccessToken } = require('../utils/token');

const protect = catchAsync(async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    return next(ApiError.unauthorized('You are not logged in. Please log in to get access.'));
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    return next(ApiError.unauthorized('Invalid or expired token. Please log in again.'));
  }

  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(ApiError.unauthorized('The user belonging to this token no longer exists.'));
  }

  if (!currentUser.isActive) {
    return next(ApiError.forbidden('This account has been deactivated.'));
  }

  if (currentUser.changedPasswordAfter(decoded.iat)) {
    return next(ApiError.unauthorized('Password was recently changed. Please log in again.'));
  }

  req.user = currentUser;
  next();
});

// Attaches req.user if a valid token is present, but does not fail the request otherwise
const optionalAuth = catchAsync(async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }
  if (!token) return next();

  try {
    const decoded = verifyAccessToken(token);
    const currentUser = await User.findById(decoded.id);
    if (currentUser && currentUser.isActive) req.user = currentUser;
  } catch (err) {
    // ignore invalid token for optional auth
  }
  next();
});

const restrictTo = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(ApiError.forbidden('You do not have permission to perform this action.'));
  }
  next();
};

module.exports = { protect, optionalAuth, restrictTo };
