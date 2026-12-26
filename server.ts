import express, { type NextFunction, type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseUnavailableError } from './src/db/index.ts';
import { apiRouter } from './src/server/routes.ts';
import { startScheduler, stopScheduler } from './src/server/scheduler.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function buildCorsOriginValidator(isProd: boolean) {
  const configured = (process.env['ALLOWED_ORIGINS'] ?? '')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);
  const allowed = new Set(configured);
  if (!isProd) {
    allowed.add('http://localhost:3000');
    allowed.add('http://127.0.0.1:3000');
  }

  return (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    // Allow same-origin requests and server-to-server tools without an Origin header
    if (!origin) {
      callback(null, true);
      return;
    }
    const normalized = origin.replace(/\/$/, '');
    if (allowed.has(normalized)) {
      callback(null, true);
      return;
    }
    callback(null, false);
  };
}

async function startServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;

  // Respect reverse proxy headers (HTTPS detection, client IP for rate limiting)
  app.set('trust proxy', 1);

  // Security headers (keep CSP/COEP disabled in dev so Vite/iFrame preview loads cleanly)
  app.use(
    helmet({
      contentSecurityPolicy: isProd ? undefined : false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.use(
    cors({
      origin: buildCorsOriginValidator(isProd),
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    }),
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));

  // Baseline API rate limiting (auth endpoints apply stricter per-route limits)
  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 180,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please slow down briefly.' },
  });
  app.use('/api', apiLimiter);

  // Domain API routes
  app.use('/api', apiRouter);

  // Clean JSON error handler for malformed JSON or DB unavailability
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    if (err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    if (
      err &&
      typeof err === 'object' &&
      'type' in err &&
      (err as { type?: string }).type === 'entity.parse.failed'
    ) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    if (req.path.startsWith('/api')) {
      console.error('[NavPal server] Unhandled API error:', err);
      res.status(500).json({ error: 'Internal server error.' });
      return;
    }
    next(err);
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`NavPal server listening on http://0.0.0.0:${port}`);
    // Start persistent pg-boss scheduler in background when PostgreSQL is configured
    startScheduler().then((status) => {
      if (!status.enabled) {
        console.log(`[NavPal scheduler] Inactive: ${status.reason}`);
      }
    });
  });

  const shutdown = async (signal: string) => {
    console.log(`[NavPal server] Received ${signal}, shutting down gracefully...`);
    await stopScheduler();
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
