import 'dotenv/config';
import mongoose from 'mongoose';
import Staff from '../models/Staff.js';

const { MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

try {
  if (!MONGODB_URI || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Set MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD in backend/.env before provisioning an administrator.');
  }
  if (ADMIN_PASSWORD.length < 12 || ADMIN_PASSWORD.startsWith('replace-with-')) {
    throw new Error('ADMIN_PASSWORD must be at least 12 characters and must not be a placeholder.');
  }
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const existing = await Staff.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (existing) throw new Error('An account with ADMIN_EMAIL already exists. Provisioning does not modify existing users.');
  const staff = await Staff.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' });
  console.info(`Administrator provisioned: ${staff.email}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
