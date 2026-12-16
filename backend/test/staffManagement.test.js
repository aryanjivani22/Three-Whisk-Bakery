import assert from 'node:assert/strict';
import test from 'node:test';
import { validateStaffPayload, validateStaffStatus } from '../src/utils/staffManagement.js';

test('staff creation trims and normalizes identity fields while preserving password and role', () => {
  assert.deepEqual(validateStaffPayload({
    name: '  Morgan Baker  ',
    email: '  MORGAN@EXAMPLE.COM ',
    password: 'a secure team password',
    role: 'manager',
  }), {
    name: 'Morgan Baker',
    email: 'morgan@example.com',
    password: 'a secure team password',
    role: 'manager',
  });
});

test('staff creation rejects malformed fields, weak passwords, and privilege escalation', () => {
  const invalidBodies = [
    null,
    [],
    {},
    { name: 'Morgan', email: 'invalid', password: 'a secure team password', role: 'staff' },
    { name: 'Morgan', email: 'morgan@example.com', password: 'short', role: 'staff' },
    { name: 'Morgan', email: 'morgan@example.com', password: 'a secure team password', role: 'admin' },
    { name: 'x'.repeat(101), email: 'morgan@example.com', password: 'a secure team password', role: 'staff' },
    { name: 'Morgan', email: 'morgan@example.com', password: 'a secure team password', role: 'staff', isActive: false },
  ];

  for (const body of invalidBodies) {
    assert.throws(() => validateStaffPayload(body), { statusCode: 400 });
  }
});

test('staff status updates accept only a boolean isActive field', () => {
  assert.equal(validateStaffStatus({ isActive: false }), false);
  assert.throws(() => validateStaffStatus({ isActive: 'false' }), { statusCode: 400 });
  assert.throws(() => validateStaffStatus({ isActive: true, role: 'admin' }), { statusCode: 400 });
});
