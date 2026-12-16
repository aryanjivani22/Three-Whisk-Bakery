import assert from 'node:assert/strict';
import test from 'node:test';
import { validateImageFiles } from '../src/utils/imageValidation.js';

test('image upload validates actual image signatures', () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l3sAAAAASUVORK5CYII=', 'base64');
  assert.doesNotThrow(() => validateImageFiles([{ mimetype: 'image/png', buffer: png }]));
  assert.throws(() => validateImageFiles([{
    mimetype: 'image/png',
    buffer: Buffer.from('not an image'),
  }]), { statusCode: 400 });
});
