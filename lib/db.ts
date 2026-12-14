import mongoose from "mongoose";

type Cache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  failed: boolean;
};

const globalCache = globalThis as unknown as { __dmMongoose?: Cache };
const cache: Cache =
  globalCache.__dmMongoose ?? (globalCache.__dmMongoose = { conn: null, promise: null, failed: false });

export function hasDatabase(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

export async function dbConnect(): Promise<typeof mongoose | null> {
  if (!hasDatabase()) return null;
  if (cache.conn) return cache.conn;
  if (cache.failed) return null;

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(process.env.MONGODB_URI as string, {
        serverSelectionTimeoutMS: 6000,
        bufferCommands: false,
      })
      .catch((error) => {
        cache.failed = true;
        cache.promise = null;
        console.error("[db] connection failed:", error instanceof Error ? error.message : error);
        throw error;
      });
  }

  try {
    cache.conn = await cache.promise;
    return cache.conn;
  } catch {
    return null;
  }
}
