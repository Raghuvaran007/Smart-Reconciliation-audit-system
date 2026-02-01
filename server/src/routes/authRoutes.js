const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { validate } = require('../middlewares/validation');
const { authLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

/**
 * POST /api/auth/login
 * Login user and get JWT token
 */
router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  authController.login.bind(authController)
);

module.exports = router;
