import { AppError } from './AppError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SETTINGS_FIELDS = new Set(['contactEmail', 'phone', 'address']);

export function validateStoreSettings(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Store settings must be an object', 400);
  }
  const unexpected = Object.keys(body).find((key) => !SETTINGS_FIELDS.has(key));
  if (unexpected) throw new AppError(`Unsupported setting: ${unexpected}`, 400);

  const contactEmail = typeof body.contactEmail === 'string' ? body.contactEmail.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const address = typeof body.address === 'string' ? body.address.trim() : '';

  if (contactEmail.length > 254 || !EMAIL_PATTERN.test(contactEmail)) {
    throw new AppError('Enter a valid store contact email', 400);
  }
  if (!phone || phone.length > 30 || !/^[+()\d.\-\s]+$/.test(phone)) {
    throw new AppError('Enter a valid store phone number', 400);
  }
  if (!address || address.length > 200) {
    throw new AppError('Store address is required and must be 200 characters or fewer', 400);
  }

  return { contactEmail, phone, address };
}
