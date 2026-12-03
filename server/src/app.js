import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/authRoutes.js';
import problemRoutes from './routes/problemRoutes.js';
import companyRoutes from './routes/companyRoutes.js';
import experienceRoutes from './routes/experienceRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : ['http://localhost:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.locals.dbState = { status: 'ready', mode: 'unknown', error: null };

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'prepcampus-api',
    db: app.locals.dbState,
    adminConfigured: Boolean(
      process.env.SEED_ADMIN_EMAIL?.trim() && process.env.SEED_ADMIN_PASSWORD?.trim()
    ),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next();
  if (app.locals.dbState.status === 'error') {
    return res.status(503).json({
      message: `Database unavailable: ${app.locals.dbState.error}`,
    });
  }
  return next();
});

app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/experiences', experienceRoutes);

// API 404 handler
app.use('/api', (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Serve React production build when available in production
const clientDistPath = path.resolve(__dirname, '../../client/dist');
const shouldServeClient =
  process.env.NODE_ENV === 'production' || process.env.SERVE_CLIENT === 'true';

if (shouldServeClient && fs.existsSync(path.join(clientDistPath, 'index.html'))) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
} else {
  app.use((req, res) => {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
  });
}

// Global error handler
app.use((err, req, res, next) => {
  console.error('[API Error]', err);
  const statusCode = err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500;
  res.status(statusCode).json({
    message: err.message || 'Internal server error',
  });
});

export default app;
