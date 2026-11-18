import { Router, Request, Response } from 'express';
import { syncTrendingTitles } from '../services/tmdb';

const router = Router();

router.post('/ingest', async (req: Request, res: Response) => {
  try {
    const importedCount = await syncTrendingTitles();

    res.json({ success: true, message: `Successfully ingested ${importedCount} titles from TMDB (movies & TV shows).` });
  } catch (err: any) {
    console.error('Ingestion pipeline failed:', err?.message);
    res.status(500).json({ error: 'Ingestion pipeline failed', details: err?.message });
  }
});

export default router;