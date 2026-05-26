const plannerAgent = require('./plannerAgent');
const executionAgent = require('./executionAgent');
const validationAgent = require('./validationAgent');
const recoveryAgent = require('./recoveryAgent');
const monitoringAgent = require('./monitoringAgent');
const executionService = require('../services/executionService');

async function runExecution(execution) {
  const startedAt = new Date();
  let current = await executionService.updateExecution(execution.id, {
    status: 'RUNNING',
    startedAt
  });

  await executionService.appendLog(current, monitoringAgent.monitoringEvent('Execution started.', {
    langGraph: current.langGraph
  }));

  try {
    const plan = await plannerAgent.plan(current.workflowSnapshot);
    await executionService.appendLog(current, {
      agent: 'planner',
      level: 'success',
      eventType: 'planner.completed',
      message: `Planned ${plan.nodeOrder.length} node(s).`,
      metadata: plan
    });

    const context = { input: current.input, output: {} };
    for (const nodeId of plan.nodeOrder) {
      const node = current.workflowSnapshot.nodes.find((candidate) => candidate.id === nodeId);
      if (!node) continue;

      current = await executionService.updateExecution(current.id, { currentNodeId: node.id });
      await executionService.appendLog(current, {
        nodeId: node.id,
        agent: 'execution',
        level: 'info',
        eventType: 'node.started',
        message: `Running ${node.data?.label || node.id}.`
      });

      const output = await executionAgent.executeNode(node, context);
      context.output[node.id] = output;

      await executionService.appendLog(current, {
        nodeId: node.id,
        agent: 'execution',
        level: 'success',
        eventType: 'node.completed',
        message: `${node.data?.label || node.id} completed.`,
        metadata: output
      });

      const validation = await validationAgent.validateNode(node, output);
      await executionService.appendLog(current, {
        nodeId: node.id,
        agent: 'validation',
        level: validation.valid ? 'success' : 'error',
        eventType: validation.valid ? 'validation.passed' : 'validation.failed',
        message: validation.valid ? 'Required outputs verified.' : 'Required outputs are missing.',
        metadata: validation
      });

      if (!validation.valid) {
        throw new Error(`MISSING_FIELDS: ${validation.missingFields.join(', ')}`);
      }
    }

    const completedAt = new Date();
    current = await executionService.updateExecution(current.id, {
      status: 'COMPLETED',
      output: context.output,
      completedAt,
      durationMs: completedAt - startedAt,
      currentNodeId: null
    });

    await executionService.appendLog(current, {
      agent: 'monitoring',
      level: 'success',
      eventType: 'execution.completed',
      message: 'Execution completed successfully.'
    });
    await executionService.createNotification(current.owner, current, 'success', 'Execution completed', current.workflowSnapshot.name);
  } catch (error) {
    const recovery = recoveryAgent.classifyFailure(error);
    await executionService.appendLog(current, {
      agent: 'recovery',
      level: 'error',
      eventType: 'recovery.classified',
      message: `Failure classified as ${recovery.type}.`,
      metadata: { action: recovery.action, error: error.message }
    });

    const completedAt = new Date();
    current = await executionService.updateExecution(current.id, {
      status: recovery.action === 'retry_with_backoff' ? 'RETRYING' : 'FAILED',
      error: { message: error.message, classification: recovery.type, action: recovery.action },
      completedAt,
      durationMs: completedAt - startedAt
    });

    await executionService.createNotification(current.owner, current, 'failure', 'Execution failed', error.message);
  }
}

module.exports = { runExecution };
