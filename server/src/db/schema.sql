-- Drop tables in reverse order of dependencies
DROP TABLE IF EXISTS title_provider_availabilities CASCADE;
DROP TABLE IF EXISTS titles CASCADE;
DROP TABLE IF EXISTS streaming_providers CASCADE;

-- Safely handle enum type creation
DROP TYPE IF EXISTS media_type CASCADE;
CREATE TYPE media_type AS ENUM ('MOVIE', 'SHOW');

-- Create streaming_providers table
CREATE TABLE streaming_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  official_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create titles table
CREATE TABLE titles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  type media_type NOT NULL,
  synopsis TEXT,
  release_date DATE,
  genres TEXT[],
  metadata_source_id VARCHAR(255) UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create title_provider_availabilities table
CREATE TABLE title_provider_availabilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_id UUID REFERENCES titles(id) ON DELETE CASCADE,
  provider_id UUID REFERENCES streaming_providers(id) ON DELETE CASCADE,
  country_code VARCHAR(5) DEFAULT 'NG',
  viewing_type VARCHAR(50) DEFAULT 'SUBSCRIPTION',
  status VARCHAR(50) DEFAULT 'VERIFIED',
  source_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);