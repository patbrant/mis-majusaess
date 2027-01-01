import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from './db/index.ts';
import * as schema from './db/schema.ts';

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  // Nur lokal nötig: Dort laufen Expo und API auf verschiedenen Ports.
  trustedOrigins: process.env.DEV_WEB_ORIGIN ? [process.env.DEV_WEB_ORIGIN] : [],
  emailAndPassword: { enabled: true, minPasswordLength: 12 },
});
