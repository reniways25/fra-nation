import { useCallback, useEffect, useState } from 'react';
import { Title } from '@/components/ui/context/WatchListContext';
import { apiUrl } from '@/lib/api';

const TITLES_STORAGE_KEY = 'fra_nation_titles_v1';

let cachedTitles: Title[] | null | undefined;
let titlesRequest: Promise<Title[]> | null = null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNullableString(value: unknown): value is string | null {
  return typeof value === 'string' || value === null;
}

function isTitle(value: unknown): value is Title {
  if (!isRecord(value) || !Array.isArray(value.providers)) {
    return false;
  }

  const validProviders = value.providers.every((provider: unknown) =>
    isRecord(provider) &&
    typeof provider.id === 'string' &&
    typeof provider.name === 'string' &&
    isNullableString(provider.official_url) &&
    isNullableString(provider.source_url) &&
    isNullableString(provider.viewing_type),
  );
  const validGenres =
    value.genres === undefined ||
    value.genres === null ||
    (Array.isArray(value.genres) &&
      value.genres.every((genre: unknown) => typeof genre === 'string'));

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    isNullableString(value.synopsis) &&
    typeof value.type === 'string' &&
    isNullableString(value.release_date) &&
    (value.poster_url === undefined || isNullableString(value.poster_url)) &&
    validGenres &&
    validProviders
  );
}

function isTitleArray(value: unknown): value is Title[] {
  return Array.isArray(value) && value.every((title: unknown) => isTitle(title));
}

function getCachedTitles(): Title[] | null {
  if (cachedTitles !== undefined) {
    return cachedTitles;
  }

  if (typeof window === 'undefined') {
    cachedTitles = null;
    return cachedTitles;
  }

  try {
    const stored = window.localStorage.getItem(TITLES_STORAGE_KEY);
    if (stored === null) {
      cachedTitles = null;
      return cachedTitles;
    }

    const parsed: unknown = JSON.parse(stored);
    if (!isTitleArray(parsed)) {
      console.error('Stored title cache has an invalid format.');
      window.localStorage.removeItem(TITLES_STORAGE_KEY);
      cachedTitles = null;
      return cachedTitles;
    }

    cachedTitles = parsed;
    return cachedTitles;
  } catch (error: unknown) {
    console.error(
      'Unable to read the stored title cache:',
      error instanceof Error ? error.message : error,
    );
    cachedTitles = null;
    return cachedTitles;
  }
}

function storeTitles(titles: Title[]): void {
  cachedTitles = titles;

  try {
    window.localStorage.setItem(TITLES_STORAGE_KEY, JSON.stringify(titles));
  } catch (error: unknown) {
    console.error(
      'Unable to persist the title cache:',
      error instanceof Error ? error.message : error,
    );
  }
}

function fetchTitles(): Promise<Title[]> {
  if (titlesRequest) {
    return titlesRequest;
  }

  titlesRequest = (async () => {
    const response = await fetch(apiUrl('/api/titles'));
    if (!response.ok) {
      throw new Error(`Title request failed (HTTP ${response.status}).`);
    }

    const data: unknown = await response.json();
    if (!isTitleArray(data)) {
      throw new Error('The title response has an invalid format.');
    }
    return data;
  })().finally(() => {
    titlesRequest = null;
  });

  return titlesRequest;
}

export function useTitles() {
  const [titles, setTitles] = useState<Title[] | null>(() => getCachedTitles());
  const [isLoading, setIsLoading] = useState(() => getCachedTitles() === null);
  const [isWaking, setIsWaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    const hasCachedTitles = getCachedTitles() !== null;
    setIsLoading(!hasCachedTitles);
    setError(null);

    const wakeTimer = hasCachedTitles
      ? undefined
      : window.setTimeout(() => {
          if (active) {
            setIsWaking(true);
          }
        }, 2500);

    fetchTitles()
      .then((freshTitles) => {
        storeTitles(freshTitles);
        if (active) {
          setTitles(freshTitles);
        }
      })
      .catch((fetchError: unknown) => {
        if (active) {
          setError(
            fetchError instanceof Error
              ? fetchError.message
              : 'Unable to load titles.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
          setIsWaking(false);
        }
      });

    return () => {
      active = false;
      if (wakeTimer !== undefined) {
        window.clearTimeout(wakeTimer);
      }
    };
  }, [retryCount]);

  const retry = useCallback(() => {
    setError(null);
    setIsLoading(getCachedTitles() === null);
    setIsWaking(false);
    setRetryCount((count) => count + 1);
  }, []);

  return {
    titles: titles ?? [],
    hasData: titles !== null,
    isLoading,
    isWaking,
    error,
    retry,
  };
}
