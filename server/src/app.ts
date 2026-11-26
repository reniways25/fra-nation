import express, { Request, Response } from 'express';
import cors from 'cors';
import titlesRouter from './routes/titles';
import adminRouter from './routes/admin';
import { pool } from './db';
import { config } from './config/env';

const app = express();

app.use(cors({ origin: config.clientOrigins }));
app.use(express.json());

app.use('/api/titles', titlesRouter);
app.use('/api/admin', adminRouter);
app.get('/health', async (req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({ status: 'ok' });
  } catch (error: unknown) {
    console.error(
      'Health check failed:',
      error instanceof Error ? error.message : error,
    );
    res.status(503).json({ status: 'error' });
  }
});
app.get('/', (req: Request, res: Response) => {
  res.send('Fra Nation API is running');
});

export default app;
