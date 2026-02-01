const uploadService = require('../services/uploadService');
const { AppError } = require('../utils/errors');

/**
 * Upload Controller
 * Handles file upload requests
 */
class UploadController {
  /**
   * Upload file
   * POST /api/uploads
   */
  async uploadFile(req, res, next) {
    try {
      if (!req.file) {
        throw new AppError('File is required', 400, 'VALIDATION_ERROR');
      }

      const result = await uploadService.createUploadJob(req.file, req.userId);

      res.status(202).json({
        uploadJobId: result.uploadJobId,
        status: result.status,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get upload job status
   * GET /api/uploads/:uploadJobId
   */
  async getUploadStatus(req, res, next) {
    try {
      const { uploadJobId } = req.params;
      const result = await uploadService.getUploadJob(uploadJobId);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * List upload jobs
   * GET /api/uploads
   */
  async listUploads(req, res, next) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const result = await uploadService.listUploadJobs({ page, limit });

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UploadController();
