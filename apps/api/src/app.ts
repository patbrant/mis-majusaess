import { serveStatic } from '@hono/node-server/serve-static';
import { and, desc, eq, sql } from 'drizzle-orm';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { z } from 'zod';
import { auth } from './auth.ts';
import { db } from './db/index.ts';
import { eintraege } from './db/schema.ts';

export const app = new Hono();

app.get('/healthz', async (c) => {
  await db.execute(sql`select 1`);
  return c.text('ok');
});

if (process.env.DEV_WEB_ORIGIN) {
  app.use('/api/*', cors({ origin: process.env.DEV_WEB_ORIGIN, credentials: true }));
}
app.on(['GET', 'POST'], '/api/auth/*', (c) => auth.handler(c.req.raw));

// Alles unter /api/v1 verlangt eine Anmeldung. Neue Routen gehören hierhin.
const api = new Hono<{ Variables: { userId: string } }>();
api.use(async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) return c.json({ error: 'Nicht angemeldet' }, 401);
  c.set('userId', session.user.id);
  await next();
});

const neuerEintrag = z.object({ text: z.string().trim().min(1).max(500) });

api.get('/eintraege', async (c) =>
  c.json(await db.select().from(eintraege)
    .where(eq(eintraege.userId, c.get('userId')))
    .orderBy(desc(eintraege.erstelltAm)).limit(100)));

api.post('/eintraege', async (c) => {
  const input = neuerEintrag.safeParse(await c.req.json().catch(() => null));
  if (!input.success) return c.json({ error: 'Ungültige Eingabe' }, 400);
  const [row] = await db.insert(eintraege)
    .values({ text: input.data.text, userId: c.get('userId') }).returning();
  return c.json(row, 201);
});

api.delete('/eintraege/:id{[0-9a-f-]{36}}', async (c) => {
  // Immer auch nach userId filtern, sonst könnte jeder fremde Einträge löschen.
  const rows = await db.delete(eintraege)
    .where(and(eq(eintraege.id, c.req.param('id')), eq(eintraege.userId, c.get('userId'))))
    .returning({ id: eintraege.id });
  return rows.length ? c.body(null, 204) : c.json({ error: 'Nicht gefunden' }, 404);
});

app.route('/api/v1', api);
app.all('/api/*', (c) => c.json({ error: 'Nicht gefunden' }, 404));

// Die gebaute Web-App liegt im selben Container. Unbekannte Pfade übernimmt der Client-Router.
app.use('*', serveStatic({ root: './public' }));
app.get('*', serveStatic({ path: './public/index.html' }));
