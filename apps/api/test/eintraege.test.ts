import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { app } from '../src/app.ts';
import { db, pool } from '../src/db/index.ts';

const json = { 'Content-Type': 'application/json' };

async function anmelden(name: string): Promise<Record<string, string>> {
  const res = await app.request('/api/auth/sign-up/email', {
    method: 'POST',
    headers: { ...json, Origin: process.env.BETTER_AUTH_URL! },
    body: JSON.stringify({ name, email: `${name}-${crypto.randomUUID()}@example.com`, password: 'test-passwort-123' }),
  });
  expect(res.status).toBe(200);
  return { ...json, Cookie: res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ') };
}

beforeAll(() => migrate(db, { migrationsFolder: './drizzle' }));
afterAll(() => pool.end());

it('verlangt eine Anmeldung', async () => {
  expect((await app.request('/api/v1/eintraege')).status).toBe(401);
});

it('zeigt und löscht nur eigene Einträge', async () => {
  const [anna, ben] = [await anmelden('anna'), await anmelden('ben')];
  const neu = await app.request('/api/v1/eintraege', { method: 'POST', headers: anna, body: '{"text":"Hallo"}' });
  expect(neu.status).toBe(201);
  const { id } = await neu.json() as { id: string };

  expect(await (await app.request('/api/v1/eintraege', { headers: ben })).json()).toEqual([]);
  expect((await app.request(`/api/v1/eintraege/${id}`, { method: 'DELETE', headers: ben })).status).toBe(404);
  expect((await app.request(`/api/v1/eintraege/${id}`, { method: 'DELETE', headers: anna })).status).toBe(204);
});
