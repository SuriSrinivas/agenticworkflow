const crypto = require('crypto');
const Workflow = require('../models/Workflow');
const { isMemoryMode } = require('../config/db');
const ApiError = require('../utils/ApiError');
const { workflows } = require('./memoryStore');

function shapeWorkflow(workflow) {
  if (!workflow) return null;
  return {
    id: workflow.id || workflow._id?.toString(),
    name: workflow.name,
    description: workflow.description || '',
    owner: workflow.owner?.toString?.() || workflow.owner,
    status: workflow.status,
    trigger: workflow.trigger || {},
    nodes: workflow.nodes || [],
    edges: workflow.edges || [],
    tags: workflow.tags || [],
    version: workflow.version || 1,
    lastExecutedAt: workflow.lastExecutedAt || null,
    createdAt: workflow.createdAt,
    updatedAt: workflow.updatedAt
  };
}

function matchesOwner(workflow, ownerId) {
  return (workflow.owner?.toString?.() || workflow.owner) === ownerId;
}

async function listWorkflows(ownerId, query = {}) {
  const search = query.search?.trim();
  const status = query.status?.trim();

  if (isMemoryMode()) {
    let rows = [...workflows.values()].filter((workflow) => matchesOwner(workflow, ownerId));
    if (status) rows = rows.filter((workflow) => workflow.status === status);
    if (search) {
      const needle = search.toLowerCase();
      rows = rows.filter((workflow) =>
        `${workflow.name} ${workflow.description} ${workflow.tags.join(' ')}`.toLowerCase().includes(needle)
      );
    }
    rows.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    return rows.map(shapeWorkflow);
  }

  const filter = { owner: ownerId };
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { name: new RegExp(search, 'i') },
      { description: new RegExp(search, 'i') },
      { tags: new RegExp(search, 'i') }
    ];
  }

  const rows = await Workflow.find(filter).sort({ updatedAt: -1 });
  return rows.map(shapeWorkflow);
}

async function getWorkflow(ownerId, workflowId) {
  let workflow;

  if (isMemoryMode()) {
    workflow = workflows.get(workflowId);
  } else {
    workflow = await Workflow.findById(workflowId);
  }

  if (!workflow || !matchesOwner(workflow, ownerId)) {
    throw new ApiError(404, 'Workflow not found.', 'WORKFLOW_NOT_FOUND');
  }

  return shapeWorkflow(workflow);
}

async function createWorkflow(ownerId, payload) {
  const now = new Date();
  const base = {
    name: payload.name,
    description: payload.description || '',
    owner: ownerId,
    status: payload.status || 'draft',
    trigger: payload.trigger || {},
    nodes: payload.nodes || [],
    edges: payload.edges || [],
    tags: payload.tags || [],
    version: 1,
    createdAt: now,
    updatedAt: now
  };

  if (isMemoryMode()) {
    const workflow = { ...base, id: crypto.randomUUID() };
    workflows.set(workflow.id, workflow);
    return shapeWorkflow(workflow);
  }

  const workflow = await Workflow.create(base);
  return shapeWorkflow(workflow);
}

async function updateWorkflow(ownerId, workflowId, payload) {
  if (isMemoryMode()) {
    const workflow = workflows.get(workflowId);
    if (!workflow || !matchesOwner(workflow, ownerId)) {
      throw new ApiError(404, 'Workflow not found.', 'WORKFLOW_NOT_FOUND');
    }

    const updated = {
      ...workflow,
      ...payload,
      owner: workflow.owner,
      id: workflow.id,
      version: (workflow.version || 1) + 1,
      updatedAt: new Date()
    };
    workflows.set(workflowId, updated);
    return shapeWorkflow(updated);
  }

  const workflow = await Workflow.findOneAndUpdate(
    { _id: workflowId, owner: ownerId },
    { ...payload, $inc: { version: 1 } },
    { new: true }
  );

  if (!workflow) {
    throw new ApiError(404, 'Workflow not found.', 'WORKFLOW_NOT_FOUND');
  }

  return shapeWorkflow(workflow);
}

async function duplicateWorkflow(ownerId, workflowId) {
  const source = await getWorkflow(ownerId, workflowId);
  return createWorkflow(ownerId, {
    name: `${source.name} Copy`,
    description: source.description,
    status: 'draft',
    trigger: source.trigger,
    nodes: source.nodes,
    edges: source.edges,
    tags: source.tags
  });
}

async function deleteWorkflow(ownerId, workflowId) {
  if (isMemoryMode()) {
    const workflow = workflows.get(workflowId);
    if (!workflow || !matchesOwner(workflow, ownerId)) {
      throw new ApiError(404, 'Workflow not found.', 'WORKFLOW_NOT_FOUND');
    }
    workflows.delete(workflowId);
    return { deleted: true };
  }

  const result = await Workflow.findOneAndDelete({ _id: workflowId, owner: ownerId });
  if (!result) {
    throw new ApiError(404, 'Workflow not found.', 'WORKFLOW_NOT_FOUND');
  }
  return { deleted: true };
}

async function getDashboardMetrics(ownerId) {
  const rows = await listWorkflows(ownerId);
  return {
    totalWorkflows: rows.length,
    activeWorkflows: rows.filter((workflow) => workflow.status === 'active').length,
    draftWorkflows: rows.filter((workflow) => workflow.status === 'draft').length,
    recentWorkflows: rows.slice(0, 5),
    executionStats: {
      total: 0,
      succeeded: 0,
      failed: 0,
      successRate: 0
    }
  };
}

module.exports = {
  listWorkflows,
  getWorkflow,
  createWorkflow,
  updateWorkflow,
  duplicateWorkflow,
  deleteWorkflow,
  getDashboardMetrics
};
