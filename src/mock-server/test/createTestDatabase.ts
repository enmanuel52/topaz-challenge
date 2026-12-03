import SQLite from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

import type { Database } from '../db/database';
import * as schema from '../db/schema';

/** A new in-memory database with the migrations the app ships. */
export function createTestDatabase(): Database {
  const client = new SQLite(':memory:');
  client.pragma('foreign_keys = ON');
  const db = drizzle(client, { schema, casing: 'snake_case' });
  migrate(db, { migrationsFolder: 'src/mock-server/db/migrations' });
  return db;
}
