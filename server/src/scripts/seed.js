require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Record = require('../models/Record');
const config = require('../config/env');
const logger = require('../utils/logger');

/**
 * Seed script to populate initial data
 * Creates users with different roles and sample system records
 */
async function seed() {
  try {
    // Connect to database
    await mongoose.connect(config.MONGO_URI);
    logger.info('Connected to database for seeding');

    // Clear existing data (optional - comment out if you want to keep existing data)
    // await User.deleteMany({});
    // await Record.deleteMany({ isSystemRecord: true });

    // Create users
    const users = [
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'ADMIN',
      },
      {
        name: 'Analyst User',
        email: 'analyst@example.com',
        password: 'analyst123',
        role: 'ANALYST',
      },
      {
        name: 'Viewer User',
        email: 'viewer@example.com',
        password: 'viewer123',
        role: 'VIEWER',
      },
    ];

    const createdUsers = [];
    for (const userData of users) {
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        logger.info(`User already exists: ${userData.email}`);
        createdUsers.push(existingUser);
      } else {
        const user = await User.create(userData);
        logger.info(`Created user: ${user.email} (${user.role})`);
        createdUsers.push(user);
      }
    }

    // Create sample system records for reconciliation testing
    const systemRecords = [
      {
        transactionId: 'TXN001',
        referenceNumber: 'REF-001',
        amount: 1000.00,
        date: new Date('2024-01-15'),
        isSystemRecord: true,
        uploadJobId: new mongoose.Types.ObjectId(), // Dummy job ID for system records
      },
      {
        transactionId: 'TXN002',
        referenceNumber: 'REF-002',
        amount: 2500.50,
        date: new Date('2024-01-16'),
        isSystemRecord: true,
        uploadJobId: new mongoose.Types.ObjectId(),
      },
      {
        transactionId: 'TXN003',
        referenceNumber: 'REF-003',
        amount: 500.00,
        date: new Date('2024-01-17'),
        isSystemRecord: true,
        uploadJobId: new mongoose.Types.ObjectId(),
      },
      {
        transactionId: 'TXN004',
        referenceNumber: 'REF-004',
        amount: 1500.00,
        date: new Date('2024-01-18'),
        isSystemRecord: true,
        uploadJobId: new mongoose.Types.ObjectId(),
      },
      {
        transactionId: 'TXN005',
        referenceNumber: 'REF-005',
        amount: 3000.00,
        date: new Date('2024-01-19'),
        isSystemRecord: true,
        uploadJobId: new mongoose.Types.ObjectId(),
      },
    ];

    // Check if system records already exist
    const existingSystemRecords = await Record.countDocuments({ isSystemRecord: true });
    
    if (existingSystemRecords === 0) {
      await Record.insertMany(systemRecords);
      logger.info(`Created ${systemRecords.length} system records`);
    } else {
      logger.info(`System records already exist (${existingSystemRecords} records)`);
    }

    logger.info('Seeding completed successfully!');
    logger.info('\n=== Seeded Users ===');
    logger.info('Admin: admin@example.com / admin123');
    logger.info('Analyst: analyst@example.com / analyst123');
    logger.info('Viewer: viewer@example.com / viewer123');
    logger.info('\n=== System Records ===');
    logger.info(`Created ${systemRecords.length} system records for reconciliation testing`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    logger.error('Seeding error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

// Run seed
seed();
