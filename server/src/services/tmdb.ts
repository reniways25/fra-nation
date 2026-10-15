const TMDB_API_KEY = process.env.TMDB_API_KEY || '';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

export interface IngestedTitle {
  name: string;
  type: 'MOVIE' | 'SHOW';
  synopsis: string;
  release_date: string;
  genres: string[];
  metadata_source_id: string;
  providers: Array<{
    name: string;
    official_url: string;
    source_url: string;
  }>;
}

// Map TMDB Provider IDs to local provider names
const PROVIDER_MAP: Record<number, string> = {
  8: 'Netflix Nigeria',
  119: 'Amazon Prime Video',
  337: 'Disney+',
  448: 'Showmax',
};

export async function fetchTrendingTitles(): Promise<IngestedTitle[]> {
  if (!TMDB_API_KEY) {
    console.warn('TMDB_API_KEY is not set. Skipping live TMDB fetch.');
    return [];
  }

  try {
    // 1. Fetch trending movies from TMDB
    const res = await fetch(
      `${TMDB_BASE_URL}/trending/movie/week?api_key=${encodeURIComponent(TMDB_API_KEY)}`
    );
    if (!res.ok) {
      throw new Error(`TMDB trending request failed: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    const results = data.results || [];
    const titlesToIngest: IngestedTitle[] = [];

    for (const item of results.slice(0, 10)) { // Limit batch size
      const tmdbId = item.id;

      // 2. Fetch watch providers for Nigeria ('NG')
      const providerRes = await fetch(
        `${TMDB_BASE_URL}/movie/${tmdbId}/watch/providers?api_key=${encodeURIComponent(TMDB_API_KEY)}`
      );
      if (!providerRes.ok) {
        throw new Error(`TMDB provider request failed: ${providerRes.status} ${providerRes.statusText}`);
      }
      const providerData = await providerRes.json();

      const ngProviders = providerData.results?.NG?.flatrate || [];
      const mappedProviders = ngProviders
        .filter((p: any) => PROVIDER_MAP[p.provider_id])
        .map((p: any) => ({
          name: PROVIDER_MAP[p.provider_id],
          official_url: `https://www.google.com/search?q=${encodeURIComponent(
            PROVIDER_MAP[p.provider_id]
          )}`,
          source_url: providerData.results?.NG?.link || '',
        }));

      titlesToIngest.push({
        name: item.title || item.original_title,
        type: 'MOVIE',
        synopsis: item.overview || '',
        release_date: item.release_date || new Date().toISOString().split('T')[0],
        genres: ['Action', 'Drama'], // Simplified genre fallback
        metadata_source_id: `tmdb-movie-${tmdbId}`,
        providers: mappedProviders,
      });
    }

    return titlesToIngest;
  } catch (error) {
    console.error('Error fetching data from TMDB:', error);
    return [];
  }
}