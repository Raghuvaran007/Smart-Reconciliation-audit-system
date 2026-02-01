require('dotenv').config();

/**
 * Environment configuration validator
 * Ensures all required environment variables are present
 */
const requiredEnvVars = [
  'MONGO_URI',
  'JWT_SECRET',
  'PORT',
];

const validateEnv = () => {
  const missing = requiredEnvVars.filter((key) => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }

  // Validate JWT_SECRET length
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long');
  }
};

// Validate on module load
validateEnv();

module.exports = {
  // Server
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 3000,

  // MongoDB
  MONGO_URI: process.env.MONGO_URI,
  MONGO_DATABASE: process.env.MONGO_DATABASE || 'reconciliation_db',

  // JWT
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_ACCESS_EXPIRY: parseInt(process.env.JWT_ACCESS_EXPIRY, 10) || 3600,
  JWT_REFRESH_EXPIRY: parseInt(process.env.JWT_REFRESH_EXPIRY, 10) || 86400,

  // File Upload
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE, 10) || 52428800, // 50MB
  UPLOAD_DIR: process.env.UPLOAD_DIR || './uploads',
  MAX_RECORDS_PER_FILE: parseInt(process.env.MAX_RECORDS_PER_FILE, 10) || 50000,

  // Logging
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  LOG_DIR: process.env.LOG_DIR || './logs',

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000, // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
};
