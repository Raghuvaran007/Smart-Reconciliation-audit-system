const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const config = require('./config/env');
const database = require('./config/database');
const routes = require('./routes');
const { errorHandler, notFound } = require('./middlewares/errorHandler');
const { apiLimiter } = require('./middlewares/rateLimiter');
const logger = require('./utils/logger');

/**
 * Express Application Setup
 * Main server file that initializes the application
 */
class Server {
  constructor() {
    this.app = express();
    this.port = config.PORT;
  }

  /**
   * Initialize middleware
   */
  initializeMiddlewares() {
    // Security headers
    this.app.use(helmet());

    // CORS configuration
    this.app.use(
      cors({
        origin: process.env.CORS_ORIGIN || '*',
        credentials: true,
      })
    );

    // Body parser
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Request logging
    this.app.use((req, res, next) => {
      logger.info(`${req.method} ${req.originalUrl}`, {
        ip: req.ip,
        userAgent: req.get('user-agent'),
      });
      next();
    });

    // Rate limiting
    this.app.use('/api', apiLimiter);
  }

  /**
   * Initialize routes
   */
  initializeRoutes() {
    this.app.use('/', routes);

    // 404 handler
    this.app.use(notFound);
  }

  /**
   * Initialize error handling
   */
  initializeErrorHandling() {
    this.app.use(errorHandler);
  }

  /**
   * Start server
   */
  async start() {
    try {
      // Connect to database
      await database.connect();

      // Initialize middleware
      this.initializeMiddlewares();

      // Initialize routes
      this.initializeRoutes();

      // Initialize error handling
      this.initializeErrorHandling();

      // Start listening
      this.app.listen(this.port, () => {
        logger.info(`Server running on port ${this.port}`, {
          environment: config.NODE_ENV,
          port: this.port,
        });
      });
    } catch (error) {
      logger.error('Failed to start server:', error);
      process.exit(1);
    }
  }

  /**
   * Graceful shutdown
   */
  async shutdown() {
    logger.info('Shutting down server...');
    
    try {
      await database.disconnect();
      logger.info('Server shut down successfully');
      process.exit(0);
    } catch (error) {
      logger.error('Error during shutdown:', error);
      process.exit(1);
    }
  }
}

// Create server instance
const server = new Server();

// Handle graceful shutdown
process.on('SIGTERM', () => server.shutdown());
process.on('SIGINT', () => server.shutdown());

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Promise Rejection:', err);
  server.shutdown();
});

// Start server
server.start();

module.exports = server;
