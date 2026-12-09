import assert from 'node:assert/strict';
import test from 'node:test';
import { requireAuth } from './auth.js';

function response() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test('requires a signed-in account and workspace owner', () => {
  const res = response();
  let continued = false;

  requireAuth({ session: { ownerId: 'workspace-only' } }, res, () => { continued = true; });

  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { error: 'Sign in to continue.' });
  assert.equal(continued, false);
});

test('allows an authenticated workspace session', () => {
  const res = response();
  let continued = false;

  requireAuth({ session: { userId: 'user-id', ownerId: 'workspace-id' } }, res, () => { continued = true; });

  assert.equal(res.statusCode, 200);
  assert.equal(continued, true);
});
