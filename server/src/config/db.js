import mongoose from 'mongoose';

let memoryServer = null;

export async function connectDB(uri = process.env.MONGO_URI) {
  const targetUri = uri || 'mongodb://127.0.0.1:27017/prepcampus';

  if (process.env.USE_MEMORY_DB === 'true') {
    return startMemoryMongo();
  }

  try {
    await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: 3500,
    });
    console.log(`[DB] Connected to MongoDB at ${targetUri}`);
    return { mode: 'mongodb', uri: targetUri };
  } catch (err) {
    if (process.env.ALLOW_MEMORY_DB_FALLBACK === 'true') {
      console.warn(`[DB] Could not reach MongoDB (${err.message}). Starting in-memory MongoDB fallback...`);
      return startMemoryMongo();
    }
    throw err;
  }
}

async function startMemoryMongo() {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  console.log(`[DB] Connected to in-memory MongoDB instance`);
  return { mode: 'memory', uri: memUri };
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
