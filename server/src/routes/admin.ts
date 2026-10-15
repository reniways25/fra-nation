import { Router } from 'express';
import { pool } from '../db';
import { fetchTrendingTitles } from '../services/tmdb';

const router = Router();

// POST /api/admin/ingest - Trigger automated TMDB synchronization
router.post('/ingest', async (req, res) => {
  try {
    const titles = await fetchTrendingTitles();
    let insertedCount = 0;

    for (const item of titles) {
      // 1. Upsert title record into PostgreSQL
      const titleRes = await pool.query(
        `
        INSERT INTO titles (name, type, synopsis, release_date, genres, metadata_source_id)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (metadata_source_id) DO UPDATE SET
          synopsis = EXCLUDED.synopsis,
          release_date = EXCLUDED.release_date
        RETURNING id;
        `,
        [item.name, item.type, item.synopsis, item.release_date, item.genres, item.metadata_source_id]
      );

      const titleId = titleRes.rows[0]?.id;

      // 2. Link streaming providers if available
      if (titleId && item.providers.length > 0) {
        for (const prov of item.providers) {
          // Get or insert provider ID
          const provRes = await pool.query(
            `
            INSERT INTO streaming_providers (name, official_url)
            VALUES ($1, $2)
            ON CONFLICT (name) DO UPDATE SET official_url = EXCLUDED.official_url
            RETURNING id;
            `,
            [prov.name, prov.official_url]
          );

          const providerId = provRes.rows[0]?.id;

          if (providerId) {
            await pool.query(
              `
              INSERT INTO title_provider_availabilities (title_id, provider_id, country_code, viewing_type, status, source_url)
              VALUES ($1, $2, 'NG', 'SUBSCRIPTION', 'VERIFIED', $3)
              ON CONFLICT DO NOTHING;
              `,
              [titleId, providerId, prov.source_url]
            );
          }
        }
      }

      insertedCount++;
    }

    res.json({
      message: 'Ingestion pipeline execution completed',
      processed: insertedCount,
    });
  } catch (err) {
    console.error('Error during ingestion:', err);
    res.status(500).json({ error: 'Ingestion pipeline failed' });
  }
});

export default router;