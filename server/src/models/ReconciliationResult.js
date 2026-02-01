const mongoose = require('mongoose');

/**
 * ReconciliationResult Schema
 * Stores reconciliation results for each record
 */
const reconciliationResultSchema = new mongoose.Schema(
  {
    recordId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Record',
      required: [true, 'Record ID is required'],
      index: true,
    },
    matchStatus: {
      type: String,
      enum: ['MATCHED', 'PARTIAL', 'UNMATCHED', 'DUPLICATE'],
      required: [true, 'Match status is required'],
      index: true,
    },
    matchedFields: {
      type: [String],
      default: [],
    },
    mismatchedFields: {
      type: [String],
      default: [],
    },
    systemRecordId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Record',
      default: null,
    },
    uploadJobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UploadJob',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
reconciliationResultSchema.index({ recordId: 1 });
reconciliationResultSchema.index({ matchStatus: 1 });
reconciliationResultSchema.index({ uploadJobId: 1 });
reconciliationResultSchema.index({ uploadJobId: 1, matchStatus: 1 }); // Compound index for filtered queries

module.exports = mongoose.model('ReconciliationResult', reconciliationResultSchema);
