import { createServer } from 'vite';

const server = await createServer({
  configFile: false,
  root: process.cwd(),
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true },
});

try {
  await server.ssrLoadModule('/scripts/check-logic.ts');
} finally {
  await server.close();
}
