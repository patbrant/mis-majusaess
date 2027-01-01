import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { user } from './auth-schema.ts';

export * from './auth-schema.ts';

// Beispieltabelle. Ersetze sie durch das Herzstück deiner Idee.
export const eintraege = pgTable('eintraege', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  text: text('text').notNull(),
  erstelltAm: timestamp('erstellt_am', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('eintraege_user_idx').on(t.userId)]);
