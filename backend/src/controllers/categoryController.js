import mongoose from 'mongoose';
import Category from '../models/Category.js';
import { AppError } from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';
import { validateCategoryListQuery, validateCategoryPayload } from '../utils/categoryValidation.js';

function ensureDatabase() {
  if (mongoose.connection.readyState !== 1) throw new AppError('Database is not connected', 503);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function handleDuplicateCategory(error) {
  if (error?.code === 11000) throw new AppError('A category with that name or slug already exists', 409);
  throw error;
}

export async function listCategories(req, res) {
  ensureDatabase();
  const { page, limit, search } = validateCategoryListQuery(req.query);
  const filter = search
    ? { $or: ['name', 'slug', 'description'].map((field) => ({ [field]: new RegExp(escapeRegex(search), 'i') })) }
    : {};
  const skip = (page - 1) * limit;
  const [categories, total] = await Promise.all([
    Category.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    Category.countDocuments(filter),
  ]);
  const pages = Math.max(1, Math.ceil(total / limit));
  return successResponse(res, {
    categories,
    pagination: { page, limit, total, pages },
  }, 'Categories loaded');
}

export async function getCategory(req, res) {
  ensureDatabase();
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Category not found', 404);
  const category = await Category.findById(req.params.id).lean();
  if (!category) throw new AppError('Category not found', 404);
  return successResponse(res, { category }, 'Category loaded');
}

export async function createCategory(req, res) {
  ensureDatabase();
  const payload = validateCategoryPayload(req.body);
  try {
    const category = await Category.create(payload);
    return successResponse(res, { category }, 'Category created', 201);
  } catch (error) {
    return handleDuplicateCategory(error);
  }
}

export async function updateCategory(req, res) {
  ensureDatabase();
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Category not found', 404);
  const payload = validateCategoryPayload(req.body);
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!category) throw new AppError('Category not found', 404);
    return successResponse(res, { category }, 'Category updated');
  } catch (error) {
    return handleDuplicateCategory(error);
  }
}

export async function deleteCategory(req, res) {
  ensureDatabase();
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Category not found', 404);
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new AppError('Category not found', 404);
  return successResponse(res, { category: { id: category.id } }, 'Category deleted');
}
