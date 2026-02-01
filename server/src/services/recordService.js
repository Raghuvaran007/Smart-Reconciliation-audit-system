const Record = require('../models/Record');
const AuditLog = require('../models/AuditLog');
const { AppError } = require('../utils/errors');
const logger = require('../utils/logger');

/**
 * Record Service
 * Handles record updates and audit logging
 */
class RecordService {
  /**
   * Update record manually
   * @param {string} recordId - Record ID
   * @param {object} updates - Fields to update
   * @param {string} userId - User ID making the change
   * @returns {Promise<object>} Updated record
   */
  async updateRecord(recordId, updates, userId) {
    try {
      const record = await Record.findById(recordId);
      
      if (!record) {
        throw new AppError('Record not found', 404, 'NOT_FOUND');
      }

      // Store old value for audit
      const oldValue = {
        transactionId: record.transactionId,
        referenceNumber: record.referenceNumber,
        amount: record.amount,
        date: record.date,
      };

      // Apply updates
      const allowedUpdates = ['amount', 'referenceNumber', 'date'];
      allowedUpdates.forEach((field) => {
        if (updates[field] !== undefined) {
          record[field] = updates[field];
        }
      });

      await record.save();

      // Create audit log entry
      const newValue = {
        transactionId: record.transactionId,
        referenceNumber: record.referenceNumber,
        amount: record.amount,
        date: record.date,
      };

      await AuditLog.create({
        entityType: 'Record',
        entityId: record._id,
        oldValue,
        newValue,
        changedBy: userId,
        source: 'MANUAL',
        timestamp: new Date(),
      });

      logger.info(`Record updated: ${recordId}`, { userId, updates });

      return {
        message: 'Record updated successfully',
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Update record error:', error);
      throw new AppError('Failed to update record', 500, 'INTERNAL_ERROR');
    }
  }

  /**
   * Get record by ID
   * @param {string} recordId - Record ID
   * @returns {Promise<object>} Record
   */
  async getRecord(recordId) {
    try {
      const record = await Record.findById(recordId);
      
      if (!record) {
        throw new AppError('Record not found', 404, 'NOT_FOUND');
      }

      return record;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Get record error:', error);
      throw new AppError('Failed to fetch record', 500, 'INTERNAL_ERROR');
    }
  }
}

module.exports = new RecordService();
