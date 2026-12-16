import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';
import { deleteImages, uploadImages } from '../utils/cloudinaryUpload.js';
import { validateImageFiles } from '../utils/imageValidation.js';
import { MAX_PRODUCT_IMAGES, validateProductListQuery, validateProductPayload } from '../utils/productValidation.js';

function ensureDatabase() {
  if (mongoose.connection.readyState !== 1) throw new AppError('Database is not connected', 503);
}

function getStoredImages(product) {
  if (product.images?.length) {
    return product.images.map(({ url, publicId }) => ({ url, publicId }));
  }
  if (product.image?.url && product.image?.publicId) {
    return [{ url: product.image.url, publicId: product.image.publicId }];
  }
  return [];
}

function publicProduct(product) {
  const record = typeof product.toObject === 'function' ? product.toObject() : product;
  const images = getStoredImages(record);
  return {
    ...record,
    images,
    image: record.image?.url ? record.image : (images[0] || { url: '', publicId: '' }),
    isActive: record.isActive ?? record.status !== 'inactive',
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function createProductFilter(query, options) {
  const filters = [];
  if (!options.admin) {
    filters.push({ $or: [{ status: 'active' }, { status: { $exists: false } }] });
    filters.push({ isActive: { $ne: false } });
  } else if (options.status === 'active') {
    filters.push({ $or: [{ status: 'active' }, { status: { $exists: false }, isActive: { $ne: false } }] });
  } else if (options.status === 'inactive') {
    filters.push({ $or: [{ status: 'inactive' }, { isActive: false }] });
  }

  if (options.category) filters.push({ category: options.category });
  if (!options.admin && query.featured === 'true') filters.push({ isFeatured: true });
  if (options.search) {
    const matcher = new RegExp(escapeRegex(options.search), 'i');
    filters.push({ $or: ['name', 'description', 'sku', 'brand'].map((field) => ({ [field]: matcher })) });
  }
  if (options.minPrice !== null || options.maxPrice !== null) {
    const price = {};
    if (options.minPrice !== null) price.$gte = options.minPrice;
    if (options.maxPrice !== null) price.$lte = options.maxPrice;
    filters.push({ price });
  }
  return filters.length ? { $and: filters } : {};
}

async function listProductsWithQuery(req, res, { admin }) {
  ensureDatabase();
  const options = validateProductListQuery(req.query, { admin });
  const filter = createProductFilter(req.query, { ...options, admin });
  const [records, total] = await Promise.all([
    Product.find(filter)
      .sort(admin ? { createdAt: -1, _id: -1 } : { isFeatured: -1, createdAt: -1 })
      .skip((options.page - 1) * options.limit)
      .limit(options.limit)
      .lean(),
    Product.countDocuments(filter),
  ]);
  const products = records.map(publicProduct);
  return successResponse(res, {
    products,
    count: products.length,
    pagination: { page: options.page, limit: options.limit, total, pages: Math.max(1, Math.ceil(total / options.limit)) },
  }, 'Products loaded');
}

export async function listProducts(req, res) {
  return listProductsWithQuery(req, res, { admin: false });
}

export async function listAdminProducts(req, res) {
  return listProductsWithQuery(req, res, { admin: true });
}

export async function getProduct(req, res) {
  ensureDatabase();
  const product = await Product.findOne({
    _id: req.params.id,
    $or: [{ status: 'active' }, { status: { $exists: false } }],
    isActive: { $ne: false },
  }).lean();
  if (!product) throw new AppError('Product not found', 404);
  return successResponse(res, { product: publicProduct(product) }, 'Product loaded');
}

export async function getAdminProduct(req, res) {
  ensureDatabase();
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Product not found', 404);
  const product = await Product.findById(req.params.id).lean();
  if (!product) throw new AppError('Product not found', 404);
  return successResponse(res, { product: publicProduct(product) }, 'Product loaded');
}

export async function uploadProductImages(req, res) {
  const files = req.files?.images || req.files?.image || [];
  if (!files.length) throw new AppError('Choose at least one image to upload', 400);
  validateImageFiles(files);
  const images = await uploadImages(files.map(({ buffer }) => buffer));
  return successResponse(res, { images, image: images[0] }, 'Product images uploaded', 201);
}

function setPrimaryImage(payload, images) {
  payload.images = images;
  payload.image = images[0] || { url: '', publicId: '' };
  payload.isActive = payload.status === 'active';
}

async function cleanupUploadedImages(images) {
  if (!images.length) return;
  try {
    await deleteImages(images);
  } catch {
    throw new AppError('Product save failed and uploaded-image cleanup could not be completed', 502);
  }
}

function throwWriteError(error) {
  if (error?.code === 11000) throw new AppError('A product with that slug or SKU already exists', 409);
  throw error;
}

export async function createProduct(req, res) {
  ensureDatabase();
  const payload = validateProductPayload(req.body);
  const files = req.files || [];
  if ((payload.images?.length || 0) + files.length > MAX_PRODUCT_IMAGES) {
    throw new AppError(`A product can have up to ${MAX_PRODUCT_IMAGES} images`, 400);
  }
  validateImageFiles(files);
  const uploadedImages = await uploadImages(files.map(({ buffer }) => buffer));
  const images = [...(payload.images || []), ...uploadedImages];
  setPrimaryImage(payload, images);

  try {
    const product = await Product.create(payload);
    return successResponse(res, { product: publicProduct(product) }, 'Product created', 201);
  } catch (error) {
    await cleanupUploadedImages(uploadedImages);
    return throwWriteError(error);
  }
}

export async function updateProduct(req, res) {
  ensureDatabase();
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Product not found', 404);
  const currentProduct = await Product.findById(req.params.id);
  if (!currentProduct) throw new AppError('Product not found', 404);

  const payload = validateProductPayload(req.body);
  const currentImages = getStoredImages(currentProduct);
  const hasImages = Object.prototype.hasOwnProperty.call(payload, 'images');
  const requestedImages = hasImages ? payload.images : currentImages;
  const existingById = new Map(currentImages.map((image) => [image.publicId, image]));
  const keptImages = requestedImages.map((image) => {
    const existing = existingById.get(image.publicId);
    if (!existing) throw new AppError('Product images can only retain images already attached to this product', 400);
    return existing;
  });
  const files = req.files || [];
  if (keptImages.length + files.length > MAX_PRODUCT_IMAGES) {
    throw new AppError(`A product can have up to ${MAX_PRODUCT_IMAGES} images`, 400);
  }
  validateImageFiles(files);
  const uploadedImages = await uploadImages(files.map(({ buffer }) => buffer));
  const images = [...keptImages, ...uploadedImages];
  const retainedIds = new Set(images.map((image) => image.publicId));
  const removedImages = currentImages.filter((image) => !retainedIds.has(image.publicId));
  setPrimaryImage(payload, images);

  let product;
  try {
    const update = { ...payload };
    if (req.body.sku !== undefined && !payload.sku) update.$unset = { sku: 1 };
    product = await Product.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
  } catch (error) {
    await cleanupUploadedImages(uploadedImages);
    return throwWriteError(error);
  }
  if (!product) {
    await cleanupUploadedImages(uploadedImages);
    throw new AppError('Product not found', 404);
  }

  try {
    await deleteImages(removedImages);
  } catch {
    throw new AppError('Product was updated, but one or more removed images could not be deleted', 502);
  }
  return successResponse(res, { product: publicProduct(product) }, 'Product updated');
}

export async function deleteProduct(req, res) {
  ensureDatabase();
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Product not found', 404);
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);

  await Product.updateOne({ _id: product.id }, { status: 'inactive', isActive: false });
  try {
    await deleteImages(getStoredImages(product));
  } catch {
    throw new AppError('Product was archived, but its images could not be deleted. Retry deletion after checking Cloudinary.', 502);
  }
  await Product.findByIdAndDelete(product.id);
  return successResponse(res, { product: { id: product.id } }, 'Product deleted');
}
