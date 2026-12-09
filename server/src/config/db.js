import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';

let memoryServer = null;

/**
 * Connects to MongoDB using MONGO_URI.
 * In development, if local MongoDB is unreachable and USE_IN_MEMORY_DB_FALLBACK is enabled,
 * automatically starts a persistent-path mongodb-memory-server instance so the app works out of the box.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shoplyn';

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return { mode: 'external', uri };
  } catch (err) {
    const allowFallback =
      process.env.NODE_ENV !== 'production' &&
      process.env.USE_IN_MEMORY_DB_FALLBACK !== 'false';

    if (!allowFallback) {
      console.error('MongoDB connection error:', err.message);
      throw err;
    }

    console.warn(
      `Primary MongoDB (${uri}) unavailable (${err.message}). Starting local embedded MongoDB...`
    );

    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const dbPath = path.resolve(process.cwd(), '.mongo-data');
    if (!fs.existsSync(dbPath)) {
      fs.mkdirSync(dbPath, { recursive: true });
    }

    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'shoplyn',
        dbPath,
        storageEngine: 'wiredTiger',
      },
    });

    const memUri = memoryServer.getUri('shoplyn');
    await mongoose.connect(memUri);
    console.log(`Embedded MongoDB connected: ${memUri}`);
    return { mode: 'embedded', uri: memUri };
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
}
