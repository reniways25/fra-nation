import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import titlesRouter from './routes/titles';
import adminRouter from './routes/admin';
import cron from 'node-cron';
import { fetchTrendingTitles } from './services/tmdb';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/titles', titlesRouter);
app.use('/api/admin', adminRouter);
app.get('/', (req: Request, res: Response) => {
  res.send('Fra Nation API is running');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
// Run TMDB sync automatically every 12 hours (00:00 & 12:00)
cron.schedule('0 */12 * * *', async () => {
  console.log('[Cron] Running scheduled TMDB catalog sync...');
  // Execute sync logic...
});