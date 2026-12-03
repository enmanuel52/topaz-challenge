import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';

import type * as schema from './schema';

/** What expo-sqlite (device) and better-sqlite3 (tests) have in common. Every call is synchronous. */
export type Database = BaseSQLiteDatabase<'sync', unknown, typeof schema>;
