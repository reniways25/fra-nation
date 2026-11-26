import app from './app';
import { clearTitlesCache } from './routes/titles';
import cron from 'node-cron';
import { initializeDatabase, pool } from './db';
import { config } from './config/env';
import { syncTrendingTitles } from './services/tmdb';

async function startServer(): Promise<void> {
  if (!config.databaseUrl) {
    throw new Error(
      'DATABASE_URL is not configured. Copy .env.example to .env and set your PostgreSQL connection string.',
    );
  }

  await initializeDatabase();
  console.log('Database schema is ready.');

  app.listen(Number(config.port), '0.0.0.0', () => {
    console.log(`Server running on port ${config.port}`);
  });

  if (!process.env.TMDB_API_KEY) {
    console.warn('TMDB_API_KEY is not configured; automatic catalog sync was skipped.');
  } else {
    try {
      const count = await syncTrendingTitles();
      console.log(`Automatically synced ${count} trending titles from TMDB.`);
    } catch (error) {
      console.error('Automatic TMDB catalog sync failed:', error);
    } finally {
      clearTitlesCache();
    }
  }

  cron.schedule('0 */12 * * *', async () => {
    if (!process.env.TMDB_API_KEY) {
      return;
    }

    console.log('[Cron] Running scheduled TMDB catalog sync...');
    try {
      const count = await syncTrendingTitles();
      console.log(`[Cron] Synced ${count} trending titles from TMDB.`);
    } catch (error) {
      console.error('[Cron] TMDB catalog sync failed:', error);
    } finally {
      clearTitlesCache();
    }
  });
}

void startServer().catch(async (error: unknown) => {
  console.error(
    'Server startup failed:',
    error instanceof Error ? error.message : error,
  );
  await pool.end();
  process.exitCode = 1;
});