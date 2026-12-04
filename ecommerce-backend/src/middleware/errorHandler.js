const env = require('../config/env');
const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');

const handleCastErrorDB = (err) => ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);

const handleDuplicateFieldsDB = (err) => {
  const field = Object.keys(err.keyValue || {})[0];
  const value = field ? err.keyValue[field] : '';
  return ApiError.conflict(`Duplicate value for field "${field}": "${value}". Please use another value.`);
};

const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  return ApiError.badRequest('Invalid input data', errors);
};

const handleJWTError = () => ApiError.unauthorized('Invalid token. Please log in again.');
const handleJWTExpiredError = () => ApiError.unauthorized('Your token has expired. Please log in again.');

const sendErrorDev = (err, res) => {
  res.status(err.statusCode || 500).json({
    success: false,
    statusCode: err.statusCode || 500,
    message: err.message,
    errors: err.errors,
    stack: err.stack,
  });
};

const sendErrorProd = (err, res) => {
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors && err.errors.length ? err.errors : undefined,
    });
  }
  logger.error(`Unhandled error: ${err.message}`);
  return res.status(500).json({ success: false, statusCode: 500, message: 'Something went wrong' });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;

  if (env.NODE_ENV === 'development') {
    logger.error(`${err.statusCode} - ${err.message}`);
    return sendErrorDev(err, res);
  }

  let error = Object.assign(Object.create(Object.getPrototypeOf(err)), err);
  error.message = err.message;

  if (err.name === 'CastError') error = handleCastErrorDB(err);
  if (err.code === 11000) error = handleDuplicateFieldsDB(err);
  if (err.name === 'ValidationError') error = handleValidationErrorDB(err);
  if (err.name === 'JsonWebTokenError') error = handleJWTError();
  if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();

  sendErrorProd(error, res);
};

const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Cannot find ${req.originalUrl} on this server`));
};

module.exports = { errorHandler, notFoundHandler };
