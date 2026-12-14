import dns from "node:dns";
import mongoose from "mongoose";

if (process.env.MONGODB_DNS_SERVERS) {
  dns.setServers(
    process.env.MONGODB_DNS_SERVERS.split(",").map((value) => value.trim()).filter(Boolean),
  );
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.log("MONGODB_URI is not set");
  process.exit(1);
}

try {
  const started = Date.now();
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000, bufferCommands: false });
  const ping = await mongoose.connection.db.admin().ping();
  const collections = await mongoose.connection.db.listCollections().toArray();
  const counts = {};
  for (const collection of collections) {
    counts[collection.name] = await mongoose.connection.db.collection(collection.name).countDocuments();
  }
  console.log(
    JSON.stringify({
      ok: ping.ok === 1,
      host: mongoose.connection.host,
      database: mongoose.connection.name,
      ms: Date.now() - started,
      collections: counts,
    }),
  );
} catch (error) {
  console.log("FAILED:", error instanceof Error ? error.message : String(error));
  process.exit(1);
} finally {
  await mongoose.disconnect().catch(() => {});
}
