const auditService = require('../services/auditService');
const { AppError } = require('../utils/errors');

/**
 * Audit Controller
 * Handles audit log requests
 */
class AuditController {
  /**
   * Get audit timeline
   * GET /api/audit/:entityType/:entityId
   */
  async getAuditTimeline(req, res, next) {
    try {
      const { entityType, entityId } = req.params;
      const result = await auditService.getAuditTimeline(entityType, entityId);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuditController();
