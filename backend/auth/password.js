import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(crypto.scrypt);
const keyLength = 64;
const scryptOptions = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function invalid(message) {
  return Object.assign(new Error(message), { status: 400 });
}

export function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export function validateRegistration(body) {
  const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  if (displayName.length < 2 || displayName.length > 80) {
    throw invalid('Name must be between 2 and 80 characters.');
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw invalid('Enter a valid email address.');
  }
  if (password.length < 8 || password.length > 128) {
    throw invalid('Password must be between 8 and 128 characters.');
  }

  return { displayName, email, password };
}

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derivedKey = await scrypt(password, salt, keyLength, scryptOptions);
  return {
    salt: salt.toString('base64url'),
    hash: derivedKey.toString('base64url')
  };
}

export async function verifyPassword(password, salt, hash) {
  const expected = Buffer.from(hash, 'base64url');
  if (expected.length !== keyLength) return false;
  const actual = await scrypt(password, Buffer.from(salt, 'base64url'), keyLength, scryptOptions);
  return crypto.timingSafeEqual(actual, expected);
}
