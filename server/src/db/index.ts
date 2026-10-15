import dotenv from 'dotenv';
import path from 'path';

// Load environment variables immediately before config or Pool initialization
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import { Pool } from 'pg';
import { config } from '../config/env';

export const pool = new Pool({
  connectionString: config.databaseUrl,
  ssl: {
    rejectUnauthorized: false, // Required for Neon cloud SSL connections
  },
});

export const query = (text: string, params?: any[]) => pool.query(text, params);