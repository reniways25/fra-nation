import axios from 'axios';

const TMDB_API_KEY = process.env.TMDB_API_KEY || 'your_tmdb_api_key_here';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

export interface TMDBTitleItem {
  name: string;
  type: string;
  synopsis: string;
  release_date: string;
  poster_url: string;
  genres: string[];
  metadata_source_id: string;
}

export async function fetchTrendingTitles(): Promise<TMDBTitleItem[]> {
  try {
    // Fetching trending movies and TV shows from TMDB
    const [movieRes, tvRes] = await Promise.all([
      axios.get(`https://api.themoviedb.org/3/trending/movie/day?api_key=${TMDB_API_KEY}`),
      axios.get(`https://api.themoviedb.org/3/trending/tv/day?api_key=${TMDB_API_KEY}`)
    ]);

    const movies = movieRes.data.results.map((item: any) => ({
      name: item.title || item.original_title,
      type: 'movie', // Lowercase to match database ENUM
      synopsis: item.overview || 'No synopsis available.',
      release_date: item.release_date || null,
      poster_url: item.poster_path
        ? `${TMDB_IMAGE_BASE_URL}${item.poster_path}`
        : 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23',
      genres: item.genre_ids ? item.genre_ids.map(String) : [],
      metadata_source_id: `tmdb_movie_${item.id}`
    }));

    const tvShows = tvRes.data.results.map((item: any) => ({
      name: item.name || item.original_name,
      type: 'tv', // Lowercase/short form to match database ENUM (or adjust if your enum is 'tv_show')
      synopsis: item.overview || 'No synopsis available.',
      release_date: item.first_air_date || null,
      poster_url: item.poster_path
        ? `${TMDB_IMAGE_BASE_URL}${item.poster_path}`
        : 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23',
      genres: item.genre_ids ? item.genre_ids.map(String) : [],
      metadata_source_id: `tmdb_tv_${item.id}`
    }));

    return [...movies, ...tvShows];
  } catch (error: any) {
    console.error('Error fetching data from TMDB:', error?.message || error);
    throw new Error('Failed to fetch trending titles from TMDB service');
  }
}

// Example snippet for fetching watch providers restricted to Nigeria (NG)
export async function fetchTitleProviders(tmdbId: number, mediaType: 'movie' | 'tv') {
  const url = `https://api.themoviedb.org/3/${mediaType}/${tmdbId}/watch/providers?api_key=${process.env.TMDB_API_KEY}`;
  
  const response = await fetch(url);
  const data = await response.json();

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

  return providers.map((p) => ({
    id: p.provider_id,
    name: p.provider_name,
    official_url: nigeriaData.link || `https://www.themoviedb.org/${mediaType}/${tmdbId}/watch`,
    verified_ng: true
  }));
}