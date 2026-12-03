process.env.JWT_SECRET = 'test-secret-with-at-least-thirty-two-characters';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const bcrypt = require('bcrypt');
const app = require('../src/app');

let server;
let baseUrl;

test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test('health endpoint responds without a database connection', async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { data: { status: 'ok' } });
});

test('validation errors use the documented response shape', async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email', password: '' })
  });
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.error, true);
  assert.equal(typeof body.mensaje, 'string');
  assert.ok(Array.isArray(body.detalles));
});

test('protected profile route rejects missing tokens', async () => {
  const response = await fetch(`${baseUrl}/api/auth/perfil`);
  assert.equal(response.status, 401);
});

test('seeded test accounts use the documented bcrypt password', async () => {
  const seed = await fs.readFile(path.resolve(__dirname, '../../db/02_seed.sql'), 'utf8');
  const hashes = [...new Set(seed.match(/\$2b\$10\$[./A-Za-z0-9]{53}/g) || [])];
  assert.equal(hashes.length, 1);
  assert.equal(await bcrypt.compare('Vigia2026!', hashes[0]), true);
});
