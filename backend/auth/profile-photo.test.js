import assert from 'node:assert/strict';
import test from 'node:test';
import { validateProfilePhoto } from './profile-photo.js';

const validJpeg = 'data:image/jpeg;base64,' + Buffer.from([0xff, 0xd8, 0xff, 0xd9]).toString('base64');

test('allows an omitted profile photo', () => {
  assert.equal(validateProfilePhoto(undefined), null);
});

test('accepts a bounded JPEG data URL', () => {
  assert.equal(validateProfilePhoto(validJpeg), validJpeg);
});

test('rejects unsupported image data and malformed JPEGs', () => {
  assert.throws(() => validateProfilePhoto('data:image/svg+xml;base64,PHN2Zz4='), {
    message: 'Choose a valid JPG, PNG, or WebP image.'
  });
  assert.throws(() => validateProfilePhoto('data:image/jpeg;base64,aW52YWxpZA=='), {
    message: 'That photo is invalid or too large. Choose another image.'
  });
});

test('rejects profile photos larger than 512 KB', () => {
  const oversized = Buffer.alloc(512 * 1024 + 1);
  oversized[0] = 0xff;
  oversized[1] = 0xd8;
  oversized[2] = 0xff;
  oversized[oversized.length - 2] = 0xff;
  oversized[oversized.length - 1] = 0xd9;

  assert.throws(() => validateProfilePhoto('data:image/jpeg;base64,' + oversized.toString('base64')), {
    message: 'That photo is invalid or too large. Choose another image.'
  });
});
