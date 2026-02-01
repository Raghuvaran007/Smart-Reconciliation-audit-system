const UploadJob = require('../models/UploadJob');
const Record = require('../models/Record');
const { processFile } = require('../utils/fileProcessor');
const { AppError } = require('../utils/errors');
const logger = require('../utils/logger');
const fs = require('fs').promises;
const path = require('path');
const config = require('../config/env');

/**
 * Upload Service
 * Handles file uploads and async processing
 */
class UploadService {
  /**
   * Create upload job and process file asynchronously
   * @param {object} file - Multer file object
   * @param {string} userId - User ID who uploaded
   * @returns {Promise<object>} Upload job
   */
  async createUploadJob(file, userId) {
    try {
      // Process file to get hash and records
      const { hash, records } = await processFile(file.path, file.originalname);

      // Check for idempotency (existing upload with same hash)
      const existingJob = await UploadJob.findOne({ fileHash: hash });
      
      if (existingJob) {
        // Delete uploaded file as it's a duplicate
        await fs.unlink(file.path).catch(() => {});
        
        logger.info(`Duplicate file detected: ${file.originalname}`, { 
          existingJobId: existingJob._id,
          hash 
        });

        return {
          uploadJobId: existingJob._id.toString(),
          status: existingJob.status,
          message: 'File already uploaded',
        };
      }

      // Create upload job
      const uploadJob = await UploadJob.create({
        fileHash: hash,
        originalFileName: file.originalname,
        status: 'PROCESSING',
        uploadedBy: userId,
        filePath: file.path,
      });

      // Process file asynchronously (non-blocking)
      this.processUploadJob(uploadJob._id, records, userId).catch((error) => {
        logger.error(`Error processing upload job ${uploadJob._id}:`, error);
      });

      logger.info(`Upload job created: ${uploadJob._id}`, { 
        fileName: file.originalname,
        recordCount: records.length 
      });

      return {
        uploadJobId: uploadJob._id.toString(),
        status: 'PROCESSING',
      };
    } catch (error) {
      // Clean up file on error
      if (file && file.path) {
        await fs.unlink(file.path).catch(() => {});
      }

      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Upload error:', error);
      throw new AppError('Failed to upload file', 500, 'INTERNAL_ERROR');
    }
  }

  /**
   * Process upload job asynchronously
   * @param {string} uploadJobId - Upload job ID
   * @param {Array} records - Records to insert
   * @param {string} userId - User ID
   */
  async processUploadJob(uploadJobId, records, userId) {
    try {
      const uploadJob = await UploadJob.findById(uploadJobId);
      
      if (!uploadJob) {
        throw new Error('Upload job not found');
      }

      // Batch insert records (chunks of 1000)
      const batchSize = 1000;
      let insertedCount = 0;

      for (let i = 0; i < records.length; i += batchSize) {
        const batch = records.slice(i, i + batchSize);
        
        const recordsToInsert = batch.map((record) => ({
          ...record,
          uploadJobId: uploadJob._id,
          isSystemRecord: false,
        }));

        await Record.insertMany(recordsToInsert, { ordered: false });
        insertedCount += recordsToInsert.length;

        logger.info(`Inserted batch ${Math.floor(i / batchSize) + 1} for job ${uploadJobId}`, {
          inserted: insertedCount,
          total: records.length,
        });
      }

      // Update upload job status
      uploadJob.status = 'COMPLETED';
      uploadJob.recordCount = insertedCount;
      await uploadJob.save();

      logger.info(`Upload job completed: ${uploadJobId}`, { 
        recordCount: insertedCount 
      });
    } catch (error) {
      logger.error(`Error processing upload job ${uploadJobId}:`, error);
      
      // Update upload job with error
      const uploadJob = await UploadJob.findById(uploadJobId);
      if (uploadJob) {
        uploadJob.status = 'FAILED';
        uploadJob.error = error.message || 'Processing failed';
        await uploadJob.save();
      }
    }
  }

  /**
   * Get upload job by ID
   * @param {string} uploadJobId - Upload job ID
   * @returns {Promise<object>} Upload job
   */
  async getUploadJob(uploadJobId) {
    try {
      const uploadJob = await UploadJob.findById(uploadJobId)
        .populate('uploadedBy', 'name email');
      
      if (!uploadJob) {
        throw new AppError('Upload job not found', 404, 'NOT_FOUND');
      }

      return {
        id: uploadJob._id.toString(),
        status: uploadJob.status,
        recordCount: uploadJob.recordCount,
        error: uploadJob.error,
        fileName: uploadJob.originalFileName,
        uploadedBy: uploadJob.uploadedBy?._id?.toString(),
        createdAt: uploadJob.createdAt,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Get upload job error:', error);
      throw new AppError('Failed to fetch upload job', 500, 'INTERNAL_ERROR');
    }
  }

  /**
   * List all upload jobs
   * @param {object} options - Query options
   * @returns {Promise<Array>} List of upload jobs
   */
  async listUploadJobs(options = {}) {
    try {
      const { page = 1, limit = 20 } = options;
      const skip = (page - 1) * limit;

      const uploadJobs = await UploadJob.find()
        .populate('uploadedBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      return uploadJobs.map((job) => ({
        id: job._id.toString(),
        fileName: job.originalFileName,
        status: job.status,
        recordCount: job.recordCount,
        uploadedBy: job.uploadedBy?._id?.toString(),
        createdAt: job.createdAt,
      }));
    } catch (error) {
      logger.error('List upload jobs error:', error);
      throw new AppError('Failed to list upload jobs', 500, 'INTERNAL_ERROR');
    }
  }
}

module.exports = new UploadService();
