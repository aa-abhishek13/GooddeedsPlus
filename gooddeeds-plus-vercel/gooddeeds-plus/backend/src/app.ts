import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { connectDB } from './config/db';
import { seedIfEmpty } from './utils/seed';

import authRoutes from './routes/auth';
import deedRoutes from './routes/deeds';
import adminRoutes from './routes/admin';
import leaderboardRoutes from './routes/leaderboard';
import groupRoutes from './routes/groups';
import rewardRoutes from './routes/rewards';
import sosRoutes from './routes/sos';
import notificationRoutes from './routes/notifications';

const app = express();

// Allow same-origin requests on Vercel plus configured CLIENT_ORIGIN / localhost in dev
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || origin === env.CLIENT_ORIGIN || origin.endsWith('.vercel.app') || origin.startsWith('http://localhost:')) {
        callback(null, true);
        return;
      }
      callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));

let seededOnce = false;
async function ensureReady() {
  await connectDB();
  if (!seededOnce) {
    await seedIfEmpty();
    seededOnce = true;
  }
}

app.get('/api/health', async (_req, res) => {
  try {
    await ensureReady();
    res.json({
      ok: true,
      service: 'GoodDeeds+ API',
      environment: process.env.VERCEL ? 'vercel-serverless' : 'local',
      aiMode: env.GEMINI_API_KEY ? 'gemini' : 'local-fallback',
      dbMode: env.MONGODB_URI ? 'mongodb-atlas' : 'mongo-memory-server',
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: (err as Error).message });
  }
});

// Lazy DB + seed initialization middleware for serverless cold starts
app.use('/api', async (_req, res, next) => {
  try {
    await ensureReady();
    next();
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/deeds', deedRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/sos', sosRoutes);
app.use('/api/notifications', notificationRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Server Error]', err.message);
  res.status(400).json({ error: err.message || 'Unexpected error' });
});

export default app;
