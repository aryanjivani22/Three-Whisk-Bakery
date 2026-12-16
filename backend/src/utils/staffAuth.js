import bcrypt from 'bcryptjs';
import { AppError } from './AppError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateStaffLogin(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Email and password are required', 400);
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) throw new AppError('Email and password are required', 400);
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) throw new AppError('Enter a valid work email', 400);
  if (password.length < 12 || password.length > 128) throw new AppError('Password must be between 12 and 128 characters', 400);

  return { email, password };
}

export function hashStaffPassword(password) {
  return bcrypt.hash(password, 12);
}

export function compareStaffPassword(password, hash) {
  return bcrypt.compare(password, hash);
}
