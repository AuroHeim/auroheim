// Runs the real API routes. Uses memory by default, or Redis when the KV_* variables are set.
import test from 'node:test';
import assert from 'node:assert/strict';

Object.assign(process.env, { ADMIN_USERNAME: 'owner', ADMIN_PASSWORD: 'test-only-password', ADMIN_SECRET: 'x'.repeat(40) });
const { addDays, todayInManila } = await import('../lib/rules.js');
const routes = {
  '/api/availability': await import('../api/availability.js'),
  '/api/bookings': await import('../api/bookings.js'),
  '/api/booking': await import('../api/booking.js'),
  '/api/admin/session': await import('../api/admin/session.js'),
  '/api/admin/bookings': await import('../api/admin/bookings.js'),
};

let visitor = 0;
async function call(method, path, { body, cookie, ip = `10.0.0.${++visitor}`, type = 'application/json' } = {}) {
  const url = new URL(path, 'http://localhost');
  const response = await routes[url.pathname][method](new Request(url, {
    method, body: body === undefined ? undefined : JSON.stringify(body),
    headers: { 'x-real-ip': ip, ...(body === undefined ? {} : { 'content-type': type }), ...(cookie ? { cookie } : {}) },
  }));
  return { status: response.status, data: await response.json(), headers: response.headers };
}
const day = (n) => addDays(todayInManila(), n);
const request = (extra) => ({ packageId: 'day-4pm', checkIn: day(30), name: 'Maria Santos', contact: '0917 123 4567', guests: 10, ...extra });
const book = (extra, options) => call('POST', '/api/bookings', { body: request(extra), ...options });
const signIn = async () => (await call('POST', '/api/admin/session', { body: { username: 'owner', password: 'test-only-password' } })).headers.get('set-cookie').split(';')[0];

test('a guest can book, and the server sets the price', async () => {
  const { status, data } = await book({ total: 1, price: 1, packagePrice: 1, status: 'confirmed' });
  assert.equal(status, 201);
  assert.match(data.booking.code, /^AH-\d{4}-[2-9A-HJ-NP-Z]{6}$/);
  assert.equal(data.booking.total, 7000);
  assert.equal(data.booking.status, 'pending');
  const { data: open } = await call('GET', '/api/availability');
  assert.deepEqual(open.taken.find((r) => r.from === day(30)), { from: day(30), until: day(31), status: 'pending' });
});

test('the same date cannot be booked twice, even at the same moment', async () => {
  const results = await Promise.all(Array.from({ length: 8 }, () => book({ checkIn: day(40) })));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409, 409, 409, 409, 409, 409, 409]);
});

test('a guest can look up a booking without exposing personal details', async () => {
  const { data } = await book({ checkIn: day(50), notes: 'Birthday' });
  const found = await call('GET', `/api/booking?code=${data.booking.code.toLowerCase()}`);
  assert.equal(found.status, 200);
  assert.equal(found.data.booking.total, 7000);
  for (const secret of ['name', 'contact', 'notes', 'guests']) assert.equal(secret in found.data.booking, false, secret);
  assert.equal((await call('GET', '/api/booking?code=AH-0000-NOPE22')).status, 404);
  assert.equal((await call('GET', '/api/booking')).status, 400);
});

test('bad requests are refused', async () => {
  assert.ok((await book({ guests: 99 })).data.errors.guests);
  assert.equal((await book({ website: 'http://spam.example' })).status, 400);
  assert.equal((await book({}, { type: 'text/plain' })).status, 415);
  assert.equal((await book({ notes: 'x'.repeat(20000) })).status, 413);
});

test('admin routes need a real session', async () => {
  assert.equal((await call('GET', '/api/admin/bookings')).status, 401);
  assert.equal((await call('POST', '/api/admin/session', { body: { username: 'owner', password: 'wrong' } })).status, 401);

  // The old site accepted this token: its signature never used the secret.
  const payload = `admin:${Date.now()}`;
  const forged = Buffer.from(`${payload}|${Buffer.from(payload).toString('base64').slice(0, 16)}`).toString('base64');
  assert.equal((await call('GET', '/api/admin/bookings', { cookie: `auroheim_admin=${forged}` })).status, 401);

  const cookie = await signIn();
  assert.equal((await call('GET', '/api/admin/bookings', { cookie })).status, 200);
  const [name, value] = cookie.split('=');
  const [expires, signature] = value.split('.');
  assert.equal((await call('GET', '/api/admin/bookings', { cookie: `${name}=${Number(expires) + 9e9}.${signature}` })).status, 401, 'longer expiry');
  const { requireAdmin } = await import('../lib/auth.js');
  assert.throws(() => requireAdmin(new Request('http://localhost', { headers: { cookie } }), Date.now() + 61 * 60000), /sign in/, 'expired');
});

test('the owner can confirm, reject and delete, but not double-book', async () => {
  const cookie = await signIn();
  const change = (code, status) => call('PATCH', '/api/admin/bookings', { cookie, body: { code, status } });
  const first = (await book({ packageId: 'overnight-3pm', checkIn: day(60), checkOut: day(62), rooms: { double: 2 } })).data.booking;
  assert.equal(first.total, 46000);
  assert.equal((await change(first.code, 'rejected')).status, 200);

  const second = (await book({ checkIn: day(61) })).data.booking;
  assert.ok(second, 'a rejected booking frees its dates');
  assert.equal((await change(second.code, 'confirmed')).data.booking.status, 'confirmed');
  assert.equal((await change(first.code, 'confirmed')).status, 409, 'cannot confirm over a confirmed booking');
  assert.equal((await book({ checkIn: day(62) })).status, 201, 'the check-out day stays open');

  assert.equal((await change(second.code, 'free')).status, 400);
  assert.equal((await change('AH-0000-NOPE22', 'confirmed')).status, 404);
  assert.equal((await call('DELETE', '/api/admin/bookings', { cookie, body: { code: second.code } })).status, 200);
  assert.equal((await call('GET', `/api/booking?code=${second.code}`)).status, 404);
});

test('repeated sign-in guesses are slowed down', async () => {
  const tries = [];
  for (let i = 0; i < 10; i++) tries.push((await call('POST', '/api/admin/session', { ip: '10.9.9.9', body: { username: 'owner', password: `guess${i}` } })).status);
  assert.deepEqual(tries, [401, 401, 401, 401, 401, 401, 401, 401, 429, 429]);
});
