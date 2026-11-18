import axios from 'axios';
import { pool } from '../db';

const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

export interface TMDBTitleItem {
  name: string;
  type: 'MOVIE' | 'SHOW';
  synopsis: string;
  release_date: string | null;
  poster_url: string;
  genres: string[];
  metadata_source_id: string;
}

export async function fetchTrendingTitles(): Promise<TMDBTitleItem[]> {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new Error('TMDB_API_KEY is not configured');
  }

  try {
    const [movieRes, tvRes] = await Promise.all([
      axios.get('https://api.themoviedb.org/3/trending/movie/day', {
        params: { api_key: apiKey },
      }),
      axios.get('https://api.themoviedb.org/3/trending/tv/day', {
        params: { api_key: apiKey },
      }),
    ]);

    const movies: TMDBTitleItem[] = movieRes.data.results.map((item: any) => ({
      name: item.title || item.original_title,
      type: 'MOVIE',
      synopsis: item.overview || 'No synopsis available.',
      release_date: item.release_date || null,
      poster_url: item.poster_path
        ? `${TMDB_IMAGE_BASE_URL}${item.poster_path}`
        : 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23',
      genres: item.genre_ids ? item.genre_ids.map(String) : [],
      metadata_source_id: `tmdb_movie_${item.id}`,
    }));

    const tvShows: TMDBTitleItem[] = tvRes.data.results.map((item: any) => ({
      name: item.name || item.original_name,
      type: 'SHOW',
      synopsis: item.overview || 'No synopsis available.',
      release_date: item.first_air_date || null,
      poster_url: item.poster_path
        ? `${TMDB_IMAGE_BASE_URL}${item.poster_path}`
        : 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23',
      genres: item.genre_ids ? item.genre_ids.map(String) : [],
      metadata_source_id: `tmdb_tv_${item.id}`,
    }));

    return [...movies, ...tvShows];
  } catch (error) {
    console.error(
      'Error fetching data from TMDB:',
      error instanceof Error ? error.message : error,
    );
    throw new Error('Failed to fetch trending titles from TMDB service', { cause: error });
  }
}

export async function syncTrendingTitles(): Promise<number> {
  const titles = await fetchTrendingTitles();

  for (const title of titles) {
    await pool.query(
      `INSERT INTO titles (name, synopsis, type, release_date, poster_url, genres, metadata_source_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (metadata_source_id) DO UPDATE
       SET name = EXCLUDED.name,
           synopsis = EXCLUDED.synopsis,
           type = EXCLUDED.type,
           release_date = EXCLUDED.release_date,
           poster_url = EXCLUDED.poster_url,
           genres = EXCLUDED.genres`,
      [
        title.name,
        title.synopsis,
        title.type,
        title.release_date,
        title.poster_url,
        title.genres,
        title.metadata_source_id,
      ],
    );
  }

  return titles.length;
}

// Example snippet for fetching watch providers restricted to Nigeria (NG)
export async function fetchTitleProviders(tmdbId: number, mediaType: 'movie' | 'tv') {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new Error('TMDB_API_KEY is not configured');
  }

  const response = await axios.get(
    `https://api.themoviedb.org/3/${mediaType}/${tmdbId}/watch/providers`,
    { params: { api_key: apiKey } },
  );
  const data = response.data;

  // Extract specifically Nigerian (NG) availability
  const nigeriaData = data.results?.NG;

  if (!nigeriaData) {
    return [];
  }

  // Combine flatrate (subscription), buy, and rent providers operating in NG
  const providers = [
    ...(nigeriaData.flatrate || []),
    ...(nigeriaData.buy || []),
    ...(nigeriaData.rent || [])
  ];

  return providers.map((p: any) => ({
    id: p.provider_id,
    name: p.provider_name,
    official_url: nigeriaData.link || `https://www.themoviedb.org/${mediaType}/${tmdbId}/watch`,
    verified_ng: true
  }));
}