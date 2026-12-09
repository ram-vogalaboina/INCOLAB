import test from 'node:test';
import assert from 'node:assert/strict';
import { asyncHandler } from './workspace.js';

test('forwards rejected async route handlers to Express error middleware', async () => {
  const expected = new Error('route failed');
  let received;

  await new Promise(resolve => {
    asyncHandler(async () => {
      throw expected;
    })({}, {}, error => {
      received = error;
      resolve();
    });
  });

  assert.equal(received, expected);
});
