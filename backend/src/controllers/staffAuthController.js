import jwt from 'jsonwebtoken';
import Staff from '../models/Staff.js';
import { AppError } from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';
import { validateStaffLogin } from '../utils/staffAuth.js';

const SESSION_COOKIE = 'staff_session';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.startsWith('replace-with-')) {
    throw new AppError('JWT_SECRET is not configured. Set a secure secret in backend/.env.', 503);
  }
  return secret;
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_DURATION_MS,
  };
}

function clearSessionCookie(res) {
  const { maxAge, ...options } = cookieOptions();
  res.clearCookie(SESSION_COOKIE, options);
}

function getSessionToken(req) {
  const cookie = req.headers.cookie?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  return cookie ? cookie.slice(SESSION_COOKIE.length + 1) : null;
}

function publicStaff(staff) {
  return { id: staff.id, name: staff.name, email: staff.email, role: staff.role };
}

export async function staffLogin(req, res) {
  const { email, password } = validateStaffLogin(req.body);
  const staff = await Staff.findOne({ email }).select('+password');
  if (!staff || !staff.isActive || !(await staff.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = jwt.sign(
    { id: staff.id, sessionVersion: staff.sessionVersion },
    getJwtSecret(),
    { algorithm: 'HS256', expiresIn: '8h' },
  );
  res.cookie(SESSION_COOKIE, token, cookieOptions());
  return successResponse(res, { user: publicStaff(staff) }, 'Signed in');
}

export async function currentStaff(req, res) {
  const token = getSessionToken(req);
  if (!token) throw new AppError('Authentication required', 401);

  try {
    const payload = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    const staff = await Staff.findById(payload.id);
    if (!staff || !staff.isActive || staff.sessionVersion !== payload.sessionVersion) {
      throw new AppError('Session is no longer valid', 401);
    }
    return successResponse(res, { user: publicStaff(staff) }, 'Current staff member');
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      throw new AppError('Invalid or expired authentication session', 401);
    }
    throw error;
  }
}

export async function staffLogout(req, res) {
  const token = getSessionToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
      await Staff.updateOne(
        { _id: payload.id, sessionVersion: payload.sessionVersion },
        { $inc: { sessionVersion: 1 } },
      );
    } catch (error) {
      if (error.name !== 'JsonWebTokenError' && error.name !== 'TokenExpiredError') throw error;
    }
  }
  clearSessionCookie(res);
  return successResponse(res, {}, 'Signed out');
}
