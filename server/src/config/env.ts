import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const configuredClientOrigins = process.env.CLIENT_ORIGIN
  ?.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigins: configuredClientOrigins?.length
    ? configuredClientOrigins
    : ['http://localhost:5173', 'https://fra-nation-two.vercel.app'],
  databaseUrl: process.env.DATABASE_URL,
};