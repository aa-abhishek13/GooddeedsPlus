import app from './app';
import { env } from './config/env';
import { connectDB } from './config/db';
import { seedIfEmpty } from './utils/seed';

async function start() {
  await connectDB();
  await seedIfEmpty();
  app.listen(env.PORT, () => {
    console.log(`[GoodDeeds+] Backend running at http://localhost:${env.PORT}`);
    console.log(`[GoodDeeds+] AI Screening mode: ${env.GEMINI_API_KEY ? 'Gemini Live API' : 'Local Fallback (set GEMINI_API_KEY for live vision)'}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
