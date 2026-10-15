import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import titlesRouter from './routes/titles';
import adminRouter from './routes/admin';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/titles', titlesRouter);
app.use('/api/admin', adminRouter);
app.get('/', (req, res) => {
  res.send('Fra Nation API is running');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});