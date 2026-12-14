import dns from "node:dns";
import mongoose from "mongoose";

// Some local setups (VPNs, DNS agents, proxies) point the OS resolver at
// 127.0.0.1, which Node's c-ares resolver cannot query — Atlas SRV lookups then
// fail with `querySrv ECONNREFUSED`. Setting MONGODB_DNS_SERVERS in .env.local
// works around it locally. Leave it unset in production.
const dnsServers = process.env.MONGODB_DNS_SERVERS;
if (dnsServers) {
  dns.setServers(
    dnsServers
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean),
  );
}

type Cache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  failedAt: number | null;
};

// A failed connection is retried after this pause instead of being cached for
// the life of the process, so a database blip does not disable the admin panel
// until the next deploy or cold start.
const RETRY_AFTER_MS = 15_000;

const globalCache = globalThis as unknown as { __dmMongoose?: Cache };
const cache: Cache =
  globalCache.__dmMongoose ?? (globalCache.__dmMongoose = { conn: null, promise: null, failedAt: null });

export function hasDatabase(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

export async function dbConnect(): Promise<typeof mongoose | null> {
  if (!hasDatabase()) return null;
  if (cache.conn) return cache.conn;
  if (cache.failedAt && Date.now() - cache.failedAt < RETRY_AFTER_MS) return null;

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(process.env.MONGODB_URI as string, {
        serverSelectionTimeoutMS: 6000,
        bufferCommands: false,
      })
      .catch((error) => {
        cache.failedAt = Date.now();
        cache.promise = null;
        console.error("[db] connection failed:", error instanceof Error ? error.message : error);
        throw error;
      });
  }

  try {
    cache.conn = await cache.promise;
    cache.failedAt = null;
    return cache.conn;
  } catch {
    return null;
  }
}
