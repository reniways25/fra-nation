import { Router, Request, Response } from 'express';
import { pool } from '../db';

const router = Router();
const TITLES_CACHE_TTL_MS = 5 * 60 * 1000;

type TitleRow = Record<string, unknown>;

let titlesCache: { rows: TitleRow[]; expiresAt: number } | null = null;
let titlesQuery:
  | { generation: number; promise: Promise<TitleRow[]> }
  | null = null;
let cacheGeneration = 0;

export function clearTitlesCache(): void {
  cacheGeneration += 1;
  titlesCache = null;
  titlesQuery = null;
}

function getTitles(): Promise<TitleRow[]> {
  if (titlesCache && titlesCache.expiresAt > Date.now()) {
    return Promise.resolve(titlesCache.rows);
  }

  if (titlesQuery?.generation === cacheGeneration) {
    return titlesQuery.promise;
  }

  const generation = cacheGeneration;
  const promise = pool
    .query<TitleRow>(`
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
    `)
    .then(
      (result) => {
        if (generation === cacheGeneration) {
          titlesCache = {
            rows: result.rows,
            expiresAt: Date.now() + TITLES_CACHE_TTL_MS,
          };
          if (titlesQuery?.generation === generation) {
            titlesQuery = null;
          }
        }
        return result.rows;
      },
      (error: unknown) => {
        if (titlesQuery?.generation === generation) {
          titlesQuery = null;
        }
        throw error;
      },
    );

  titlesQuery = { generation, promise };
  return promise;
}

router.get('/', async (req: Request, res: Response) => {
  try {
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json(await getTitles());
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Error fetching titles:', message);
    res.status(500).json({ error: 'Internal server error', details: message });
  }
});

export default router;