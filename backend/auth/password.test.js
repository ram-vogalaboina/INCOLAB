import assert from 'node:assert/strict';
import test from 'node:test';
import { hashPassword, normalizeEmail, validateRegistration, verifyPassword } from './password.js';

test('normalizes email addresses before account lookup', () => {
  assert.equal(normalizeEmail('  Dev@Example.com  '), 'dev@example.com');
});

test('validates and normalizes new account details', () => {
  assert.deepEqual(validateRegistration({
    displayName: '  Dev User ',
    email: ' DEV@example.com ',
    password: 'strong-passphrase'
  }), {
    displayName: 'Dev User',
    email: 'dev@example.com',
    password: 'strong-passphrase'
  });
});

test('rejects invalid email, name, and password inputs', () => {
  assert.throws(() => validateRegistration({ displayName: 'D', email: 'invalid', password: 'short' }), {
    message: 'Name must be between 2 and 80 characters.'
  });
  assert.throws(() => validateRegistration({ displayName: 'Dev', email: 'invalid', password: 'strong-passphrase' }), {
    message: 'Enter a valid email address.'
  });
  assert.throws(() => validateRegistration({ displayName: 'Dev', email: 'dev@example.com', password: 'short' }), {
    message: 'Password must be between 8 and 128 characters.'
  });
});

test('hashes passwords with unique salts and verifies them safely', async () => {
  const first = await hashPassword('strong-passphrase');
  const second = await hashPassword('strong-passphrase');

  assert.notEqual(first.salt, second.salt);
  assert.equal(await verifyPassword('strong-passphrase', first.salt, first.hash), true);
  assert.equal(await verifyPassword('wrong-passphrase', first.salt, first.hash), false);
  assert.equal(await verifyPassword('strong-passphrase', first.salt, 'malformed'), false);
});
