import express from 'express';
import cors from 'cors';
import path from 'path';
import { generateRouter } from './routes/generate';
import { presetsRouter } from './routes/presets';

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ──────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Routes ──────────────────────────────────────────────────
app.use('/api/generate', generateRouter);
app.use('/api/presets', presetsRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Start ───────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 AIO DevOps API running on http://localhost:${PORT}`);
});

export default app;
