// Admin sign-in: a signed, expiring cookie that page scripts cannot read.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { HttpError } from './http.js';

const COOKIE = 'auroheim_admin';
const SESSION_SECONDS = 60 * 60;

function settings() {
  const { ADMIN_USERNAME: username, ADMIN_PASSWORD: password, ADMIN_SECRET: secret } = process.env;
  if (!username || !password || !secret || secret.length < 32) {
    console.error('Set ADMIN_USERNAME, ADMIN_PASSWORD and ADMIN_SECRET (32+ characters).');
    throw new HttpError(503, 'Admin sign-in is not set up yet.');
  }
  return { username, password, secret };
}

const same = (a, b) => {
  const hash = (value) => createHash('sha256').update(String(value)).digest();
  return timingSafeEqual(hash(a), hash(b));
};
// The password is part of the key, so changing it signs everyone out.
const sign = (expires, { password, secret }) => createHmac('sha256', `${secret}\n${password}`).update(`admin.${expires}`).digest('base64url');

const cookie = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/api/admin; Max-Age=${maxAge}; HttpOnly; SameSite=Strict${process.env.VERCEL ? '; Secure' : ''}`;

export function checkPassword(username, password) {
  const expected = settings();
  const userOk = same(username, expected.username);
  const passOk = same(password, expected.password);
  return userOk && passOk;
}

export function sessionCookie(now = Date.now()) {
  const expires = now + SESSION_SECONDS * 1000;
  return cookie(`${expires}.${sign(expires, settings())}`, SESSION_SECONDS);
}
export const clearedCookie = () => cookie('', 0);

export function requireAdmin(request, now = Date.now()) {
  const config = settings();
  const match = (request.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([\\w-]+)`));
  if (!match || Number(match[1]) < now || !same(match[2], sign(match[1], config))) throw new HttpError(401, 'Please sign in.');
}
