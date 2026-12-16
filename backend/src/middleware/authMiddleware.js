import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Staff from '../models/Staff.js';
import { AppError } from '../utils/AppError.js';

const STAFF_SESSION_COOKIE = 'staff_session';

async function authenticateStaffSession(req) {
  const sessionCookie = req.headers.cookie?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${STAFF_SESSION_COOKIE}=`));
  if (!sessionCookie) return null;
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.startsWith('replace-with-')) {
    throw new AppError('JWT_SECRET is not configured', 503);
  }

  try {
    const payload = jwt.verify(sessionCookie.slice(STAFF_SESSION_COOKIE.length + 1), process.env.JWT_SECRET, { algorithms: ['HS256'] });
    const staff = await Staff.findById(payload.id);
    if (!staff || !staff.isActive || staff.sessionVersion !== payload.sessionVersion) {
      throw new AppError('Session is no longer valid', 401);
    }
    return staff;
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      throw new AppError('Invalid or expired authentication session', 401);
    }
    throw error;
  }
}

export async function protect(req, _res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw new AppError('Authentication required', 401);
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.startsWith('replace-with-')) throw new AppError('JWT_SECRET is not configured', 503);
  try {
    const { id } = jwt.verify(header.slice(7), process.env.JWT_SECRET, { algorithms: ['HS256'] });
    const user = await User.findById(id).select('-password');
    if (!user || !user.isActive) throw new AppError('Account is unavailable', 401);
    req.user = user;
    return next();
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError('Invalid or expired authentication token', 401);
  }
}

export async function protectStaff(req, _res, next) {
  const staff = await authenticateStaffSession(req);
  if (!staff) throw new AppError('Authentication required', 401);
  req.user = staff;
  return next();
}

export async function protectManagerOrAdmin(req, res, next) {
  const staff = await authenticateStaffSession(req);
  if (staff) {
    if (!['admin', 'manager'].includes(staff.role)) {
      throw new AppError('You do not have permission to access this resource', 403);
    }
    req.user = staff;
    return next();
  }

  await protect(req, res, () => {});
  if (!['admin', 'manager'].includes(req.user.role)) {
    throw new AppError('You do not have permission to access this resource', 403);
  }
  return next();
}

export async function protectAdmin(req, res, next) {
  const staff = await authenticateStaffSession(req);
  if (staff) {
    if (staff.role !== 'admin') throw new AppError('You do not have permission to access this resource', 403);
    req.user = staff;
    return next();
  }

  await protect(req, res, () => {});
  if (req.user.role !== 'admin') throw new AppError('You do not have permission to access this resource', 403);
  return next();
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) throw new AppError('You do not have permission to access this resource', 403);
    return next();
  };
}
