const express = require('express');
const { body } = require('express-validator');
const recordController = require('../controllers/recordController');
const { authenticate, authorize } = require('../middlewares/auth');
const { validate } = require('../middlewares/validation');

const router = express.Router();

/**
 * PATCH /api/records/:recordId
 * Update record manually
 */
router.patch(
  '/:recordId',
  authenticate,
  authorize('ADMIN', 'ANALYST'),
  [
    body('amount').optional().isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
    body('referenceNumber').optional().isString().trim(),
    body('date').optional().isISO8601().withMessage('Date must be a valid ISO 8601 date'),
  ],
  validate,
  recordController.updateRecord.bind(recordController)
);

module.exports = router;
