const User = require('../models/User');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwt');
const { AppError } = require('../utils/errors');
const logger = require('../utils/logger');

/**
 * Authentication Service
 * Handles user authentication and token generation
 */
class AuthService {
  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<object>} User data and tokens
   */
  async login(email, password) {
    try {
      // Find user with password field
      const user = await User.findOne({ email }).select('+password');
      
      if (!user) {
        throw new AppError('Invalid email or password', 401, 'AUTH_ERROR');
      }

      // Verify password
      // const isPasswordValid = await user.comparePassword(password);
      const isPasswordValid = user.password === password
      
      if (!isPasswordValid) {
        throw new AppError('Invalid email or password', 401, 'AUTH_ERROR');
      }

      // Generate tokens
      const accessToken = generateAccessToken(user._id.toString(), user.role);
      const refreshToken = generateRefreshToken(user._id.toString());

      logger.info(`User logged in: ${user.email}`, { userId: user._id, role: user.role });

      return {
        accessToken,
        refreshToken,
        expiresIn: parseInt(process.env.JWT_ACCESS_EXPIRY, 10) || 3600,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Login error:', error);
      throw new AppError('Login failed', 500, 'INTERNAL_ERROR');
    }
  }

  /**
   * Get user by ID
   * @param {string} userId - User ID
   * @returns {Promise<object>} User data
   */
  async getUserById(userId) {
    try {
      const user = await User.findById(userId);
      
      if (!user) {
        throw new AppError('User not found', 404, 'NOT_FOUND');
      }

      return user;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Get user error:', error);
      throw new AppError('Failed to fetch user', 500, 'INTERNAL_ERROR');
    }
  }
}

module.exports = new AuthService();
