const workflowService = require('../services/workflowService');
const aiGenerationService = require('../services/aiGenerationService');
const executionService = require('../services/executionService');
const { enqueueExecution } = require('../queues/executionQueue');

async function dashboard(req, res) {
  const metrics = await workflowService.getDashboardMetrics(req.user.id);
  res.json(metrics);
}

async function list(req, res) {
  const workflows = await workflowService.listWorkflows(req.user.id, req.query);
  res.json({ workflows });
}

async function create(req, res) {
  const workflow = await workflowService.createWorkflow(req.user.id, req.body);
  res.status(201).json({ workflow });
}

async function generate(req, res) {
  const result = await aiGenerationService.generateWorkflow(req.body.prompt);
  res.json(result);
}

async function get(req, res) {
  const workflow = await workflowService.getWorkflow(req.user.id, req.params.id);
  res.json({ workflow });
}

async function update(req, res) {
  const workflow = await workflowService.updateWorkflow(req.user.id, req.params.id, req.body);
  res.json({ workflow });
}

async function duplicate(req, res) {
  const workflow = await workflowService.duplicateWorkflow(req.user.id, req.params.id);
  res.status(201).json({ workflow });
}

async function execute(req, res) {
  const workflow = await workflowService.getWorkflow(req.user.id, req.params.id);
  const execution = await executionService.createExecution(req.user.id, workflow, req.body?.input || {});
  const queue = await enqueueExecution(execution);

  res.status(202).json({ execution, queue });
}

async function remove(req, res) {
  await workflowService.deleteWorkflow(req.user.id, req.params.id);
  res.status(204).send();
}

module.exports = { dashboard, list, create, generate, get, update, duplicate, execute, remove };
