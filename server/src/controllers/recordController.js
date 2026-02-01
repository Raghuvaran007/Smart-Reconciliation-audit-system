const recordService = require('../services/recordService');
const { AppError } = require('../utils/errors');

/**
 * Record Controller
 * Handles record update requests
 */
class RecordController {
  /**
   * Update record
   * PATCH /api/records/:recordId
   */
  async updateRecord(req, res, next) {
    try {
      const { recordId } = req.params;
      const updates = req.body;

      if (Object.keys(updates).length === 0) {
        throw new AppError('No fields to update', 400, 'VALIDATION_ERROR');
      }

      const result = await recordService.updateRecord(recordId, updates, req.userId);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new RecordController();
