import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { initDb } from './db/init.js';
import { seedDb } from './db/seed.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Ensure database schema and seed data are ready
    await initDb();
    await seedDb();

    const server = app.listen(PORT, () => {
      console.log(`🌿 Pepper Farm Backend Server is running on http://localhost:${PORT}`);
      console.log(`📦 REST API Base URL: http://localhost:${PORT}/api/v1`);
    });

    const shutdown = () => {
      console.log('\nGracefully shutting down Pepper Farm server...');
      server.close(() => {
        console.log('Server closed. Goodbye!');
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Fatal error starting server:', error);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason) => {
  console.error('⚠️ Unhandled Promise Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('⚠️ Uncaught Exception:', err?.message || err);
});

startServer();

