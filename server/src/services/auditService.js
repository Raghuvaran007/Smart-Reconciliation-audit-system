const AuditLog = require('../models/AuditLog');
const { AppError } = require('../utils/errors');
const logger = require('../utils/logger');

/**
 * Audit Service
 * Handles audit log retrieval
 */
class AuditService {
  /**
   * Get audit timeline for an entity
   * @param {string} entityType - Entity type (Record or UploadJob)
   * @param {string} entityId - Entity ID
   * @returns {Promise<Array>} Audit log entries
   */
  async getAuditTimeline(entityType, entityId) {
    try {
      // Validate entity type
      if (!['Record', 'UploadJob'].includes(entityType)) {
        throw new AppError('Invalid entity type', 400, 'VALIDATION_ERROR');
      }

      const auditLogs = await AuditLog.find({
        entityType,
        entityId,
      })
        .populate('changedBy', 'name email role')
        .sort({ timestamp: -1 });

      return auditLogs.map((log) => ({
        oldValue: log.oldValue,
        newValue: log.newValue,
        changedBy: log.changedBy?._id?.toString(),
        changedByName: log.changedBy?.name,
        source: log.source,
        timestamp: log.timestamp,
      }));
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Get audit timeline error:', error);
      throw new AppError('Failed to fetch audit timeline', 500, 'INTERNAL_ERROR');
    }
  }
}

module.exports = new AuditService();
