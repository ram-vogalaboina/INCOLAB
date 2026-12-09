import assert from 'node:assert/strict';
import test from 'node:test';
import { createRateLimiter } from './rate-limit.js';

test('rate limiter rejects requests after the configured window limit', async () => {
  const records = new Map();
  const model = {
    async findOneAndUpdate(filter, update) {
      const record = records.get(filter._id) || { count: 0, expiresAt: update.$setOnInsert.expiresAt };
      record.count += update.$inc.count;
      records.set(filter._id, record);
      return record;
    }
  };
  const middleware = createRateLimiter({ model, maxAttempts: 2, windowMs: 1000, now: () => 1200 });
  const request = { ip: '127.0.0.1', socket: {} };
  const response = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; }
  };
  let nextCalls = 0;

  await middleware(request, response, () => { nextCalls++; });
  await middleware(request, response, () => { nextCalls++; });
  await middleware(request, response, () => { nextCalls++; });

  assert.equal(nextCalls, 2);
  assert.equal(response.statusCode, 429);
  assert.equal(response.headers['Retry-After'], '1');
  assert.match(response.body.error, /Too many attempts/);
});

test('rate limiter starts a fresh bucket after the time window', async () => {
  const keys = [];
  const model = {
    async findOneAndUpdate(filter) {
      keys.push(filter._id);
      return { count: 1 };
    }
  };
  const first = createRateLimiter({ model, maxAttempts: 1, windowMs: 1000, now: () => 999 });
  const nextWindow = createRateLimiter({ model, maxAttempts: 1, windowMs: 1000, now: () => 1000 });
  const response = { setHeader() {}, status() { return this; }, json() { return this; } };
  await first({ ip: '127.0.0.1', socket: {} }, response, () => {});
  await nextWindow({ ip: '127.0.0.1', socket: {} }, response, () => {});
  assert.notEqual(keys[0], keys[1]);
});
