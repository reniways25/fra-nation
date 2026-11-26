import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useTitles } from './useTitles';

const retriedTitle = {
  id: 'retried-title',
  title: 'Recovered title',
  synopsis: null,
  type: 'movie',
  release_date: null,
  poster_url: null,
  genres: null,
  providers: [],
};

describe('useTitles cold-cache failure', () => {
  it('exposes an error and retries after a network failure', async () => {
    window.localStorage.removeItem('fra_nation_titles_v1');
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [retriedTitle],
      });
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useTitles());

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBe('Network unavailable');
    });
    expect(result.current.hasData).toBe(false);

    act(() => {
      result.current.retry();
    });
    await waitFor(() => {
      expect(result.current.titles).toEqual([retriedTitle]);
      expect(result.current.error).toBeNull();
    });
  });
});
