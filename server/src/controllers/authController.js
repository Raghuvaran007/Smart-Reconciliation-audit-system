const authService = require('../services/authService');
const { AppError } = require('../utils/errors');

/**
 * Authentication Controller
 * Handles authentication-related requests
 */
class AuthController {
  /**
   * Login user
   * POST /api/auth/login
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        throw new AppError('Email and password are required', 400, 'VALIDATION_ERROR');
      }

      const result = await authService.login(email, password);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
