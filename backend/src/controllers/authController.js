import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';

function createToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.startsWith('replace-with-')) throw new AppError('JWT_SECRET is not configured. Set a secure secret in backend/.env.', 503);
  return jwt.sign({ id: userId }, secret, { algorithm: 'HS256', expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function register(req, res) {
  const { name, email, password } = req.body;
  if (!name?.trim() || !email?.trim() || !password) throw new AppError('Name, email, and password are required', 400);
  if (password.length < 8) throw new AppError('Password must be at least 8 characters', 400);
  const user = await User.create({ name: name.trim(), email: email.trim().toLowerCase(), password });
  return successResponse(res, { token: createToken(user.id), user: publicUser(user) }, 'Account created', 201);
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
