const mongoose = require('mongoose');

/**
 * UploadJob Schema
 * Tracks file uploads and their processing status
 */
const uploadJobSchema = new mongoose.Schema(
  {
    fileHash: {
      type: String,
      required: [true, 'File hash is required'],
      unique: true,
      index: true,
    },
    originalFileName: {
      type: String,
      required: [true, 'Original file name is required'],
    },
    status: {
      type: String,
      enum: ['PROCESSING', 'COMPLETED', 'FAILED'],
      required: true,
      default: 'PROCESSING',
      index: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Uploader is required'],
      index: true,
    },
    recordCount: {
      type: Number,
      default: 0,
    },
    error: {
      type: String,
      default: null,
    },
    filePath: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
uploadJobSchema.index({ fileHash: 1 }, { unique: true });
uploadJobSchema.index({ uploadedBy: 1 });
uploadJobSchema.index({ status: 1 });
uploadJobSchema.index({ createdAt: -1 });

module.exports = mongoose.model('UploadJob', uploadJobSchema);
