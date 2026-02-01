const reconciliationService = require('../services/reconciliationService');
const { AppError } = require('../utils/errors');

/**
 * Reconciliation Controller
 * Handles reconciliation requests
 */
class ReconciliationController {
  /**
   * Trigger reconciliation
   * POST /api/reconciliation/:uploadJobId
   */
  async triggerReconciliation(req, res, next) {
    try {
      const { uploadJobId } = req.params;
      const result = await reconciliationService.triggerReconciliation(uploadJobId, req.userId);

      res.status(202).json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get reconciliation summary
   * GET /api/reconciliation/:uploadJobId/summary
   */
  async getSummary(req, res, next) {
    try {
      const { uploadJobId } = req.params;
      const result = await reconciliationService.getReconciliationSummary(uploadJobId);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get reconciled records
   * GET /api/reconciliation/:uploadJobId/records
   */
  async getRecords(req, res, next) {
    try {
      const { uploadJobId } = req.params;
      const { status, page = 1, limit = 20 } = req.query;

      const result = await reconciliationService.getReconciledRecords(uploadJobId, {
        status,
        page,
        limit,
      });

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ReconciliationController();
