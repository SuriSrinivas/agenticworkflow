const env = require('../config/env');
const { createRedisConnection } = require('../config/redis');
const orchestrator = require('../agents/orchestrator');

let queue;
let worker;

function initExecutionQueue() {
  if (!env.redisUrl) {
    console.warn('[queue] REDIS_URL not set. Using in-memory execution fallback.');
    return { mode: 'memory' };
  }

  const { Queue, Worker } = require('bullmq');
  const connection = createRedisConnection();
  queue = new Queue('workflow-executions', { connection });
  worker = new Worker(
    'workflow-executions',
    async (job) => orchestrator.runExecution(job.data.execution),
    { connection }
  );

  worker.on('failed', (job, error) => {
    console.error(`[queue] Execution job ${job?.id} failed`, error);
  });

  console.log('[queue] BullMQ workflow execution queue ready.');
  return { mode: 'bullmq' };
}

async function enqueueExecution(execution) {
  if (!queue) {
    setImmediate(() => {
      orchestrator.runExecution(execution).catch((error) => {
        console.error('[queue] In-memory execution failed', error);
      });
    });
    return { queued: true, mode: 'memory' };
  }

  await queue.add(
    'run-workflow',
    { execution },
    {
      attempts: 3,
      backoff: { type: 'exponential', delay: 1000 },
      removeOnComplete: 100,
      removeOnFail: 100
    }
  );
  return { queued: true, mode: 'bullmq' };
}

module.exports = { initExecutionQueue, enqueueExecution };
