import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import authRoutes from './routes/authRoutes.js';
import problemRoutes from './routes/problemRoutes.js';
import testRoutes from './routes/testRoutes.js';
import companyRoutes from './routes/companyRoutes.js';
import experienceRoutes from './routes/experienceRoutes.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'prepcampus-api', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/experiences', experienceRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[API Error]', err);
  const statusCode = err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500;
  res.status(statusCode).json({
    message: err.message || 'Internal server error',
  });
});

export default app;
