/**
 * Minimal application server for local development and static previews.
 *
 * Payment endpoints were intentionally removed. The current product uses
 * WhatsApp for enquiries and must not expose an unauthenticated order API.
 * A future checkout requires server-authoritative prices, durable storage,
 * authenticated administration, verified webhooks, rate limits and tests.
 */

import express from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

// No API is currently part of the product. Fail closed instead of returning
// the SPA shell for unknown API paths or accidentally exposing legacy routes.
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API no disponible.' });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Ivana Racca app server listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start application server:', error);
  process.exitCode = 1;
});
