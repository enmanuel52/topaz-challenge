import { drizzle } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { CryptoDigestAlgorithm, digestStringAsync, getRandomBytes } from 'expo-crypto';
import { openDatabaseSync } from 'expo-sqlite';

import { systemClock } from '@/shared/dates';

import type { CryptoProvider } from './crypto';
import migrations from './db/migrations/migrations';
import * as schema from './db/schema';
import { networkLatency } from './latency';
import { createMockServer, type MockServer } from './server';

const crypto: CryptoProvider = {
  sha256: (value) => digestStringAsync(CryptoDigestAlgorithm.SHA256, value),
  randomBytes: getRandomBytes,
};

async function start(): Promise<MockServer> {
  const client = openDatabaseSync('mock-server.db');
  client.execSync('PRAGMA foreign_keys = ON');
  const db = drizzle(client, { schema, casing: 'snake_case' });
  await migrate(db, migrations);
  return createMockServer({ db, clock: systemClock, crypto, latency: networkLatency });
}

/** The mock server on the device's SQLite. Its data survives restarts. */
export function createDeviceServer(): MockServer {
  let server: Promise<MockServer> | undefined;
  return {
    async handle(request) {
      server ??= start().catch((error: unknown) => {
        server = undefined; // The next request tries again.
        throw error;
      });
      return (await server).handle(request);
    },
  };
}
