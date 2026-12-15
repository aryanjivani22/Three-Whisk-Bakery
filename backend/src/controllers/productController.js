import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';
import { uploadImage } from '../utils/cloudinaryUpload.js';

function ensureDatabase() {
  if (mongoose.connection.readyState !== 1) throw new AppError('Database is not connected', 503);
}

export async function listProducts(req, res) {
  ensureDatabase();
  const filter = { isActive: true };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.featured === 'true') filter.isFeatured = true;
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 24, 1), 100);
  const products = await Product.find(filter).sort({ isFeatured: -1, createdAt: -1 }).limit(limit).lean();
  return successResponse(res, { products, count: products.length }, 'Products loaded');
}

export async function getProduct(req, res) {
  ensureDatabase();
  const product = await Product.findOne({ _id: req.params.id, isActive: true }).lean();
  if (!product) throw new AppError('Product not found', 404);
  return successResponse(res, { product }, 'Product loaded');
}

export async function createProduct(req, res) {
  ensureDatabase();
  const product = await Product.create(req.body);
  return successResponse(res, { product }, 'Product created', 201);
}

export async function uploadProductImage(req, res) {
  if (!req.file) throw new AppError('Choose an image to upload', 400);
  const image = await uploadImage(req.file.buffer);
  return successResponse(res, { image }, 'Image uploaded', 201);
}

export async function updateProduct(req, res) {
  ensureDatabase();
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) throw new AppError('Product not found', 404);
  return successResponse(res, { product }, 'Product updated');
}

export async function deleteProduct(req, res) {
  ensureDatabase();
  const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!product) throw new AppError('Product not found', 404);
  return successResponse(res, { product }, 'Product archived');
}
