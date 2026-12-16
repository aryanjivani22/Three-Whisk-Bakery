import { AppError } from './AppError.js';
import { slugify } from './slugify.js';

const ALLOWED_FIELDS = new Set([
  'name',
  'slug',
  'description',
  'price',
  'discountPrice',
  'category',
  'images',
  'image',
  'stock',
  'sku',
  'brand',
  'status',
  'isFeatured',
]);
const MAX_PRODUCT_IMAGES = 5;

function parseImages(value) {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      throw new AppError('Product images contain invalid JSON', 400);
    }
  }
  return value;
}

function parseNumber(value, field, { required = false, fallback = null } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) throw new AppError(`${field} is required`, 400);
    return fallback;
  }
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number)) throw new AppError(`${field} must be a valid number`, 400);
  return number;
}

function validateImage(image, index) {
  if (!image || typeof image !== 'object' || Array.isArray(image)) {
    throw new AppError(`Product image ${index + 1} is invalid`, 400);
  }
  if (typeof image.url !== 'string' || typeof image.publicId !== 'string') {
    throw new AppError(`Product image ${index + 1} is invalid`, 400);
  }
  if (image.url.length > 2048 || image.publicId.length > 255 || !image.publicId.startsWith('three-whisk/products/')) {
    throw new AppError(`Product image ${index + 1} is invalid`, 400);
  }
  try {
    const url = new URL(image.url);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Unsupported protocol');
  } catch {
    throw new AppError(`Product image ${index + 1} must have a valid HTTP or HTTPS URL`, 400);
  }
  return { url: image.url, publicId: image.publicId };
}

export function validateProductPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Product data must be an object', 400);
  }
  const unexpected = Object.keys(body).find((key) => !ALLOWED_FIELDS.has(key));
  if (unexpected) throw new AppError(`Unsupported product field: ${unexpected}`, 400);

  if (typeof body.name !== 'string' || !body.name.trim()) throw new AppError('Product name is required', 400);
  const name = body.name.trim();
  if (name.length > 120) throw new AppError('Product name must be 120 characters or fewer', 400);

  if (typeof body.description !== 'string' || !body.description.trim()) {
    throw new AppError('Product description is required', 400);
  }
  const description = body.description.trim();
  if (description.length > 2000) throw new AppError('Product description must be 2,000 characters or fewer', 400);

  if (typeof body.category !== 'string' || !body.category.trim()) throw new AppError('Product category is required', 400);
  const category = body.category.trim();
  if (category.length > 60) throw new AppError('Product category must be 60 characters or fewer', 400);

  const price = parseNumber(body.price, 'Price', { required: true });
  if (price < 0) throw new AppError('Price cannot be negative', 400);
  const discountPrice = parseNumber(body.discountPrice, 'Discount price');
  if (discountPrice !== null && (discountPrice < 0 || discountPrice >= price)) {
    throw new AppError('Discount price must be less than the regular price', 400);
  }

  const stock = parseNumber(body.stock, 'Stock', { fallback: 0 });
  if (!Number.isInteger(stock) || stock < 0) throw new AppError('Stock must be a non-negative whole number', 400);

  if (body.slug !== undefined && (typeof body.slug !== 'string' || body.slug.length > 120)) {
    throw new AppError('Product slug must be 120 characters or fewer', 400);
  }
  const slug = slugify(body.slug?.trim() || name);
  if (!slug || slug.length > 120) throw new AppError('Enter a valid product slug', 400);

  const sku = body.sku === undefined ? '' : body.sku;
  if (typeof sku !== 'string' || sku.trim().length > 40 || (sku.trim() && !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(sku.trim()))) {
    throw new AppError('SKU must contain only letters, numbers, hyphens, or underscores', 400);
  }

  const brand = body.brand === undefined ? '' : body.brand;
  if (typeof brand !== 'string' || brand.trim().length > 100) {
    throw new AppError('Brand must be 100 characters or fewer', 400);
  }

  const status = body.status === undefined ? 'active' : body.status;
  if (!['active', 'inactive'].includes(status)) throw new AppError('Product status must be active or inactive', 400);

  let isFeatured = false;
  if (body.isFeatured !== undefined) {
    if (body.isFeatured === true || body.isFeatured === 'true') isFeatured = true;
    else if (body.isFeatured !== false && body.isFeatured !== 'false') {
      throw new AppError('Featured must be a boolean value', 400);
    }
  }

  const hasImages = body.images !== undefined || body.image !== undefined;
  const imageInput = body.images === undefined && body.image !== undefined ? [body.image] : body.images;
  const parsedImages = hasImages ? parseImages(imageInput) : undefined;
  if (hasImages && !Array.isArray(parsedImages)) throw new AppError('Product images must be an array', 400);
  if (parsedImages && parsedImages.length > MAX_PRODUCT_IMAGES) {
    throw new AppError(`A product can have up to ${MAX_PRODUCT_IMAGES} images`, 400);
  }
  const images = parsedImages
    ?.filter((image) => !(image && image.url === '' && image.publicId === ''))
    .map(validateImage) || [];

  return {
    name,
    slug,
    description,
    price,
    discountPrice,
    category,
    stock,
    ...(sku.trim() ? { sku: sku.trim().toUpperCase() } : {}),
    brand: brand.trim(),
    status,
    isFeatured,
    ...(hasImages ? { images } : {}),
  };
}

function parsePositiveInteger(value, field, fallback, maximum) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
    throw new AppError(`${field} must be a positive integer`, 400);
  }
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number > maximum) {
    throw new AppError(`${field} must be no greater than ${maximum}`, 400);
  }
  return number;
}

export function validateProductListQuery(query, { admin = false } = {}) {
  const page = parsePositiveInteger(query.page, 'Page', 1, 1000000);
  const limit = parsePositiveInteger(query.limit, 'Limit', admin ? 10 : 24, 100);
  const search = query.search === undefined ? '' : query.search;
  if (typeof search !== 'string' || search.length > 100) throw new AppError('Search must be 100 characters or fewer', 400);

  const category = query.category === undefined ? '' : query.category;
  if (typeof category !== 'string' || category.length > 60) throw new AppError('Category filter is invalid', 400);

  const status = query.status === undefined ? '' : query.status;
  if (admin && status && !['active', 'inactive'].includes(status)) {
    throw new AppError('Product status filter is invalid', 400);
  }

  const minPrice = parseNumber(query.minPrice, 'Minimum price');
  const maxPrice = parseNumber(query.maxPrice, 'Maximum price');
  if (minPrice !== null && minPrice < 0) throw new AppError('Minimum price cannot be negative', 400);
  if (maxPrice !== null && maxPrice < 0) throw new AppError('Maximum price cannot be negative', 400);
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    throw new AppError('Minimum price cannot exceed maximum price', 400);
  }

  return { page, limit, search: search.trim(), category: category.trim(), status, minPrice, maxPrice };
}

export { MAX_PRODUCT_IMAGES };
