import { Router, Request, Response } from 'express';
import { pool } from '../db';
import { fetchTrendingTitles } from '../services/tmdb';

const router = Router();

router.post('/ingest', async (req: Request, res: Response) => {
  try {
    // This fetches both movies and TV shows from TMDB
    const titles = await fetchTrendingTitles();
    
    let importedCount = 0;

    for (const title of titles) {
      // Insert or update each title
      const titleResult = await pool.query(
        `INSERT INTO titles (name, synopsis, type, release_date, poster_url, metadata_source_id)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (metadata_source_id) DO UPDATE 
         SET name = EXCLUDED.name, 
             synopsis = EXCLUDED.synopsis, 
             type = EXCLUDED.type,
             release_date = EXCLUDED.release_date,
             poster_url = COALESCE(EXCLUDED.poster_url, titles.poster_url)
         RETURNING id;`,
        [title.name, title.synopsis, title.type, title.release_date, title.poster_url, title.metadata_source_id]
      );
      
      importedCount++;
    }

    res.json({ success: true, message: `Successfully ingested ${importedCount} titles from TMDB (movies & TV shows).` });
  } catch (err: any) {
    console.error('Ingestion pipeline failed:', err?.message);
    res.status(500).json({ error: 'Ingestion pipeline failed', details: err?.message });
  }
});

export default router;