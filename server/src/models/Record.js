const mongoose = require('mongoose');

/**
 * Record Schema
 * Represents transaction records from uploaded files or system records
 */
const recordSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      required: [true, 'Transaction ID is required'],
    },
    referenceNumber: {
      type: String,
      default: null,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    uploadJobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UploadJob',
      required: [true, 'Upload job ID is required'],
    },
    isSystemRecord: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
recordSchema.index({ transactionId: 1 });
recordSchema.index({ referenceNumber: 1 });
recordSchema.index({ uploadJobId: 1 });
recordSchema.index({ isSystemRecord: 1 });
recordSchema.index({ transactionId: 1, amount: 1 }); // Compound index for exact match queries

module.exports = mongoose.model('Record', recordSchema);
