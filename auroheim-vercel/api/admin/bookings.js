// Admin only. GET lists every booking, PATCH changes a status, DELETE removes one.
import { requireAdmin } from '../../lib/auth.js';
import { cleanCode, setStatus } from '../../lib/bookings.js';
import { HttpError, json, readJson, route } from '../../lib/http.js';
import { allBookings, deleteBooking, withLock } from '../../lib/store.js';

export const GET = route(async (request) => {
  requireAdmin(request);
  const bookings = (await allBookings()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return json({ bookings });
});

export const PATCH = route(async (request) => {
  requireAdmin(request);
  const { code, status } = await readJson(request);
  return json({ booking: await setStatus(cleanCode(code), status) });
});

export const DELETE = route(async (request) => {
  requireAdmin(request);
  const { code } = await readJson(request);
  if (!(await withLock(() => deleteBooking(cleanCode(code))))) throw new HttpError(404, 'No booking has that code.');
  return json({ ok: true });
});
