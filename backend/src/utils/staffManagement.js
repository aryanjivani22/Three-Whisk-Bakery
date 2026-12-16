import { AppError } from './AppError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CREATE_FIELDS = new Set(['name', 'email', 'password', 'role']);

export function validateStaffPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Staff details must be an object', 400);
  }
  const unexpected = Object.keys(body).find((key) => !CREATE_FIELDS.has(key));
  if (unexpected) throw new AppError(`Unsupported staff field: ${unexpected}`, 400);

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const role = body.role;

  if (!name || !email || !password) throw new AppError('Name, email, and password are required', 400);
  if (name.length > 100) throw new AppError('Name must be 100 characters or fewer', 400);
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) throw new AppError('Enter a valid staff email address', 400);
  if (password.length < 12 || password.length > 128) {
    throw new AppError('Staff password must be between 12 and 128 characters', 400);
  }
  if (!['manager', 'staff'].includes(role)) throw new AppError('Staff role must be manager or staff', 400);

  return { name, email, password, role };
}

export function validateStaffStatus(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)
    || Object.keys(body).length !== 1 || typeof body.isActive !== 'boolean') {
    throw new AppError('Provide only a boolean isActive value', 400);
  }
  return body.isActive;
}
