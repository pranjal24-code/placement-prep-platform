import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { connectDB } from './config/db.js';
import { ensureSeeded } from './seed/seedData.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB(process.env.MONGO_URI);

    if (process.env.AUTO_SEED_ON_EMPTY !== 'false') {
      await ensureSeeded();
    }

    app.listen(PORT, () => {
      console.log(`[Server] PrepCampus API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err);
    process.exit(1);
  }
}

startServer();
