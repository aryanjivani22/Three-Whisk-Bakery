import { AppError } from './AppError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCustomerRegistration(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Name, email, and password are required', 400);
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!name || !email || !password) throw new AppError('Name, email, and password are required', 400);
  if (name.length > 100) throw new AppError('Name must be 100 characters or fewer', 400);
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) throw new AppError('Enter a valid email address', 400);
  if (password.length < 8 || password.length > 128) {
    throw new AppError('Password must be between 8 and 128 characters', 400);
  }

  return { name, email, password };
}
