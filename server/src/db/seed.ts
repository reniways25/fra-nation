import { pool } from './index';
import fs from 'fs';
import path from 'path';

async function seed() {
  console.log('Setting up database schema and seed data for Fra Nation...');

  try {
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    await pool.query(schemaSql);

    // Insert Streaming Providers
    const providerRes = await pool.query(`
      INSERT INTO streaming_providers (name, official_url)
      VALUES 
        ('Netflix Nigeria', 'https://www.netflix.com/ng/'),
        ('Amazon Prime Video', 'https://www.primevideo.com/'),
        ('Showmax', 'https://www.showmax.com/')
      ON CONFLICT (name) DO UPDATE SET official_url = EXCLUDED.official_url
      RETURNING id, name;
    `);

    const providersMap = new Map(providerRes.rows.map((p: any) => [p.name, p.id]));
    const netflixId = providersMap.get('Netflix Nigeria');
    const primeId = providersMap.get('Amazon Prime Video');
    const showmaxId = providersMap.get('Showmax');

    // Insert Sample Catalog Titles
    const titlesData = [
      {
        name: 'The Black Book',
        type: 'MOVIE',
        synopsis: 'A grieving father takes justice into his own hands when his son is framed for a kidnapping.',
        release_date: '2023-09-22',
        genres: ['Action', 'Thriller', 'Drama'],
        metadata_id: 'seed-black-book-2023',
        provider_id: netflixId,
        stream_url: 'https://www.netflix.com/ng/title/81699042'
      },
      {
        name: 'Gangs of Lagos',
        type: 'MOVIE',
        synopsis: 'A group of friends must navigate destiny, family, and betrayal in the bustling streets of Isale Eko, Lagos.',
        release_date: '2023-04-07',
        genres: ['Crime', 'Action', 'Drama'],
        metadata_id: 'seed-gangs-of-lagos-2023',
        provider_id: primeId,
        stream_url: 'https://www.primevideo.com/detail/0S33I327M13I758063'
      },
      {
        name: 'King of Boys: The Return of the King',
        type: 'SHOW',
        synopsis: 'Eniola Salami returns from exile with renewed political ambitions, triggering a battle for control.',
        release_date: '2021-08-27',
        genres: ['Crime', 'Drama', 'Political Thriller'],
        metadata_id: 'seed-king-of-boys-2021',
        provider_id: netflixId,
        stream_url: 'https://www.netflix.com/ng/title/81283626'
      },
      {
        name: 'Flawsome',
        type: 'SHOW',
        synopsis: 'Four friends in Lagos navigate romance, career hurdles, and personal growth while leaning on their deep bond.',
        release_date: '2022-11-10',
        genres: ['Drama', 'Romance'],
        metadata_id: 'seed-flawsome-2022',
        provider_id: showmaxId,
        stream_url: 'https://www.showmax.com/'
      },
      {
        name: 'Aníkúlápó',
        type: 'MOVIE',
        synopsis: 'After an affair with a queen leads to his death, a traveler meets a mythical bird with the power to grant him a second chance.',
        release_date: '2022-09-30',
        genres: ['Fantasy', 'Drama', 'History'],
        metadata_id: 'seed-anikulapo-2022',
        provider_id: netflixId,
        stream_url: 'https://www.netflix.com/ng/title/81577313'
      },
      {
        name: 'Breathe of Life',
        type: 'MOVIE',
        synopsis: 'An inspired story about a man who loses everything and finds renewed purpose through an unlikely friendship.',
        release_date: '2023-12-15',
        genres: ['Drama', 'Faith'],
        metadata_id: 'seed-breathe-of-life-2023',
        provider_id: primeId,
        stream_url: 'https://www.primevideo.com/'
      }
    ];

    for (const item of titlesData) {
      const titleRes = await pool.query(
        `
        INSERT INTO titles (name, type, synopsis, release_date, genres, metadata_source_id)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (metadata_source_id) DO NOTHING
        RETURNING id;
        `,
        [item.name, item.type, item.synopsis, item.release_date, item.genres, item.metadata_id]
      );

      const titleId = titleRes.rows[0]?.id;

      if (titleId && item.provider_id) {
        await pool.query(
          `
          INSERT INTO title_provider_availabilities (title_id, provider_id, country_code, viewing_type, status, source_url)
          VALUES ($1, $2, 'NG', 'SUBSCRIPTION', 'VERIFIED', $3)
          ON CONFLICT DO NOTHING;
          `,
          [titleId, item.provider_id, item.stream_url]
        );
      }
    }

    console.log('Database seeded with multiple catalog titles successfully!');
  } catch (err) {
    console.error('Error seeding database:', err);
  } finally {
    await pool.end();
  }
}

seed();