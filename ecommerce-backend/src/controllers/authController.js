const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const catchAsync = require('../utils/catchAsync');
const env = require('../config/env');
const {
  generateAuthTokens,
  generateResetPasswordToken,
  generateVerifyEmailToken,
  verifyResetPasswordToken,
  verifyEmailToken,
  verifyRefreshToken,
} = require('../utils/token');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../services/emailService');

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
};

const setAuthCookies = (res, { accessToken, refreshToken }) => {
  res.cookie('accessToken', accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions,
    maxAge: env.COOKIE_EXPIRES * 24 * 60 * 60 * 1000,
  });
};

// POST /api/v1/auth/register
const register = catchAsync(async (req, res, next) => {
  const { firstName, lastName, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return next(ApiError.conflict('An account with this email already exists.'));

  const user = await User.create({ firstName, lastName, email, password, phone });

  const verifyToken = generateVerifyEmailToken(user._id);
  await sendVerificationEmail(user.email, verifyToken);

  const tokens = generateAuthTokens(user._id);
  setAuthCookies(res, tokens);

  res.status(201).json(
    new ApiResponse(201, { user, ...tokens }, 'Registration successful. Please check your email to verify your account.')
  );
});

// POST /api/v1/auth/login
const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(ApiError.unauthorized('Incorrect email or password.'));
  }
  if (!user.isActive) return next(ApiError.forbidden('This account has been deactivated.'));

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const tokens = generateAuthTokens(user._id);
  setAuthCookies(res, tokens);

  res.status(200).json(new ApiResponse(200, { user, ...tokens }, 'Logged in successfully.'));
});

// POST /api/v1/auth/logout
const logout = catchAsync(async (req, res) => {
  res.clearCookie('accessToken', cookieOptions);
  res.clearCookie('refreshToken', cookieOptions);
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully.'));
});

// POST /api/v1/auth/refresh
const refresh = catchAsync(async (req, res, next) => {
  const token = req.body.refreshToken || req.cookies?.refreshToken;
  if (!token) return next(ApiError.unauthorized('Refresh token is required.'));

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch (err) {
    return next(ApiError.unauthorized('Invalid or expired refresh token.'));
  }

  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) return next(ApiError.unauthorized('User no longer exists or is inactive.'));

  const tokens = generateAuthTokens(user._id);
  setAuthCookies(res, tokens);

  res.status(200).json(new ApiResponse(200, tokens, 'Token refreshed.'));
});

// POST /api/v1/auth/forgot-password
const forgotPassword = catchAsync(async (req, res, next) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  // Always respond with success to avoid leaking which emails are registered
  if (user) {
    const resetToken = generateResetPasswordToken(user._id);
    await sendPasswordResetEmail(user.email, resetToken);
  }

  res.status(200).json(new ApiResponse(200, null, 'If that email exists, a password reset link has been sent.'));
});

// POST /api/v1/auth/reset-password
const resetPassword = catchAsync(async (req, res, next) => {
  const { token, password } = req.body;

  let decoded;
  try {
    decoded = verifyResetPasswordToken(token);
  } catch (err) {
    return next(ApiError.badRequest('Invalid or expired reset token.'));
  }

  const user = await User.findById(decoded.id);
  if (!user) return next(ApiError.notFound('User not found.'));

  user.password = password;
  await user.save();

  res.status(200).json(new ApiResponse(200, null, 'Password has been reset successfully. Please log in.'));
});

// GET /api/v1/auth/verify/:token
const verifyEmail = catchAsync(async (req, res, next) => {
  const { token } = req.params;

  let decoded;
  try {
    decoded = verifyEmailToken(token);
  } catch (err) {
    return next(ApiError.badRequest('Invalid or expired verification link.'));
  }

  const user = await User.findById(decoded.id);
  if (!user) return next(ApiError.notFound('User not found.'));

  user.isEmailVerified = true;
  await user.save({ validateBeforeSave: false });

  res.status(200).json(new ApiResponse(200, null, 'Email verified successfully.'));
});

// POST /api/v1/auth/resend-verification
const resendVerification = catchAsync(async (req, res, next) => {
  const user = req.user || (await User.findOne({ email: req.body.email }));
  if (!user) return next(ApiError.notFound('User not found.'));
  if (user.isEmailVerified) {
    return res.status(200).json(new ApiResponse(200, null, 'Email is already verified.'));
  }

  const verifyToken = generateVerifyEmailToken(user._id);
  await sendVerificationEmail(user.email, verifyToken);

  res.status(200).json(new ApiResponse(200, null, 'Verification email sent.'));
});

// GET /api/v1/auth/profile
const getProfile = catchAsync(async (req, res) => {
  res.status(200).json(new ApiResponse(200, req.user, 'Profile retrieved.'));
});

// PUT /api/v1/auth/profile
const updateProfile = catchAsync(async (req, res) => {
  const allowed = ['firstName', 'lastName', 'phone', 'avatar'];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json(new ApiResponse(200, user, 'Profile updated.'));
});

// DELETE /api/v1/auth/profile
const deleteProfile = catchAsync(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { isActive: false });
  res.clearCookie('accessToken', cookieOptions);
  res.clearCookie('refreshToken', cookieOptions);
  res.status(200).json(new ApiResponse(200, null, 'Account deactivated.'));
});

// POST /api/v1/auth/change-password
const changePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    return next(ApiError.unauthorized('Current password is incorrect.'));
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json(new ApiResponse(200, null, 'Password changed successfully. Please log in again.'));
});

module.exports = {
  register,
  login,
  logout,
  refresh,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  getProfile,
  updateProfile,
  deleteProfile,
  changePassword,
};
