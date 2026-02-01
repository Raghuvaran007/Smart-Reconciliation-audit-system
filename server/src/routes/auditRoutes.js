const express = require('express');
const auditController = require('../controllers/auditController');
const { authenticate, authorize } = require('../middlewares/auth');

const router = express.Router();

/**
 * GET /api/audit/:entityType/:entityId
 * Get audit timeline for an entity
 */
router.get(
  '/:entityType/:entityId',
  authenticate,
  authorize('ADMIN', 'ANALYST', 'VIEWER'),
  auditController.getAuditTimeline.bind(auditController)
);

module.exports = router;
