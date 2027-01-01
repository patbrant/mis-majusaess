// Tabellen von Better Auth (Kern mit E-Mail und Passwort).
// Wer weitere Better-Auth-Plugins aktiviert, muss deren Tabellen hier ergänzen.
import { boolean, index, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

const zeit = (name: string) => timestamp(name, { withTimezone: true });
const stempel = () => ({
  createdAt: zeit('created_at').notNull().defaultNow(),
  updatedAt: zeit('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
});

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  ...stempel(),
});

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: zeit('expires_at').notNull(),
  token: text('token').notNull().unique(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  ...stempel(),
}, (t) => [index('session_user_id_idx').on(t.userId)]);

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: zeit('access_token_expires_at'),
  refreshTokenExpiresAt: zeit('refresh_token_expires_at'),
  scope: text('scope'),
  password: text('password'),
  ...stempel(),
}, (t) => [index('account_user_id_idx').on(t.userId)]);

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: zeit('expires_at').notNull(),
  ...stempel(),
}, (t) => [index('verification_identifier_idx').on(t.identifier)]);
