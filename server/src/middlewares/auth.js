const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');
const logger = require('../utils/logger');
const { AppError } = require('../utils/errors');

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
const authenticate = async (req, res, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication token is missing', 401);
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    if (!token) {
      throw new AppError('Authentication token is missing', 401);
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, config.JWT_SECRET);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new AppError('Authentication token has expired', 401);
      } else if (error.name === 'JsonWebTokenError') {
        throw new AppError('Invalid authentication token', 401);
      }
      throw error;
    }

    // Fetch user from database
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      throw new AppError('User not found', 401);
    }

    // Attach user to request
    req.user = user;
    req.userId = user._id;
    req.userRole = user.role;

    next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }
    logger.error('Authentication error:', error);
    next(new AppError('Authentication failed', 401));
  }
};

/**
 * Authorization middleware factory
 * Creates middleware to check if user has required role(s)
 * @param {...string} allowedRoles - Roles that are allowed to access
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user || !req.userRole) {
        throw new AppError('User not authenticated', 401);
      }

      if (!allowedRoles.includes(req.userRole)) {
        logger.warn(`Access denied for user ${req.userId} with role ${req.userRole}`);
        throw new AppError('Insufficient permissions', 403);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  authenticate,
  authorize,
};
