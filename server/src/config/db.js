const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const fs = require('fs');
const path = require('path');

let mongod = null;

const connectDB = async () => {
  const uriFromEnv = process.env.MONGODB_URI;

  if (uriFromEnv) {
    try {
      const conn = await mongoose.connect(uriFromEnv, {
        serverSelectionTimeoutMS: 3000,
      });
      console.log(`[DB] Connected to MongoDB at: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      console.warn(`[DB] Failed to connect to MONGODB_URI (${uriFromEnv}): ${err.message}.`);
      console.log('[DB] Falling back to self-contained MongoMemoryServer...');
    }
  }

  try {
    mongod = await MongoMemoryServer.create({
      instance: {
        dbName: 'rms_production',
      },
    });
    const memoryUri = mongod.getUri();
    const conn = await mongoose.connect(memoryUri);
    console.log(`[DB] Connected to MongoMemoryServer at: ${memoryUri}`);

    // Cache the memory URI for client / seed scripts in this session
    process.env.MONGODB_URI = memoryUri;

    return conn;
  } catch (memErr) {
    console.error(`[DB] Error starting database: ${memErr.message}`);
    throw memErr;
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongod) {
      await mongod.stop();
    }
    console.log('[DB] Database disconnected successfully.');
  } catch (err) {
    console.error('[DB] Error during disconnect:', err.message);
  }
};

module.exports = { connectDB, disconnectDB };
