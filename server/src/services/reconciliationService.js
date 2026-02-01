const Record = require('../models/Record');
const ReconciliationResult = require('../models/ReconciliationResult');
const UploadJob = require('../models/UploadJob');
const { AppError } = require('../utils/errors');
const logger = require('../utils/logger');

/**
 * Reconciliation Service
 * Handles reconciliation logic with configurable rules
 */
class ReconciliationService {
  /**
   * Trigger reconciliation for an upload job
   * @param {string} uploadJobId - Upload job ID
   * @param {string} userId - User ID triggering reconciliation
   * @returns {Promise<object>} Reconciliation status
   */
  async triggerReconciliation(uploadJobId, userId) {
    try {
      const uploadJob = await UploadJob.findById(uploadJobId);
      
      if (!uploadJob) {
        throw new AppError('Upload job not found', 404, 'NOT_FOUND');
      }

      if (uploadJob.status !== 'COMPLETED') {
        throw new AppError('Upload job is not completed yet', 400, 'VALIDATION_ERROR');
      }

      // Check if reconciliation already exists
      const existingResults = await ReconciliationResult.findOne({ uploadJobId });
      
      if (existingResults) {
        logger.info(`Reconciliation already exists for job ${uploadJobId}`);
        return {
          status: 'RECONCILIATION_EXISTS',
          message: 'Reconciliation already completed for this upload',
        };
      }

      // Process reconciliation asynchronously
      this.processReconciliation(uploadJobId, userId).catch((error) => {
        logger.error(`Error processing reconciliation for job ${uploadJobId}:`, error);
      });

      logger.info(`Reconciliation started for job ${uploadJobId}`);

      return {
        status: 'RECONCILIATION_STARTED',
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Trigger reconciliation error:', error);
      throw new AppError('Failed to trigger reconciliation', 500, 'INTERNAL_ERROR');
    }
  }

  /**
   * Process reconciliation asynchronously
   * @param {string} uploadJobId - Upload job ID
   * @param {string} userId - User ID
   */
  async processReconciliation(uploadJobId, userId) {
    try {
      // Get all records from this upload
      const uploadRecords = await Record.find({ uploadJobId, isSystemRecord: false });
      
      logger.info(`Processing reconciliation for ${uploadRecords.length} records`);

      // Get all system records (existing records not from this upload)
      const systemRecords = await Record.find({ isSystemRecord: true });

      const results = [];

      // Process each upload record
      for (const record of uploadRecords) {
        const result = await this.reconcileRecord(record, systemRecords);
        results.push({
          recordId: record._id,
          uploadJobId,
          ...result,
        });
      }

      // Batch insert reconciliation results
      const batchSize = 1000;
      for (let i = 0; i < results.length; i += batchSize) {
        const batch = results.slice(i, i + batchSize);
        await ReconciliationResult.insertMany(batch, { ordered: false });
      }

      logger.info(`Reconciliation completed for job ${uploadJobId}`, {
        totalRecords: results.length,
      });
    } catch (error) {
      logger.error(`Error processing reconciliation for job ${uploadJobId}:`, error);
      throw error;
    }
  }

  /**
   * Reconcile a single record against system records
   * @param {object} record - Record to reconcile
   * @param {Array} systemRecords - System records to match against
   * @returns {object} Reconciliation result
   */
  reconcileRecord(record, systemRecords) {
    // Check for duplicates (same transactionId in upload)
    // This would be checked against other upload records, but for simplicity,
    // we'll check against all records including system records

    // Rule 1: Exact Match - Transaction ID + Amount
    const exactMatch = systemRecords.find(
      (sysRecord) =>
        sysRecord.transactionId === record.transactionId &&
        sysRecord.amount === record.amount
    );

    if (exactMatch) {
      return {
        matchStatus: 'MATCHED',
        matchedFields: ['transactionId', 'amount'],
        mismatchedFields: [],
        systemRecordId: exactMatch._id,
      };
    }

    // Rule 2: Partial Match - Reference Number match AND amount variance ±2%
    if (record.referenceNumber) {
      const partialMatch = systemRecords.find((sysRecord) => {
        if (!sysRecord.referenceNumber || sysRecord.referenceNumber !== record.referenceNumber) {
          return false;
        }

        const variance = Math.abs(sysRecord.amount - record.amount) / sysRecord.amount;
        return variance <= 0.02; // 2% variance
      });

      if (partialMatch) {
        const matchedFields = ['referenceNumber'];
        const mismatchedFields = [];

        if (Math.abs(partialMatch.amount - record.amount) > 0.01) {
          mismatchedFields.push('amount');
        }

        return {
          matchStatus: 'PARTIAL',
          matchedFields,
          mismatchedFields,
          systemRecordId: partialMatch._id,
        };
      }
    }

    // Rule 3: Duplicate - Same Transaction ID (check against all records)
    const duplicateCount = systemRecords.filter(
      (sysRecord) => sysRecord.transactionId === record.transactionId
    ).length;

    if (duplicateCount > 0) {
      return {
        matchStatus: 'DUPLICATE',
        matchedFields: ['transactionId'],
        mismatchedFields: [],
      };
    }

    // Rule 4: Unmatched
    return {
      matchStatus: 'UNMATCHED',
      matchedFields: [],
      mismatchedFields: [],
    };
  }

  /**
   * Get reconciliation summary
   * @param {string} uploadJobId - Upload job ID
   * @returns {Promise<object>} Reconciliation summary
   */
  async getReconciliationSummary(uploadJobId) {
    try {
      const uploadJob = await UploadJob.findById(uploadJobId);
      
      if (!uploadJob) {
        throw new AppError('Upload job not found', 404, 'NOT_FOUND');
      }

      const results = await ReconciliationResult.find({ uploadJobId });
      
      if (results.length === 0) {
        throw new AppError('Reconciliation not found. Please trigger reconciliation first.', 404, 'NOT_FOUND');
      }

      const summary = {
        totalRecords: results.length,
        matched: 0,
        partialMatched: 0,
        unmatched: 0,
        duplicates: 0,
      };

      results.forEach((result) => {
        switch (result.matchStatus) {
          case 'MATCHED':
            summary.matched++;
            break;
          case 'PARTIAL':
            summary.partialMatched++;
            break;
          case 'UNMATCHED':
            summary.unmatched++;
            break;
          case 'DUPLICATE':
            summary.duplicates++;
            break;
        }
      });

      summary.accuracyPercentage = Math.round(
        ((summary.matched + summary.partialMatched) / summary.totalRecords) * 100
      );

      return summary;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Get reconciliation summary error:', error);
      throw new AppError('Failed to fetch reconciliation summary', 500, 'INTERNAL_ERROR');
    }
  }

  /**
   * Get reconciled records with pagination
   * @param {string} uploadJobId - Upload job ID
   * @param {object} options - Query options
   * @returns {Promise<object>} Paginated records
   */
  async getReconciledRecords(uploadJobId, options = {}) {
    try {
      const { status, page = 1, limit = 20 } = options;
      const skip = (page - 1) * limit;

      const query = { uploadJobId };
      if (status) {
        query.matchStatus = status.toUpperCase();
      }

      const [results, total] = await Promise.all([
        ReconciliationResult.find(query)
          .populate('recordId')
          .populate('systemRecordId')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        ReconciliationResult.countDocuments(query),
      ]);

      const data = results.map((result) => ({
        recordId: result.recordId?._id?.toString(),
        transactionId: result.recordId?.transactionId,
        amount: result.recordId?.amount,
        matchStatus: result.matchStatus,
        matchedFields: result.matchedFields,
        mismatchedFields: result.mismatchedFields,
      }));

      return {
        data,
        pagination: {
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('Get reconciled records error:', error);
      throw new AppError('Failed to fetch reconciled records', 500, 'INTERNAL_ERROR');
    }
  }
}

module.exports = new ReconciliationService();
