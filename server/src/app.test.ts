// @vitest-environment node

import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryResult } from 'pg';
const { queryMock } = vi.hoisted(() => ({ queryMock: vi.fn() }));
vi.mock('./db', () => ({ pool: { query: queryMock } }));

import app from './app';
import { clearTitlesCache } from './routes/titles';

const titleRow: Record<string, unknown> = {
  id: 'title-1',
  title: 'Lagos Action',
  synopsis: 'An action story.',
  type: 'movie',
  release_date: '2024-01-01',
  poster_url: 'https://example.test/poster.jpg',
  genres: ['Action'],
  providers: [
    {
      id: 'provider-1',
      name: 'Netflix Nigeria',
      official_url: 'https://netflix.com/ng',
      source_url: null,
      viewing_type: 'SUBSCRIPTION',
    },
  ],
};

function queryResult(
  rows: Record<string, unknown>[],
): QueryResult<Record<string, unknown>> {
  return {
    command: 'SELECT',
    rowCount: rows.length,
    oid: 0,
    fields: [],
    rows,
  };
}

describe('API routes', () => {
  beforeEach(() => {
    clearTitlesCache();
    queryMock.mockReset();
  });

  afterEach(() => {
    clearTitlesCache();
    queryMock.mockReset();
    vi.restoreAllMocks();
  });

  it('returns the title response shape and serves repeat requests from cache', async () => {
    queryMock.mockResolvedValue(queryResult([titleRow]));

    const firstResponse = await request(app).get('/api/titles').expect(200);
    const secondResponse = await request(app).get('/api/titles').expect(200);

    expect(firstResponse.body).toEqual([titleRow]);
    expect(Object.keys(firstResponse.body[0]).sort()).toEqual(
      [
        'id',
        'title',
        'synopsis',
        'type',
        'release_date',
        'poster_url',
        'genres',
        'providers',
      ].sort(),
    );
    expect(firstResponse.headers['cache-control']).toBe(
      'public, max-age=60, stale-while-revalidate=300',
    );
    expect(secondResponse.body).toEqual(firstResponse.body);
    expect(queryMock).toHaveBeenCalledTimes(1);

    clearTitlesCache();
    await request(app).get('/api/titles').expect(200);
    expect(queryMock).toHaveBeenCalledTimes(2);
  });

  it('returns HTTP 500 when the titles query fails', async () => {
    queryMock.mockRejectedValue(new Error('Database unavailable'));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const response = await request(app).get('/api/titles').expect(500);

    expect(response.body).toEqual({
      error: 'Internal server error',
      details: 'Database unavailable',
    });
  });

  it('checks PostgreSQL through the health endpoint', async () => {
    queryMock.mockResolvedValue(queryResult([]));

    const response = await request(app).get('/health').expect(200);

    expect(response.body).toEqual({ status: 'ok' });
    expect(queryMock).toHaveBeenCalledWith('SELECT 1');
  });
});
