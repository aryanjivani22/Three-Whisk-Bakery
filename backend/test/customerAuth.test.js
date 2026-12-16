import assert from 'node:assert/strict';
import test from 'node:test';
import { validateCustomerRegistration } from '../src/utils/customerAuth.js';

test('customer registration trims name, normalizes email, and preserves password', () => {
  assert.deepEqual(validateCustomerRegistration({
    name: '  Taylor Baker  ',
    email: '  TAYLOR@EXAMPLE.COM ',
    password: 'a secure password',
  }), {
    name: 'Taylor Baker',
    email: 'taylor@example.com',
    password: 'a secure password',
  });
});

test('customer registration rejects invalid fields and oversized inputs', () => {
  const invalidBodies = [
    null,
    [],
    {},
    { name: 'Taylor', email: 'invalid', password: 'a secure password' },
    { name: 'Taylor', email: 'taylor@example.com', password: 'short' },
    { name: 'Taylor', email: 'taylor@example.com', password: 'x'.repeat(129) },
    { name: 'x'.repeat(101), email: 'taylor@example.com', password: 'a secure password' },
  ];

  for (const body of invalidBodies) {
    assert.throws(() => validateCustomerRegistration(body), { statusCode: 400 });
  }
});
