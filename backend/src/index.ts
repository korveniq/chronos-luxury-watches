import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { pool } from './db';
import { redis } from './redis';
import { rateLimit } from './middleware/rateLimit';
import { HttpError } from './middleware/wrap';
import authRoutes from './routes/auth';
import watchRoutes from './routes/watches';
import orderRoutes from './routes/orders';
import statsRoutes from './routes/stats';
import { seed } from './seed';

const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true }));
app.use(express.json({ limit: '1mb' }));
app.use(rateLimit);

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    await redis.ping();
    res.json({ status: 'ok' });
  } catch (e) {
    res.status(503).json({ status: 'error' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/watches', watchRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/stats', statsRoutes);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  // Make sure the schema exists even when Postgres was not initialised by docker-entrypoint
  const schemaPath = [path.join(__dirname, 'schema.sql'), path.join(__dirname, '../src/schema.sql')].find((p) => fs.existsSync(p));
  if (schemaPath) await pool.query(fs.readFileSync(schemaPath, 'utf8'));
  await seed(false);
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => console.log(`[api] listening on :${port}`));
}

start().catch((e) => {
  console.error('Failed to start', e);
  process.exit(1);
});
