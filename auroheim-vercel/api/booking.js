// GET /api/booking?code=AH-...: a guest checks a booking. Leaves out name, contact and notes.
import { cleanCode } from '../lib/bookings.js';
import { HttpError, json, rateLimit, route } from '../lib/http.js';
import { getBooking } from '../lib/store.js';

export const GET = route(async (request) => {
  const code = cleanCode(new URL(request.url).searchParams.get('code'));
  if (!code) throw new HttpError(400, 'Enter your booking code.');
  await rateLimit(request, 'track', 30, 10);
  const booking = await getBooking(code);
  if (!booking) throw new HttpError(404, 'We could not find that code. Check it and try again.');
  const { packageId, packageName, checkIn, checkOut, rooms, nights, total, status, createdAt } = booking;
  return json({ booking: { code, packageId, packageName, checkIn, checkOut, rooms, nights, total, status, createdAt } });
});
