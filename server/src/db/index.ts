import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// Load the repository-level environment file before config or Pool initialization.
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import { Pool, QueryConfigValues } from 'pg';
import { config } from '../config/env';

export const pool = new Pool({
  connectionString: config.databaseUrl,
  ssl: {
    rejectUnauthorized: false, // Required for Neon cloud SSL connections
  },
});

export const query = (text: string, params?: QueryConfigValues<unknown[]>) =>
  pool.query(text, params);

export async function initializeDatabase(): Promise<void> {
  const schemaPath = path.resolve(__dirname, '../../src/db/schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(schemaSql);
}