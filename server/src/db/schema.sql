DO $$ BEGIN
  CREATE TYPE media_type AS ENUM ('MOVIE', 'SHOW');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS streaming_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  official_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS titles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  type media_type NOT NULL,
  synopsis TEXT,
  release_date DATE,
  poster_url TEXT,
  genres TEXT[],
  metadata_source_id VARCHAR(255) UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE titles ADD COLUMN IF NOT EXISTS poster_url TEXT;

CREATE TABLE IF NOT EXISTS title_provider_availabilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_id UUID REFERENCES titles(id) ON DELETE CASCADE,
  provider_id UUID REFERENCES streaming_providers(id) ON DELETE CASCADE,
  country_code VARCHAR(5) DEFAULT 'NG',
  viewing_type VARCHAR(50) DEFAULT 'SUBSCRIPTION',
  status VARCHAR(50) DEFAULT 'VERIFIED',
  source_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_title_provider_availabilities_title_id
  ON title_provider_availabilities (title_id);

CREATE INDEX IF NOT EXISTS idx_title_provider_availabilities_provider_id
  ON title_provider_availabilities (provider_id);

CREATE INDEX IF NOT EXISTS idx_titles_created_at
  ON titles (created_at DESC);
