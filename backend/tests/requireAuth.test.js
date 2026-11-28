const test = require('node:test');
const assert = require('node:assert/strict');

process.env.JWT_SECRET = 'test-secret-for-auth-middleware';
const requireAuth = require('../middleware/requireAuth.js');

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

test('write requests without a bearer token are rejected', async () => {
  const response = createResponse();
  let continued = false;
  await requireAuth({ get: () => '' }, response, () => { continued = true; });
  assert.equal(response.statusCode, 401);
  assert.equal(continued, false);
  assert.match(response.body.message, /sign in/i);
});

test('write requests with a malformed token are rejected', async () => {
  const response = createResponse();
  let continued = false;
  await requireAuth({ get: () => 'Bearer not-a-valid-token' }, response, () => { continued = true; });
  assert.equal(response.statusCode, 401);
  assert.equal(continued, false);
  assert.match(response.body.message, /invalid or expired/i);
});
