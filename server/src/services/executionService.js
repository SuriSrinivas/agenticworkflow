const crypto = require('crypto');
const Execution = require('../models/Execution');
const ExecutionLog = require('../models/ExecutionLog');
const Notification = require('../models/Notification');
const { getIo } = require('../config/socket');
const { isMemoryMode } = require('../config/db');
const ApiError = require('../utils/ApiError');
const { executions, executionLogs, notifications } = require('./memoryStore');

function langGraphStatus() {
  try {
    require.resolve('@langchain/langgraph');
    return 'available';
  } catch (_error) {
    return 'not-installed';
  }
}

function shapeExecution(execution) {
  return {
    id: execution.id || execution._id?.toString(),
    workflow: execution.workflow?.toString?.() || execution.workflow,
    owner: execution.owner?.toString?.() || execution.owner,
    workflowSnapshot: execution.workflowSnapshot,
    status: execution.status,
    currentNodeId: execution.currentNodeId || null,
    input: execution.input || {},
    output: execution.output || null,
    error: execution.error || null,
    retryCount: execution.retryCount || 0,
    startedAt: execution.startedAt || null,
    completedAt: execution.completedAt || null,
    durationMs: execution.durationMs || null,
    langGraph: execution.langGraph || 'not-installed',
    createdAt: execution.createdAt,
    updatedAt: execution.updatedAt
  };
}

function shapeLog(log) {
  return {
    id: log.id || log._id?.toString(),
    execution: log.execution?.toString?.() || log.execution,
    workflow: log.workflow?.toString?.() || log.workflow,
    nodeId: log.nodeId || null,
    agent: log.agent,
    level: log.level,
    eventType: log.eventType,
    message: log.message,
    metadata: log.metadata || {},
    createdAt: log.createdAt
  };
}

async function createExecution(ownerId, workflow, input = {}) {
  const now = new Date();
  const payload = {
    workflow: workflow.id,
    owner: ownerId,
    workflowSnapshot: workflow,
    status: 'PENDING',
    input,
    retryCount: 0,
    langGraph: langGraphStatus(),
    createdAt: now,
    updatedAt: now
  };

  if (isMemoryMode()) {
    const execution = { ...payload, id: crypto.randomUUID() };
    executions.set(execution.id, execution);
    return shapeExecution(execution);
  }

  const execution = await Execution.create(payload);
  return shapeExecution(execution);
}

async function updateExecution(executionId, patch) {
  if (isMemoryMode()) {
    const execution = executions.get(executionId);
    if (!execution) throw new ApiError(404, 'Execution not found.', 'EXECUTION_NOT_FOUND');
    const updated = { ...execution, ...patch, updatedAt: new Date() };
    executions.set(executionId, updated);
    return shapeExecution(updated);
  }

  const execution = await Execution.findByIdAndUpdate(executionId, patch, { new: true });
  if (!execution) throw new ApiError(404, 'Execution not found.', 'EXECUTION_NOT_FOUND');
  return shapeExecution(execution);
}

async function appendLog(execution, event) {
  const now = new Date();
  const payload = {
    execution: execution.id,
    workflow: execution.workflow,
    nodeId: event.nodeId || null,
    agent: event.agent,
    level: event.level || 'info',
    eventType: event.eventType,
    message: event.message,
    metadata: event.metadata || {},
    createdAt: now,
    updatedAt: now
  };

  let log;
  if (isMemoryMode()) {
    log = { ...payload, id: crypto.randomUUID() };
    executionLogs.set(log.id, log);
  } else {
    log = await ExecutionLog.create(payload);
  }

  const shaped = shapeLog(log);
  const io = getIo();
  if (io) io.to(`execution:${execution.id}`).emit('execution:event', shaped);
  return shaped;
}

async function listExecutions(ownerId) {
  if (isMemoryMode()) {
    return [...executions.values()]
      .filter((execution) => execution.owner === ownerId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(shapeExecution);
  }

  const rows = await Execution.find({ owner: ownerId }).sort({ createdAt: -1 });
  return rows.map(shapeExecution);
}

async function getExecution(ownerId, executionId) {
  let execution;
  if (isMemoryMode()) {
    execution = executions.get(executionId);
  } else {
    execution = await Execution.findById(executionId);
  }

  if (!execution || (execution.owner?.toString?.() || execution.owner) !== ownerId) {
    throw new ApiError(404, 'Execution not found.', 'EXECUTION_NOT_FOUND');
  }

  return shapeExecution(execution);
}

async function getTimeline(ownerId, executionId) {
  const execution = await getExecution(ownerId, executionId);

  if (isMemoryMode()) {
    return [...executionLogs.values()]
      .filter((log) => log.execution === execution.id)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .map(shapeLog);
  }

  const rows = await ExecutionLog.find({ execution: execution.id }).sort({ createdAt: 1 });
  return rows.map(shapeLog);
}

async function setStatus(ownerId, executionId, status) {
  const execution = await getExecution(ownerId, executionId);
  const updated = await updateExecution(execution.id, { status });
  await appendLog(updated, {
    agent: 'monitoring',
    level: status === 'CANCELLED' ? 'warning' : 'info',
    eventType: `execution.${status.toLowerCase()}`,
    message: `Execution ${status.toLowerCase()}.`
  });
  return updated;
}

async function createNotification(ownerId, execution, type, title, message) {
  const now = new Date();
  const notification = {
    id: crypto.randomUUID(),
    owner: ownerId,
    workflow: execution.workflow,
    execution: execution.id,
    type,
    title,
    message,
    read: false,
    createdAt: now,
    updatedAt: now
  };
  if (isMemoryMode()) {
    notifications.set(notification.id, notification);
    return notification;
  }

  const row = await Notification.create({
    owner: ownerId,
    workflow: execution.workflow,
    execution: execution.id,
    type,
    title,
    message,
    read: false
  });
  return row;
}

module.exports = {
  createExecution,
  updateExecution,
  appendLog,
  listExecutions,
  getExecution,
  getTimeline,
  setStatus,
  createNotification
};
