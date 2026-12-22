import mongoose from 'mongoose';
import { env } from './env';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  mode: 'atlas' | 'memory' | null;
}

const g = globalThis as typeof globalThis & { __gooddeedsMongoose?: MongooseCache };
if (!g.__gooddeedsMongoose) {
  g.__gooddeedsMongoose = { conn: null, promise: null, mode: null };
}
const cache = g.__gooddeedsMongoose;

export async function connectDB(): Promise<{ mode: 'atlas' | 'memory' }> {
  if (cache.conn && mongoose.connection.readyState === 1 && cache.mode) {
    return { mode: cache.mode };
  }

  if (env.MONGODB_URI) {
    if (!cache.promise) {
      cache.promise = mongoose.connect(env.MONGODB_URI, {
        bufferCommands: false,
      });
    }
    cache.conn = await cache.promise;
    cache.mode = 'atlas';
    return { mode: 'atlas' };
  }

  // Do NOT try to spin up MongoMemoryServer inside Vercel Serverless Functions
  if (process.env.VERCEL) {
    throw new Error(
      'MONGODB_URI is not set in Vercel Environment Variables. Create a free MongoDB Atlas cluster and add MONGODB_URI in Vercel → Settings → Environment Variables.'
    );
  }

  // Local development fallback (dynamic import so Vercel doesn't bundle mongo binary)
  if (!cache.promise) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri();
    console.log('[DB] Started MongoMemoryServer (temporary local database)');
    cache.promise = mongoose.connect(uri);
  }
  cache.conn = await cache.promise;
  cache.mode = 'memory';
  return { mode: 'memory' };
}
