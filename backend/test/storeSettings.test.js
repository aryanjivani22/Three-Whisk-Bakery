import assert from 'node:assert/strict';
import test from 'node:test';
import { validateStoreSettings } from '../src/utils/storeSettingsValidation.js';

test('store settings trim values and normalize contact email', () => {
  assert.deepEqual(validateStoreSettings({
    contactEmail: '  BAKERY@EXAMPLE.COM ',
    phone: ' +1 (555) 010-1234 ',
    address: '  12 Baker Street  ',
  }), {
    contactEmail: 'bakery@example.com',
    phone: '+1 (555) 010-1234',
    address: '12 Baker Street',
  });
});

test('store settings reject invalid contact details and unsupported fields', () => {
  const invalidBodies = [
    null,
    [],
    {},
    { contactEmail: 'invalid', phone: '5550101234', address: '12 Baker Street' },
    { contactEmail: 'bakery@example.com', phone: 'call me', address: '12 Baker Street' },
    { contactEmail: 'bakery@example.com', phone: '5550101234', address: ' ' },
    { contactEmail: 'bakery@example.com', phone: '5550101234', address: '12 Baker Street', isOpen: true },
  ];

  for (const body of invalidBodies) {
    assert.throws(() => validateStoreSettings(body), { statusCode: 400 });
  }
});
