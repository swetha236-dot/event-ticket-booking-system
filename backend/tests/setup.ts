
import fs from 'node:fs';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import {
  beforeAll,
  afterAll,
  afterEach,
} from 'vitest';

const TEST_JWT_SECRET = 'test-jwt-secret-must-be-at-least-32-bytes-long';
const WINDOWS_LOCAL_MONGOD = 'C:\\Program Files\\MongoDB\\Server\\9.0\\bin\\mongod.exe';

let mongoServer: MongoMemoryReplSet;

const resolveMongoBinaryOptions = () => {
  if (process.env.MONGOMS_SYSTEM_BINARY) {
    return { systemBinary: process.env.MONGOMS_SYSTEM_BINARY };
  }

  if (process.platform === 'win32' && fs.existsSync(WINDOWS_LOCAL_MONGOD)) {
    return { systemBinary: WINDOWS_LOCAL_MONGOD };
  }

  return undefined;
};

beforeAll(async () => {
  process.env.JWT_SECRET ??= TEST_JWT_SECRET;
  process.env.JWT_EXPIRES_IN ??= '1h';

  const binaryOptions = resolveMongoBinaryOptions();
  mongoServer = await MongoMemoryReplSet.create({
    binary: binaryOptions,
    replSet: { count: 1 }
  });

  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  const collections = mongoose.connection.collections;

  for (const collection of Object.values(collections)) {
    await collection.deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();

  if (mongoServer) {
    await mongoServer.stop();
  }
});
