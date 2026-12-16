import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import staffAuthRoutes from './routes/staffAuthRoutes.js';
import staffRoutes from './routes/staffRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import productRoutes from './routes/productRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { successResponse } from './utils/apiResponse.js';
import { AppError } from './utils/AppError.js';

const app = express();
const configuredOrigins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((origin) => origin.trim());
const localOrigins = process.env.NODE_ENV === 'production'
  ? []
  : ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173', 'http://127.0.0.1:4173'];
const allowedOrigins = [...new Set([...configuredOrigins, ...localOrigins])];

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: allowedOrigins, credentials: true, optionsSuccessStatus: 204 }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  const database = mongoose.connection.readyState === 1
    ? 'connected'
    : process.env.MONGODB_URI ? 'disconnected' : 'not_configured';
  const status = database === 'connected' ? 'ok' : 'degraded';
  return successResponse(res, { status, database }, status === 'ok' ? 'API is healthy' : 'API is available; database is not connected');
});
app.use('/api/auth', authRoutes);
app.use('/api/staff-auth', staffAuthRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use(notFound);
app.use((error, req, res, next) => {
  if (error?.type === 'entity.parse.failed') error = new AppError('Request body contains invalid JSON', 400);
  if (error?.name === 'MulterError') {
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    error = new AppError(tooLarge ? 'Image must be 5 MB or smaller' : 'Invalid image upload', tooLarge ? 413 : 400);
  }
  if (error?.name === 'CastError') error = new AppError('Resource not found', 404);
  if (error?.code === 11000) error = new AppError('A record with that value already exists', 409);
  if (error?.name === 'ValidationError') error = new AppError(Object.values(error.errors).map(({ message }) => message).join(', '), 400);
  return errorHandler(error, req, res, next);
});

export default app;
