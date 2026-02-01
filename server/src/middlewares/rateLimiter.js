const rateLimit = require('express-rate-limit');
const config = require('../config/env');

/**
 * General API rate limiter
 * Limits requests per IP address
 */
const apiLimiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX_REQUESTS,
  message: {
    errorCode: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Strict rate limiter for authentication endpoints
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: {
    errorCode: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many login attempts, please try again later.',
  },
  skipSuccessfulRequests: true,
});

module.exports = {
  apiLimiter,
  authLimiter,
};
