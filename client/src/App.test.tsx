import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CatalogGrid } from './App';
import { WatchlistProvider } from '@/components/ui/context/WatchListContext';

const catalogTitles = [
  {
    id: 'movie-netflix',
    title: 'Lagos Action',
    synopsis: 'An action story in Lagos.',
    type: 'movie',
    release_date: '2024-01-01',
    poster_url: 'https://example.test/lagos-poster.jpg',
    genres: ['Action'],
    providers: [
      {
        id: 'netflix',
        name: 'Netflix Nigeria',
        official_url: null,
        source_url: null,
        viewing_type: 'SUBSCRIPTION',
      },
    ],
  },
  {
    id: 'movie-prime',
    title: 'Comedy Night',
    synopsis: 'A comedy in Abuja.',
    type: 'movie',
    release_date: '2023-01-01',
    poster_url: null,
    genres: ['Comedy'],
    providers: [
      {
        id: 'prime',
        name: 'Amazon Prime Video',
        official_url: null,
        source_url: null,
        viewing_type: 'SUBSCRIPTION',
      },
    ],
  },
  {
    id: 'show-netflix',
    title: 'Lagoon Series',
    synopsis: 'A Nigerian TV show.',
    type: 'tv',
    release_date: '2022-01-01',
    poster_url: null,
    genres: ['Drama'],
    providers: [
      {
        id: 'netflix',
        name: 'Netflix Nigeria',
        official_url: null,
        source_url: null,
        viewing_type: 'SUBSCRIPTION',
      },
    ],
  },
];

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.localStorage.clear();
});

describe('CatalogGrid', () => {
  it('shows initial skeletons and filters results by search, type, and provider', async () => {
    vi.useFakeTimers();
    let resolveFetch!: (response: {
      ok: boolean;
      status: number;
      json: () => Promise<unknown>;
    }) => void;
    const fetchMock = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const { container } = render(
      <WatchlistProvider>
        <CatalogGrid />
      </WatchlistProvider>,
    );

    expect(container.querySelector('.animate-pulse')).toBeTruthy();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2500);
    });
    expect(screen.getByRole('status').textContent).toContain(
      'Waking up the catalog server',
    );
    vi.useRealTimers();

    await act(async () => {
      resolveFetch({
        ok: true,
        status: 200,
        json: async () => catalogTitles,
      });
    });

    expect(await screen.findByRole('heading', { name: 'Lagos Action' })).toBeTruthy();
    expect(screen.getByText('Showing 3 of 3 titles')).toBeTruthy();
    const poster = screen.getByRole('img', { name: 'Lagos Action' });
    expect(poster.getAttribute('loading')).toBe('lazy');
    expect(poster.getAttribute('decoding')).toBe('async');
    fireEvent.error(poster);
    expect(screen.getByRole('img', { name: 'Lagos Action poster unavailable' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Movies' }));
    expect(screen.getByRole('heading', { name: 'Lagos Action' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Comedy Night' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Lagoon Series' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'All Types' }));
    fireEvent.click(screen.getByRole('button', { name: 'Amazon Prime Video' }));
    expect(screen.getByRole('heading', { name: 'Comedy Night' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Lagos Action' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Reset Filters' }));
    fireEvent.change(
      screen.getByPlaceholderText('Search by movie name, synopsis, genre...'),
      { target: { value: 'Lagoon' } },
    );
    expect(screen.getByRole('heading', { name: 'Lagoon Series' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Comedy Night' })).toBeNull();

    fireEvent.change(
      screen.getByPlaceholderText('Search by movie name, synopsis, genre...'),
      { target: { value: 'No matching title' } },
    );
    await waitFor(() => {
      expect(
        screen.getByText(/We haven't indexed "No matching title"/),
      ).toBeTruthy();
      expect(screen.getByText('Showing 0 of 3 titles')).toBeTruthy();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reset Filters' }));
    expect(screen.getByText('Showing 3 of 3 titles')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'TV Shows' }));
    fireEvent.click(screen.getByRole('button', { name: 'Amazon Prime Video' }));
    expect(
      screen.getByText('No titles are currently indexed for Amazon Prime Video in Nigeria.'),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Reset Filters' }));
    expect(screen.getByText('Showing 3 of 3 titles')).toBeTruthy();
  });
});
