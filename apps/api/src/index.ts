import { serve } from '@hono/node-server';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { app } from './app.ts';
import { db, pool } from './db/index.ts';

await migrate(db, { migrationsFolder: './drizzle' });
const server = serve({ fetch: app.fetch, port: Number(process.env.PORT ?? 3000) }, (i) =>
  console.log(`API läuft auf Port ${i.port}`));

process.on('SIGTERM', () => server.close(() => pool.end()));
