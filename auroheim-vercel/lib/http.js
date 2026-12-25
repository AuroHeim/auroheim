// Small helpers shared by every API route.
import { StoreNotConfigured, hit } from './store.js';

export const json = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

export class HttpError extends Error {
  constructor(status, message, extra) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

export async function readJson(request) {
  if (!(request.headers.get('content-type') || '').includes('application/json')) throw new HttpError(415, 'Send JSON.');
  const raw = await request.text();
  if (raw.length > 10_000) throw new HttpError(413, 'That request is too large.');
  try {
    const body = JSON.parse(raw);
    if (body && typeof body === 'object') return body;
  } catch { /* falls through */ }
  throw new HttpError(400, 'That request could not be read.');
}

/** Allows `max` calls per visitor every `minutes`. */
export async function rateLimit(request, name, max, minutes) {
  const ip = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  if ((await hit(`${name}:${ip}`, minutes * 60)) > max) {
    throw new HttpError(429, 'Too many tries. Please wait a few minutes and try again.');
  }
}

/** Wraps a handler so every failure becomes a clean JSON answer. */
export const route = (handler) => async (request) => {
  try {
    return await handler(request);
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message, ...error.extra }, error.status);
    if (error instanceof StoreNotConfigured) {
      console.error(error.message);
      return json({ error: 'Online booking is not available right now. Please message us on Facebook.' }, 503);
    }
    console.error(error);
    return json({ error: 'Something went wrong on our side. Please try again.' }, 500);
  }
};
