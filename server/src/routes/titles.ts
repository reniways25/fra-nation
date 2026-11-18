import { Router, Request, Response } from 'express';
import { pool } from '../db';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT 
        t.id,
        t.name AS title,
        t.synopsis,
        CASE WHEN t.type = 'SHOW' THEN 'tv' ELSE 'movie' END AS type,
        t.release_date,
        t.poster_url,
        t.genres,
        COALESCE(
          jsonb_agg(
            DISTINCT jsonb_build_object(
              'id', p.id, 
              'name', p.name, 
              'official_url', p.official_url,
              'source_url', tpa.source_url,
              'viewing_type', tpa.viewing_type
            )
          ) FILTER (WHERE p.id IS NOT NULL), 
          '[]'
        ) AS providers
      FROM titles t
      LEFT JOIN title_provider_availabilities tpa ON t.id = tpa.title_id
      LEFT JOIN streaming_providers p ON tpa.provider_id = p.id
      GROUP BY t.id
      ORDER BY t.created_at DESC;
    `);
    res.json(result.rows);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Error fetching titles:', message);
    res.status(500).json({ error: 'Internal server error', details: message });
  }
});

export default router;