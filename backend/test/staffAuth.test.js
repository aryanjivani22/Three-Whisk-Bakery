import assert from 'node:assert/strict';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import Staff from '../src/models/Staff.js';
import { currentStaff, staffLogin, staffLogout } from '../src/controllers/staffAuthController.js';
import { protectAdmin } from '../src/middleware/authMiddleware.js';
import { compareStaffPassword, hashStaffPassword, validateStaffLogin } from '../src/utils/staffAuth.js';

function createResponse() {
  return {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    cookie(name, value, options) {
      this.cookieData = { name, value, options };
      return this;
    },
    clearCookie(name, options) {
      this.clearedCookie = { name, options };
      return this;
    },
  };
}

test('staff login normalizes email and retains the password exactly', () => {
  assert.deepEqual(validateStaffLogin({
    email: '  BAKER@EXAMPLE.COM ',
    password: 'correct horse battery',
  }), {
    email: 'baker@example.com',
    password: 'correct horse battery',
  });
});

test('staff login rejects malformed, incomplete, and oversized credentials', () => {
  const invalidBodies = [
    null,
    [],
    {},
    { email: 'not-an-email', password: 'correct horse battery' },
    { email: 'baker@example.com', password: 'short' },
    { email: 'baker@example.com', password: 'x'.repeat(129) },
  ];

  for (const body of invalidBodies) {
    assert.throws(() => validateStaffLogin(body), { statusCode: 400 });
  }
});

test('staff passwords are stored as verifiable bcrypt hashes, never plaintext', async () => {
  const password = 'correct horse battery';
  const hash = await hashStaffPassword(password);

  assert.notEqual(hash, password);
  assert.match(hash, /^\$2[aby]\$/);
  assert.equal(await compareStaffPassword(password, hash), true);
  assert.equal(await compareStaffPassword('incorrect password', hash), false);
});

test('staff login creates a secure session, current-session lookup validates it, and logout revokes it', async (t) => {
  const previousSecret = process.env.JWT_SECRET;
  const originalFindOne = Staff.findOne;
  const originalFindById = Staff.findById;
  const originalUpdateOne = Staff.updateOne;
  process.env.JWT_SECRET = 'test-only-jwt-secret-with-adequate-entropy';

  const staff = {
    id: 'staff-test-id',
    name: 'Test Baker',
    email: 'baker@example.com',
    role: 'admin',
    isActive: true,
    sessionVersion: 0,
    comparePassword: async (candidate) => candidate === 'correct horse battery',
  };

  Staff.findOne = () => ({ select: async () => staff });
  Staff.findById = async () => staff;
  Staff.updateOne = async (filter) => {
    if (filter.sessionVersion === staff.sessionVersion) staff.sessionVersion += 1;
  };
  t.after(() => {
    Staff.findOne = originalFindOne;
    Staff.findById = originalFindById;
    Staff.updateOne = originalUpdateOne;
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });

  const loginResponse = createResponse();
  await staffLogin({
    body: { email: 'BAKER@example.com', password: 'correct horse battery' },
  }, loginResponse);
  assert.equal(loginResponse.body.user.email, staff.email);
  assert.equal(loginResponse.cookieData.name, 'staff_session');
  assert.equal(loginResponse.cookieData.options.httpOnly, true);
  assert.equal(loginResponse.cookieData.options.sameSite, 'strict');

  const cookie = `staff_session=${loginResponse.cookieData.value}`;
  const currentResponse = createResponse();
  await currentStaff({ headers: { cookie } }, currentResponse);
  assert.equal(currentResponse.body.user.id, staff.id);

  const logoutResponse = createResponse();
  await staffLogout({ headers: { cookie } }, logoutResponse);
  assert.equal(logoutResponse.clearedCookie.name, 'staff_session');
  await assert.rejects(
    () => currentStaff({ headers: { cookie } }, createResponse()),
    { statusCode: 401 },
  );
});

test('expired staff sessions and unauthenticated admin API requests are rejected', async (t) => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-only-jwt-secret-with-adequate-entropy';
  t.after(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });

  const expiredToken = jwt.sign(
    { id: 'staff-test-id', sessionVersion: 0 },
    process.env.JWT_SECRET,
    { expiresIn: -1 },
  );
  await assert.rejects(
    () => currentStaff({ headers: { cookie: `staff_session=${expiredToken}` } }, createResponse()),
    { statusCode: 401, message: 'Invalid or expired authentication session' },
  );
  await assert.rejects(
    () => protectAdmin({ headers: {} }, createResponse(), () => {}),
    { statusCode: 401, message: 'Authentication required' },
  );
});
