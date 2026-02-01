const express = require('express');
const authRoutes = require('./authRoutes');
const uploadRoutes = require('./uploadRoutes');
const reconciliationRoutes = require('./reconciliationRoutes');
const recordRoutes = require('./recordRoutes');
const auditRoutes = require('./auditRoutes');

const router = express.Router();

// API version prefix
const API_VERSION = '/api/v1';

// Route definitions
router.use(`${API_VERSION}/auth`, authRoutes);
router.use(`${API_VERSION}/uploads`, uploadRoutes);
router.use(`${API_VERSION}/reconciliation`, reconciliationRoutes);
router.use(`${API_VERSION}/records`, recordRoutes);
router.use(`${API_VERSION}/audit`, auditRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'smart-reconciliation-backend',
  });
});

module.exports = router;
