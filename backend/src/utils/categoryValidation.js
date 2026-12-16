import { AppError } from './AppError.js';

const ALLOWED_FIELDS = new Set(['name', 'slug', 'description', 'image', 'status']);

export function slugifyCategoryName(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function validateCategoryPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Category data must be an object', 400);
  }

  const unexpected = Object.keys(body).find((key) => !ALLOWED_FIELDS.has(key));
  if (unexpected) throw new AppError(`Unsupported category field: ${unexpected}`, 400);

  if (typeof body.name !== 'string' || !body.name.trim()) {
    throw new AppError('Category name is required', 400);
  }
  const name = body.name.trim();
  if (name.length > 100) throw new AppError('Category name must be 100 characters or fewer', 400);

  if (body.slug !== undefined && (typeof body.slug !== 'string' || body.slug.length > 120)) {
    throw new AppError('Category slug must be 120 characters or fewer', 400);
  }
  const slugSource = body.slug?.trim() || name;
  const slug = slugifyCategoryName(slugSource);
  if (!slug || slug.length > 120) throw new AppError('Enter a valid category slug', 400);

  const description = body.description === undefined ? '' : body.description;
  if (typeof description !== 'string') throw new AppError('Category description must be text', 400);
  if (description.trim().length > 1000) throw new AppError('Category description must be 1,000 characters or fewer', 400);

  const image = body.image === undefined ? '' : body.image;
  if (typeof image !== 'string' || image.length > 2048) {
    throw new AppError('Category image must be a URL of 2,048 characters or fewer', 400);
  }
  if (image.trim()) {
    try {
      const imageUrl = new URL(image.trim());
      if (!['http:', 'https:'].includes(imageUrl.protocol)) throw new Error('Unsupported protocol');
    } catch {
      throw new AppError('Category image must be a valid HTTP or HTTPS URL', 400);
    }
  }

  const status = body.status === undefined ? 'active' : body.status;
  if (!['active', 'inactive'].includes(status)) {
    throw new AppError('Category status must be active or inactive', 400);
  }

  return { name, slug, description: description.trim(), image: image.trim(), status };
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

export function validateCategoryListQuery(query) {
  const page = parsePositiveInteger(query.page, 'Page', 1, 1000000);
  const limit = parsePositiveInteger(query.limit, 'Limit', 10, 100);
  const search = query.search === undefined ? '' : query.search;
  if (typeof search !== 'string' || search.length > 100) {
    throw new AppError('Search must be 100 characters or fewer', 400);
  }
  return { page, limit, search: search.trim() };
}
