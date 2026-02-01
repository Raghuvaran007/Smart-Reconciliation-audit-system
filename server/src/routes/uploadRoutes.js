const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const config = require('../config/env');
const uploadController = require('../controllers/uploadController');
const { authenticate, authorize } = require('../middlewares/auth');

const router = express.Router();

// Ensure upload directory exists
const uploadDir = config.UPLOAD_DIR;
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.csv', '.xlsx', '.xls'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only CSV and Excel files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.MAX_FILE_SIZE,
  },
});

/**
 * POST /api/uploads
 * Upload CSV/Excel file
 */
router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'ANALYST'),
  upload.single('file'),
  uploadController.uploadFile.bind(uploadController)
);

/**
 * GET /api/uploads
 * List all upload jobs (Admin only)
 */
router.get(
  '/',
  authenticate,
  authorize('ADMIN'),
  uploadController.listUploads.bind(uploadController)
);

/**
 * GET /api/uploads/:uploadJobId
 * Get upload job status
 */
router.get(
  '/:uploadJobId',
  authenticate,
  authorize('ADMIN', 'ANALYST'),
  uploadController.getUploadStatus.bind(uploadController)
);

module.exports = router;
