import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pool from './config/db.js';
import inquiryRoutes from './routes/inquiryRoutes.js';
import { subscribeToInquiries } from './realtime/inquiryEvents.js';

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || 'https://lumen-solution.vercel.app' }));
app.use(express.json({ limit: '20kb' }));
app.get('/api/inquiries/events', subscribeToInquiries);
app.use('/api/inquiries', inquiryRoutes);

app.get('/api/health', (_req, res) => res.json({ ok: true }));

async function start() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(320) NOT NULL,
      message TEXT NOT NULL CHECK (char_length(message) <= 5000),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  app.listen(port, () => console.log(`API listening on port ${port}`));
}

start().catch((error) => {
  console.error('Could not start API:', error.message);
  process.exitCode = 1;
});
