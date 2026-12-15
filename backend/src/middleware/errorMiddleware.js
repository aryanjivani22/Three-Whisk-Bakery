import { errorResponse } from '../utils/apiResponse.js';
import { AppError } from '../utils/AppError.js';

export function notFound(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(error, _req, res, _next) {
  const statusCode = error.statusCode || 500;
  const message = statusCode >= 500 && !error.isOperational ? 'An unexpected server error occurred' : error.message;
  if (process.env.NODE_ENV !== 'test') console.error(error);
  return errorResponse(res, message, statusCode, process.env.NODE_ENV === 'development' ? error.details : undefined);
}
