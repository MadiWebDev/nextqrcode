import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI || '';
const options = {};

let client: MongoClient | null = null;
let clientPromise: Promise<MongoClient> | null = null;

declare global {
   
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

export async function getMongoClient(): Promise<MongoClient> {
  if (!isMongoConfigured()) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  if (process.env.NODE_ENV === 'development') {
    if (!global._mongoClientPromise) {
      client = new MongoClient(uri, options);
      global._mongoClientPromise = client.connect();
    }
    return global._mongoClientPromise;
  } else {
    if (!clientPromise) {
      client = new MongoClient(uri, options);
      clientPromise = client.connect();
    }
    return clientPromise;
  }
}

let lazyClientPromise: Promise<MongoClient> | null = null;

export function getMongoClientLazy(): Promise<MongoClient> {
  if (!lazyClientPromise) {
    const deferred = {
      then(onFulfilled: unknown, onRejected: unknown) {
        return getMongoClient().then(
          onFulfilled as (v: MongoClient) => unknown,
          onRejected as (e: unknown) => unknown
        );
      },
      catch(onRejected: unknown) {
        return getMongoClient().catch(onRejected as (e: unknown) => unknown);
      },
      finally(onFinally: unknown) {
        return getMongoClient().finally(onFinally as () => void);
      },
      [Symbol.toStringTag]: 'Promise',
    };
    lazyClientPromise = deferred as Promise<MongoClient>;
  }
  return lazyClientPromise;
}

export async function getDatabase(dbName = 'qrcode_tools') {
  const client = await getMongoClient();
  return client.db(dbName);
}
