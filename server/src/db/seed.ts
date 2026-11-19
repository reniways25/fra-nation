import { pool } from './index';
import fs from 'fs';
import path from 'path';

async function seed() {
  console.log('Setting up database schema and seed data for Fra Nation...');

  try {
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    await pool.query(schemaSql);

    await pool.query(
      `DELETE FROM titles
       WHERE metadata_source_id = ANY($1)`,
      [[
        'seed-black-book-2023',
        'seed-gangs-of-lagos-2023',
        'seed-king-of-boys-2021',
        'seed-flawsome-2022',
        'seed-anikulapo-2022',
        'seed-breathe-of-life-2023',
      ]],
    );

    // Insert Streaming Providers
    await pool.query(`
      INSERT INTO streaming_providers (name, official_url)
      VALUES 
        ('Netflix Nigeria', 'https://www.netflix.com/ng/'),
        ('Amazon Prime Video', 'https://www.primevideo.com/'),
        ('Showmax', 'https://www.showmax.com/')
      ON CONFLICT (name) DO UPDATE SET official_url = EXCLUDED.official_url
    `);

    console.log('Database schema and streaming providers seeded successfully!');
  } catch (err) {
    console.error('Error seeding database:', err);
  } finally {
    await pool.end();
  }
}

seed();