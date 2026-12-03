import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { connectDB } from './config/db.js';
import { ensureSeeded, ensureSeededAdmin } from './seed/seedData.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  app.locals.dbState = { status: 'connecting', mode: null, error: null };

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] PrepCampus API listening on port ${PORT}`);
  });

  try {
    const conn = await connectDB(process.env.MONGO_URI);

    if (process.env.AUTO_SEED_ON_EMPTY !== 'false') {
      await ensureSeeded();
    }
    await ensureSeededAdmin();

    app.locals.dbState = { status: 'connected', mode: conn.mode, error: null };
    console.log(`[Server] Database ready (${conn.mode})`);
  } catch (err) {
    app.locals.dbState = { status: 'error', mode: null, error: err.message };
    console.error('[Server] Database initialization failed:', err.message);
  }
}

startServer();
