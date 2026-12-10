import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { env } from '../src/config/env.js';
import { isPlaceholderUri } from '../src/config/db.js';

let replSet = null;

export async function connectTestDb() {
  if (env.MONGODB_URI_TEST && !isPlaceholderUri(env.MONGODB_URI_TEST)) {
    if (env.MONGODB_URI_TEST === env.MONGODB_URI) {
      throw new Error('MONGODB_URI_TEST must not equal MONGODB_URI');
    }
    await mongoose.connect(env.MONGODB_URI_TEST);
    return;
  }

  replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1 },
  });
  await mongoose.connect(replSet.getUri());
}

export async function clearTestDb() {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((c) => c.deleteMany({})));
}

export async function disconnectTestDb() {
  await mongoose.disconnect();
  if (replSet) {
    await replSet.stop();
    replSet = null;
  }
}
