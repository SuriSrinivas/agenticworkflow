const mongoose = require('mongoose');

const executionSchema = new mongoose.Schema(
  {
    workflow: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workflow',
      required: true,
      index: true
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    workflowSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    status: {
      type: String,
      enum: ['PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'RETRYING', 'PAUSED', 'CANCELLED'],
      default: 'PENDING',
      index: true
    },
    currentNodeId: String,
    input: mongoose.Schema.Types.Mixed,
    output: mongoose.Schema.Types.Mixed,
    error: mongoose.Schema.Types.Mixed,
    retryCount: {
      type: Number,
      default: 0
    },
    startedAt: Date,
    completedAt: Date,
    durationMs: Number,
    langGraph: {
      type: String,
      enum: ['available', 'not-installed'],
      default: 'not-installed'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Execution', executionSchema);
