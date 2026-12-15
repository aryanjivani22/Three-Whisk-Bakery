import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';

export async function protect(req, _res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw new AppError('Authentication required', 401);
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.startsWith('replace-with-')) throw new AppError('JWT_SECRET is not configured', 503);
  try {
    const { id } = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    const user = await User.findById(id).select('-password');
    if (!user || !user.isActive) throw new AppError('Account is unavailable', 401);
    req.user = user;
    return next();
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError('Invalid or expired authentication token', 401);
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) throw new AppError('You do not have permission to access this resource', 403);
    return next();
  };
}
