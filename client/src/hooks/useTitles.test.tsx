import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useTitles } from './useTitles';
import { Title } from '@/components/ui/context/WatchListContext';

const cachedTitle: Title = {
  id: 'cached-title',
  title: 'Cached Title',
  synopsis: 'Cached synopsis',
  type: 'movie',
  release_date: '2024-01-01',
  poster_url: null,
  genres: [],
  providers: [],
};

const freshTitle: Title = {
  ...cachedTitle,
  id: 'fresh-title',
  title: 'Fresh Title',
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useTitles', () => {
  it('hydrates from storage immediately and shares a background request', async () => {
    window.localStorage.setItem(
      'fra_nation_titles_v1',
      JSON.stringify([cachedTitle]),
    );
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [freshTitle],
    });
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => {
      const first = useTitles();
      const second = useTitles();
      return { first, second };
    });

    expect(result.current.first.titles).toEqual([cachedTitle]);
    expect(result.current.first.isLoading).toBe(false);
    expect(result.current.second.titles).toEqual([cachedTitle]);

    await waitFor(() => {
      expect(result.current.first.titles).toEqual([freshTitle]);
      expect(result.current.second.titles).toEqual([freshTitle]);
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
