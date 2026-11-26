# Fra Nation — Where to Stream Movies & TV in Nigeria

Find movies and TV shows and see which streaming providers list them in Nigeria. Try the [live app](https://fra-nation.vercel.app/).

> **15–20 second mobile demo:** Add a short GIF or screenshot here showing a title search, provider/type filters, and title details.

## Stack and architecture

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS; deployed on Vercel.
- **API:** Node.js, Express, TypeScript, and `node-postgres`; deployed on Render.
- **Database:** PostgreSQL on Neon.
- **Catalog metadata:** TMDB trending titles, synchronized at startup when `TMDB_API_KEY` is configured and every 12 hours.

```mermaid
flowchart LR
  Visitor[Mobile or desktop browser]
  Frontend[React + Vite + TypeScript<br/>Vercel]
  API[Express + TypeScript API<br/>Render]
  Cache[5-minute in-memory title cache]
  Database[(Neon PostgreSQL)]

  Visitor --> Frontend
  Frontend -->|/api requests| API
  API --> Cache
  Cache -->|cache miss or expiry| Database
  API -->|GET /health: SELECT 1| Database
```

### Design choices

- The catalog endpoint uses one grouped PostgreSQL query with `jsonb_agg` across titles, provider availabilities, and providers. This keeps provider data in the existing response shape without per-title (N+1) queries.
- The API keeps title results in a five-minute process-local cache and sends `Cache-Control: public, max-age=60, stale-while-revalidate=300`. Each Render instance has its own memory cache; the admin ingestion route and scheduled sync clear it.
- The frontend hydrates titles synchronously from `localStorage`, then revalidates in the background. This favors fast repeat visits on mobile while retaining a loading, retry, and cold-start state for first visits.
- `server/src/db/schema.sql` is the schema applied at server startup. It is idempotent SQL rather than a versioned migration system. `server/prisma/schema.prisma` also exists, but is not used by the current server startup or package scripts.

## Database

The runtime schema defines:

| Table | Columns |
| --- | --- |
| `titles` | `id`, `name`, `type` (`media_type`: `MOVIE` or `SHOW`), `synopsis`, `release_date`, `poster_url`, `genres`, `metadata_source_id`, `created_at` |
| `streaming_providers` | `id`, `name`, `official_url`, `created_at` |
| `title_provider_availabilities` | `id`, `title_id`, `provider_id`, `country_code`, `viewing_type`, `status`, `source_url`, `created_at` |

Foreign keys from `title_provider_availabilities` to titles and providers cascade on delete. The schema also creates indexes for both availability foreign keys and descending `titles.created_at` order.

## API

| Method | Path | Behavior |
| --- | --- | --- |
| `GET` | `/api/titles` | Returns an array of titles with `id`, `title`, `synopsis`, `type`, `release_date`, `poster_url`, `genres`, and `providers`. Each provider includes `id`, `name`, `official_url`, `source_url`, and `viewing_type`. |
| `POST` | `/api/admin/ingest` | Fetches and upserts trending movie and TV metadata from TMDB. It returns an imported count. No authentication middleware is currently applied to this route. |
| `GET` | `/health` | Runs `SELECT 1`; returns `{ "status": "ok" }` on success and HTTP 503 if PostgreSQL is unavailable. |
| `GET` | `/` | Returns a short API-running message. |

## Local development

Prerequisites: Node.js 20 or newer, npm, and a PostgreSQL database URL. `TMDB_API_KEY` is optional; without it, automatic catalog sync is skipped.

```sh
git clone https://github.com/reniways25/fra-nation.git
cd fra-nation
npm ci
cp .env.example .env
cp client/.env.example client/.env
```

On Windows PowerShell, use `Copy-Item .env.example .env` and `Copy-Item client\.env.example client\.env`.

Set `DATABASE_URL` in the root `.env` to a PostgreSQL connection string. For local Vite development, `VITE_API_URL` may stay empty: the Vite config proxies `/api` and `/health` to `http://localhost:5000`. The Vercel deployment rewrites `/api/*` to the Render API.

Start both workspaces from the repository root:

```sh
npm run dev
```

The client runs on `http://localhost:5173`; the API listens on port `5000` by default. The server applies `server/src/db/schema.sql` during startup.

## Tests and checks

```sh
npm test
npm run typecheck
npm run build
```

Vitest runs the frontend component/hook tests and Express route tests. The backend tests use Supertest and mock PostgreSQL queries; they do not require a live database. GitHub Actions runs type-checking and tests on pushes and pull requests targeting `main`.

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Server / Prisma schema | PostgreSQL connection string. |
| `TMDB_API_KEY` | Server | Optional key for TMDB trending sync. |
| `PORT` | Server | HTTP port; defaults to `5000`. |
| `NODE_ENV` | Server | Runtime environment; defaults to `development`. |
| `CLIENT_ORIGIN` | Server | Comma-separated allowed browser origins; defaults include local Vite and the existing Vercel preview origin. |
| `VITE_API_URL` | Client | Optional API base URL. Leave empty to use the local Vite proxy or deployed Vercel rewrites. |

Use the provided `.env.example` files as templates; do not commit real credentials.
