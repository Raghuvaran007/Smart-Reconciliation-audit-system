const { validationResult } = require('express-validator');
const { AppError } = require('../utils/errors');

/**
 * Validation middleware
 * Checks express-validator results and throws error if validation fails
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));

    const error = new AppError('Validation failed', 400, 'VALIDATION_ERROR');
    error.details = errorMessages;
    throw error;
  }

  next();
};

module.exports = {
  validate,
};
