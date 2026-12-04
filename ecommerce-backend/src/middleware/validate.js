const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

// Runs an array of express-validator chains, then rejects with a formatted 400 if any fail
const validate = (validations) => async (req, res, next) => {
  await Promise.all(validations.map((validation) => validation.run(req)));

  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  const formatted = errors.array().map((e) => `${e.path}: ${e.msg}`);
  next(ApiError.badRequest('Validation failed', formatted));
};

module.exports = validate;
