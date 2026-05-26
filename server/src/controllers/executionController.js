const executionService = require('../services/executionService');

async function list(req, res) {
  const executions = await executionService.listExecutions(req.user.id);
  res.json({ executions });
}

async function get(req, res) {
  const execution = await executionService.getExecution(req.user.id, req.params.id);
  res.json({ execution });
}

async function timeline(req, res) {
  const logs = await executionService.getTimeline(req.user.id, req.params.id);
  res.json({ logs });
}

async function pause(req, res) {
  const execution = await executionService.setStatus(req.user.id, req.params.id, 'PAUSED');
  res.json({ execution });
}

async function resume(req, res) {
  const execution = await executionService.setStatus(req.user.id, req.params.id, 'RUNNING');
  res.json({ execution });
}

async function cancel(req, res) {
  const execution = await executionService.setStatus(req.user.id, req.params.id, 'CANCELLED');
  res.json({ execution });
}

module.exports = { list, get, timeline, pause, resume, cancel };
