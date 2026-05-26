const mongoose = require('mongoose');

const nodeSchema = new mongoose.Schema(
  {
    id: String,
    type: String,
    position: {
      x: Number,
      y: Number
    },
    data: mongoose.Schema.Types.Mixed
  },
  { _id: false }
);

const edgeSchema = new mongoose.Schema(
  {
    id: String,
    source: String,
    target: String,
    sourceHandle: String,
    targetHandle: String,
    type: String,
    animated: Boolean,
    data: mongoose.Schema.Types.Mixed
  },
  { _id: false }
);

const workflowSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'paused', 'archived'],
      default: 'draft'
    },
    trigger: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    nodes: {
      type: [nodeSchema],
      default: []
    },
    edges: {
      type: [edgeSchema],
      default: []
    },
    tags: {
      type: [String],
      default: []
    },
    version: {
      type: Number,
      default: 1
    },
    lastExecutedAt: Date
  },
  { timestamps: true }
);

module.exports = mongoose.model('Workflow', workflowSchema);
