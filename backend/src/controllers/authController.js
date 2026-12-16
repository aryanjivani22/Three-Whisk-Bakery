import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';
import { validateCustomerRegistration } from '../utils/customerAuth.js';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.startsWith('replace-with-')) throw new AppError('JWT_SECRET is not configured. Set a secure secret in backend/.env.', 503);
  return secret;
}

function createToken(userId, secret = getJwtSecret()) {
  return jwt.sign({ id: userId }, secret, { algorithm: 'HS256', expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function register(req, res) {
  const { name, email, password } = validateCustomerRegistration(req.body);
  const secret = getJwtSecret();
  let user;
  try {
    user = await User.create({ name, email, password });
  } catch (error) {
    if (error.code === 11000) throw new AppError('An account with this email already exists', 409);
    throw error;
  }
  return successResponse(res, { token: createToken(user.id, secret), user: publicUser(user) }, 'Account created', 201);
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Email and password are required', 400);
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !user.isActive || !(await user.comparePassword(password))) throw new AppError('Invalid email or password', 401);
  return successResponse(res, { token: createToken(user.id), user: publicUser(user) }, 'Signed in');
}

export async function currentUser(req, res) {
  return successResponse(res, { user: publicUser(req.user) }, 'Current user');
}
