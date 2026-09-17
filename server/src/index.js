import { createServer } from 'node:http';
import { config } from './config.js';
import { createApp } from './app.js';
import { createStore } from './db/store.js';
import { seedData } from './db/seed.js';
import { createServices } from './services/index.js';

const store = createStore({ file: config.dataFile, seed: seedData });
const services = createServices(store, { jwtSecret: config.jwtSecret, jwtTtl: config.jwtTtl });
const server = createServer(createApp({ services, corsOrigins: config.corsOrigins }));

if (config.isProduction && config.jwtSecret === 'dev-only-secret-change-me') {
  console.warn('[api] JWT_SECRET is still the development default — set a real secret.');
}

server.listen(config.port, () => {
  console.log(`[api] gym API listening on http://localhost:${config.port}`);
  console.log(`[api] datastore: ${config.dataFile}`);
});

const shutdown = (signal) => () => {
  console.log(`\n[api] ${signal} received, closing server`);
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown('SIGINT'));
process.on('SIGTERM', shutdown('SIGTERM'));
