const { isMemoryMode } = require('../config/db');

function health(_req, res) {
  res.json({
    status: 'ok',
    service: 'Agentflow_AI API',
    uptime: process.uptime(),
    database: isMemoryMode() ? 'memory' : 'mongo',
    timestamp: new Date().toISOString()
  });
}

module.exports = { health };
