import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  driver: 'expo',
  casing: 'snake_case',
  schema: './src/mock-server/db/schema.ts',
  out: './src/mock-server/db/migrations',
});
