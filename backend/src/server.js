import 'dotenv/config';
import 'express-async-errors';

import app from './app.js';
import connectDatabase from './config/database.js';

const port = Number(process.env.PORT) || 5000;

try {
  await connectDatabase();
} catch (error) {
  console.error(`MongoDB connection failed: ${error.message}`);
  console.warn('The API will remain available for health checks; database-backed requests will fail until MongoDB is reachable.');
}

const server = app.listen(port, () => {
  console.info(`API listening on port ${port} (${process.env.NODE_ENV || 'development'})`);
});

const shutdown = (signal) => {
  console.info(`${signal} received; closing API server.`);
  server.close(() => process.exit(0));
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
