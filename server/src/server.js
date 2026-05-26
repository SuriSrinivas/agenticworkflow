const http = require('http');
const app = require('./app');
const env = require('./config/env');
const { connectDb } = require('./config/db');
const { initSocket } = require('./config/socket');
const { initExecutionQueue } = require('./queues/executionQueue');

async function start() {
  await connectDb();

  const server = http.createServer(app);
  initSocket(server, env.clientUrl);
  initExecutionQueue();

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`[server] Port ${env.port} is already in use. Stop the existing server or set PORT to another value in server/.env.`);
      process.exit(1);
    }

    console.error('[server] HTTP server error', error);
    process.exit(1);
  });

  server.listen(env.port, () => {
    console.log(`[server] Agentflow_AI API listening on port ${env.port}`);
  });
}

start().catch((error) => {
  console.error('[server] Failed to start', error);
  process.exit(1);
});
