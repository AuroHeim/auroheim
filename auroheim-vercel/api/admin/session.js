// POST signs the admin in, DELETE signs out.
import { checkPassword, clearedCookie, sessionCookie } from '../../lib/auth.js';
import { HttpError, json, rateLimit, readJson, route } from '../../lib/http.js';

export const POST = route(async (request) => {
  const { username, password } = await readJson(request);
  await rateLimit(request, 'login', 8, 15);
  if (!checkPassword(username, password)) throw new HttpError(401, 'That username or password is not right.');
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie() });
});

export const DELETE = route(async () => json({ ok: true }, 200, { 'Set-Cookie': clearedCookie() }));
