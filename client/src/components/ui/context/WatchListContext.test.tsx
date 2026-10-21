import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { WatchlistProvider, useWatchlist, Title } from './WatchListContext';

const mockTitle: Title = {
  id: '101',
  title: 'Test Movie',
  type: 'movie',
  release_date: '2024-01-01',
  synopsis: 'A test synopsis',
  providers: []
};

describe('WatchlistContext', () => {
  it('adds and removes titles from watchlist correctly', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <WatchlistProvider>{children}</WatchlistProvider>
    );

    const { result } = renderHook(() => useWatchlist(), { wrapper });

    expect(result.current.isInWatchlist('101')).toBe(false);

    act(() => {
      result.current.addToWatchlist(mockTitle);
    });

    expect(result.current.isInWatchlist('101')).toBe(true);
    expect(result.current.watchlist.length).toBe(1);

    act(() => {
      result.current.removeFromWatchlist('101');
    });

    expect(result.current.isInWatchlist('101')).toBe(false);
    expect(result.current.watchlist.length).toBe(0);
  });
});