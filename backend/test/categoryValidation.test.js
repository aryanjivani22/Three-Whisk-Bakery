import assert from 'node:assert/strict';
import test from 'node:test';
import { validateCategoryListQuery, validateCategoryPayload } from '../src/utils/categoryValidation.js';

test('category payload trims fields and generates a normalized slug', () => {
  assert.deepEqual(validateCategoryPayload({
    name: '  Crème Brûlée & Cakes  ',
    description: '  Sweet favorites  ',
    image: 'https://example.com/cakes.jpg',
  }), {
    name: 'Crème Brûlée & Cakes',
    slug: 'creme-brulee-cakes',
    description: 'Sweet favorites',
    image: 'https://example.com/cakes.jpg',
    status: 'active',
  });
});

test('category payload rejects invalid fields, status, and image URLs', () => {
  const invalidPayloads = [
    null,
    [],
    { name: '' },
    { name: 'Cakes', status: 'published' },
    { name: 'Cakes', image: 'javascript:alert(1)' },
    { name: 'Cakes', unexpected: true },
    { name: 'A'.repeat(101) },
  ];

  for (const payload of invalidPayloads) {
    assert.throws(() => validateCategoryPayload(payload), { statusCode: 400 });
  }
});

test('category list query validates pagination and bounds search input', () => {
  assert.deepEqual(validateCategoryListQuery({ page: '2', limit: '5', search: ' cake ' }), {
    page: 2,
    limit: 5,
    search: 'cake',
  });
  assert.deepEqual(validateCategoryListQuery({}), {
    page: 1,
    limit: 10,
    search: '',
  });
  assert.throws(() => validateCategoryListQuery({ page: '0' }), { statusCode: 400 });
  assert.throws(() => validateCategoryListQuery({ limit: '101' }), { statusCode: 400 });
  assert.throws(() => validateCategoryListQuery({ search: 'x'.repeat(101) }), { statusCode: 400 });
});
