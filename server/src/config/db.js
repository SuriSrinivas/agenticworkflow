const mongoose = require('mongoose');
const env = require('./env');

let usingMemoryFallback = false;

async function connectDb() {
  if (!env.mongoUri) {
    usingMemoryFallback = true;
    console.warn('[db] MONGODB_URI not set. Using in-memory fallback.');
    return { mode: 'memory' };
  }

  try {
    await mongoose.connect(env.mongoUri);
    usingMemoryFallback = false;
    console.log('[db] Connected to MongoDB');
    return { mode: 'mongo' };
  } catch (error) {
    usingMemoryFallback = true;
    console.warn(`[db] MongoDB connection failed. Using in-memory fallback. ${error.message}`);
    return { mode: 'memory' };
  }
}

function isMemoryMode() {
  return usingMemoryFallback || mongoose.connection.readyState !== 1;
}

module.exports = { connectDb, isMemoryMode };
