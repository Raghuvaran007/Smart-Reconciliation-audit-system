const mongoose = require('mongoose');

/**
 * AuditLog Schema (Immutable)
 * Tracks all changes to records and upload jobs
 * No updates or deletes allowed after insert
 */
const auditLogSchema = new mongoose.Schema(
  {
    entityType: {
      type: String,
      enum: ['Record', 'UploadJob'],
      required: [true, 'Entity type is required'],
      index: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Entity ID is required'],
      index: true,
    },
    oldValue: {
      type: mongoose.Schema.Types.Mixed,
      required: [true, 'Old value is required'],
    },
    newValue: {
      type: mongoose.Schema.Types.Mixed,
      required: [true, 'New value is required'],
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Changed by is required'],
      index: true,
    },
    source: {
      type: String,
      enum: ['SYSTEM', 'MANUAL'],
      required: [true, 'Source is required'],
      default: 'MANUAL',
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false, // We use custom timestamp field
  }
);

// Indexes for efficient querying
auditLogSchema.index({ entityType: 1, entityId: 1 });
auditLogSchema.index({ changedBy: 1 });
auditLogSchema.index({ timestamp: -1 });

/**
 * Prevent updates and deletes
 */
auditLogSchema.pre(['updateOne', 'updateMany', 'findOneAndUpdate', 'deleteOne', 'deleteMany', 'findOneAndDelete'], function () {
  throw new Error('AuditLogs are immutable and cannot be updated or deleted');
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
