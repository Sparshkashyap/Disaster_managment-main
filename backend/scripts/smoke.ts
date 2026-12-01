import http from 'node:http';
import { createApp } from '../src/app.js';

const app = createApp();
const server = http.createServer(app);
server.listen(0, async () => {
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Smoke server did not expose a port');
  const response = await fetch(`http://127.0.0.1:${address.port}/health`);
  const body = await response.json() as { success?: boolean };
  await new Promise<void>((resolve) => server.close(() => resolve()));
  if (!response.ok || !body.success) throw new Error('Health smoke check failed');
  console.log('Smoke check passed: /health');
});
