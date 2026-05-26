const env = require('./env');

function createRedisConnection() {
  if (!env.redisUrl) return null;

  const IORedis = require('ioredis');
  return new IORedis(env.redisUrl, {
    maxRetriesPerRequest: null
  });
}

module.exports = { createRedisConnection };
