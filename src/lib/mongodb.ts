import dns from "dns";
import mongoose from "mongoose";

// Fast IPv4 shard lookup accelerator (bypasses slow Windows/Docker SRV & IPv6 DNS stalls)
const ATLAS_SHARD_IPS: Record<string, string> = {
  "ac-k85qtjy-shard-00-00.jbtr81i.mongodb.net": "159.41.242.133",
  "ac-k85qtjy-shard-00-01.jbtr81i.mongodb.net": "159.41.242.144",
  "ac-k85qtjy-shard-00-02.jbtr81i.mongodb.net": "159.41.242.157",
  "rncluster.jbtr81i.mongodb.net": "159.41.242.133",
};

declare global {
  // eslint-disable-next-line no-var
  var __rnDnsPatched: boolean | undefined;
  var _mongooseCache: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
    currentUri?: string;
  };
}

if (!global.__rnDnsPatched) {
  global.__rnDnsPatched = true;
  const origLookup = dns.lookup;
  (dns as any).lookup = (hostname: string, options: any, callback: any) => {
    if (typeof options === "function") {
      callback = options;
      options = {};
    }
    const mappedIp = ATLAS_SHARD_IPS[hostname];
    if (mappedIp) {
      if (options && typeof options === "object" && options.all) {
        return callback(null, [{ address: mappedIp, family: 4 }]);
      }
      return callback(null, mappedIp, 4);
    }
    return origLookup(hostname, options, callback);
  };
}

const DIRECT_ATLAS_URI =
  "mongodb://web_db_user:EoK0ZBimp3zGV9ZY@ac-k85qtjy-shard-00-00.jbtr81i.mongodb.net:27017,ac-k85qtjy-shard-00-01.jbtr81i.mongodb.net:27017,ac-k85qtjy-shard-00-02.jbtr81i.mongodb.net:27017/rn-valves?ssl=true&replicaSet=atlas-p9l75x-shard-0&authSource=admin&retryWrites=true&w=majority";

let cached = global._mongooseCache;

if (!cached) {
  cached = global._mongooseCache = { conn: null, promise: null };
}

export async function connectDB(): Promise<typeof mongoose> {
  const rawUri = process.env.MONGODB_URI || "";
  const targetUri =
    !rawUri || rawUri.includes("rncluster.jbtr81i.mongodb.net")
      ? DIRECT_ATLAS_URI
      : rawUri;

  // If URI changed, reset cached connection
  if (cached.currentUri && cached.currentUri !== targetUri && cached.conn) {
    try {
      await mongoose.disconnect();
    } catch {}
    cached.conn = null;
    cached.promise = null;
  }

  // If already connected with readyState === 1
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(targetUri, {
        bufferCommands: false,
        maxPoolSize: process.env.NODE_ENV === "production" ? 50 : 10,
        minPoolSize: process.env.NODE_ENV === "production" ? 5 : 1,
        maxIdleTimeMS: 60000,
        serverSelectionTimeoutMS: 5000,
      })
      .then((m) => {
        cached.conn = m;
        cached.currentUri = targetUri;
        return m;
      })
      .catch((err) => {
        cached.promise = null;
        cached.conn = null;
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
    cached.currentUri = targetUri;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    cached.conn = null;
    throw err;
  }
}
