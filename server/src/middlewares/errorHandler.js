const { AppError } = require('../utils/errors');
const logger = require('../utils/logger');

/**
 * Enhanced error handler middleware
 * Handles all errors and sends appropriate responses
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  logger.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userId: req.userId || 'anonymous',
  });

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = new AppError(message, 404, 'NOT_FOUND');
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];
    const message = `${field} already exists`;
    error = new AppError(message, 409, 'DUPLICATE_ERROR');
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    const message = messages.join(', ');
    error = new AppError(message, 400, 'VALIDATION_ERROR');
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid token', 401, 'AUTH_ERROR');
  }

  if (err.name === 'TokenExpiredError') {
    error = new AppError('Token expired', 401, 'AUTH_ERROR');
  }

  // Send error response
  const response = {
    errorCode: error.errorCode || 'INTERNAL_ERROR',
    message: error.message || 'Internal server error',
  };

  // Add details if available (for validation errors)
  if (error.details) {
    response.details = error.details;
  } else if (process.env.NODE_ENV === 'development') {
    response.details = err.stack;
  }

  res.status(error.statusCode || 500).json(response);
};

/**
 * 404 Not Found handler
 */
const notFound = (req, res, next) => {
  const error = new AppError(`Route ${req.originalUrl} not found`, 404, 'NOT_FOUND');
  next(error);
};

module.exports = {
  errorHandler,
  notFound,
};
