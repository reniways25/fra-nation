import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CatalogGrid } from './App';
import { WatchlistProvider } from '@/components/ui/context/WatchListContext';

const recoveredTitle = {
  id: 'recovered-title',
  title: 'Recovered title',
  synopsis: 'Available again.',
  type: 'movie',
  release_date: null,
  poster_url: null,
  genres: [],
  providers: [],
};

describe('CatalogGrid fetch recovery', () => {
  it('renders a retry card after a cold-cache failure', async () => {
    window.localStorage.removeItem('fra_nation_titles_v1');
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('Server unavailable'))
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [recoveredTitle],
      });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <WatchlistProvider>
        <CatalogGrid />
      </WatchlistProvider>,
    );

    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByText('Server unavailable')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(
      await screen.findByRole('heading', { name: 'Recovered title' }),
    ).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
