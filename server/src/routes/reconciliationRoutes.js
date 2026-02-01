const express = require('express');
const reconciliationController = require('../controllers/reconciliationController');
const { authenticate, authorize } = require('../middlewares/auth');

const router = express.Router();

/**
 * POST /api/reconciliation/:uploadJobId
 * Trigger reconciliation process
 */
router.post(
  '/:uploadJobId',
  authenticate,
  authorize('ADMIN', 'ANALYST'),
  reconciliationController.triggerReconciliation.bind(reconciliationController)
);

/**
 * GET /api/reconciliation/:uploadJobId/summary
 * Get reconciliation summary
 */
router.get(
  '/:uploadJobId/summary',
  authenticate,
  authorize('ADMIN', 'ANALYST', 'VIEWER'),
  reconciliationController.getSummary.bind(reconciliationController)
);

/**
 * GET /api/reconciliation/:uploadJobId/records
 * Get reconciled records (paginated)
 */
router.get(
  '/:uploadJobId/records',
  authenticate,
  authorize('ADMIN', 'ANALYST', 'VIEWER'),
  reconciliationController.getRecords.bind(reconciliationController)
);

module.exports = router;
