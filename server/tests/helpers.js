import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../src/app.js';
import { createStore } from '../src/db/store.js';
import { seedData } from '../src/db/seed.js';
import { createServices } from '../src/services/index.js';

/**
 * Boots the API on an ephemeral port against a throwaway datastore and returns
 * a `request` helper plus the services for direct assertions.
 */
export const startTestServer = async () => {
  const dir = mkdtempSync(join(tmpdir(), 'gym-api-'));
  const file = join(dir, 'db.json');
  const store = createStore({ file, seed: seedData });
  const services = createServices(store, { jwtSecret: 'test-secret', jwtTtl: 3600 });
  const server = createServer(createApp({ services, corsOrigins: ['*'] }));

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  /**
   * @param {string} path
   * @param {{ method?: string, body?: unknown, token?: string }} [options]
   */
  const request = async (path, options = {}) => {
    const { method = 'GET', body, token } = options;
    const response = await fetch(`${base}${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await response.text();
    return {
      status: response.status,
      body: text ? JSON.parse(text) : null,
    };
  };

  const login = async (email = 'admin@gym.test', password = 'admin123') => {
    const { body } = await request('/api/auth/login', { method: 'POST', body: { email, password } });
    return body.token;
  };

  return {
    request,
    login,
    store,
    services,
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      rmSync(dir, { recursive: true, force: true });
    },
  };
};
