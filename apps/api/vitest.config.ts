import { defineConfig } from 'vitest/config';

// Lokal kommen die Einstellungen aus .env, in der CI aus dem Workflow.
try { process.loadEnvFile('.env'); } catch { /* keine .env vorhanden */ }

export default defineConfig({ test: { include: ['test/**/*.test.ts'] } });
