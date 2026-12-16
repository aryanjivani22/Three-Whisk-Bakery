import assert from 'node:assert/strict';
import test from 'node:test';
import { validateProductListQuery, validateProductPayload } from '../src/utils/productValidation.js';

test('product payload normalizes slug, SKU, price, and multiple images', () => {
  const image = { url: 'https://res.cloudinary.com/demo/image/upload/bake.jpg', publicId: 'three-whisk/products/bake' };
  assert.deepEqual(validateProductPayload({
    name: '  Crème Cake  ',
    description: '  A soft, sweet cake. ',
    price: '12.50',
    discountPrice: '10',
    category: 'Cakes',
    sku: 'cake_001',
    brand: 'Three Whisk',
    stock: '4',
    status: 'active',
    images: JSON.stringify([image]),
  }), {
    name: 'Crème Cake',
    slug: 'creme-cake',
    description: 'A soft, sweet cake.',
    price: 12.5,
    discountPrice: 10,
    category: 'Cakes',
    stock: 4,
    sku: 'CAKE_001',
    brand: 'Three Whisk',
    status: 'active',
    isFeatured: false,
    images: [image],
  });
});

test('product payload rejects invalid prices, stock, status, images, and unknown fields', () => {
  const base = { name: 'Cake', description: 'Fresh cake', price: 10, category: 'Cakes' };
  const invalidPayloads = [
    { ...base, price: -1 },
    { ...base, price: 10, discountPrice: 10 },
    { ...base, stock: 1.5 },
    { ...base, status: 'draft' },
    { ...base, images: '[broken json' },
    { ...base, images: [{ url: 'https://example.com/image.jpg', publicId: 'outside/folder' }] },
    { ...base, unexpected: true },
  ];

  for (const payload of invalidPayloads) {
    assert.throws(() => validateProductPayload(payload), { statusCode: 400 });
  }
});

test('product list query validates search, category, price, and pagination filters', () => {
  assert.deepEqual(validateProductListQuery({
    page: '2',
    limit: '5',
    search: ' cake ',
    category: 'Cakes',
    status: 'inactive',
    minPrice: '3',
    maxPrice: '15',
  }, { admin: true }), {
    page: 2,
    limit: 5,
    search: 'cake',
    category: 'Cakes',
    status: 'inactive',
    minPrice: 3,
    maxPrice: 15,
  });
  assert.throws(() => validateProductListQuery({ status: 'all' }, { admin: true }), { statusCode: 400 });
  assert.throws(() => validateProductListQuery({ minPrice: '20', maxPrice: '10' }), { statusCode: 400 });
});
