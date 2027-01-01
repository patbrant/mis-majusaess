import { createAuthClient } from 'better-auth/react';

// Gehostet liegen Web-App und API unter derselben Adresse, dann bleibt die Variable leer.
const baseURL = process.env.EXPO_PUBLIC_API_URL ?? '';

export const authClient = createAuthClient(baseURL ? { baseURL } : {});

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`${baseURL}/api/v1${path}`, {
    method: init.method ?? 'GET',
    credentials: 'include',
    headers: init.body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  if (!res.ok) throw new Error(`Anfrage fehlgeschlagen (${res.status})`);
  return (res.status === 204 ? undefined : await res.json()) as T;
}
