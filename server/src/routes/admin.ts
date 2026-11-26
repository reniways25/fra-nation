import { Router, Request, Response } from 'express';
import { clearTitlesCache } from './titles';
import { syncTrendingTitles } from '../services/tmdb';

const router = Router();

router.post('/ingest', async (req: Request, res: Response) => {
  try {
    const importedCount = await syncTrendingTitles();

    res.json({ success: true, message: `Successfully ingested ${importedCount} titles from TMDB (movies & TV shows).` });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Ingestion pipeline failed:', message);
    res.status(500).json({ error: 'Ingestion pipeline failed', details: message });
  } finally {
    clearTitlesCache();
  }
});

export default router;