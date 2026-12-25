// POST /api/bookings: a guest sends a booking request.
import { createBooking } from '../lib/bookings.js';
import { json, rateLimit, readJson, route } from '../lib/http.js';

export const POST = route(async (request) => {
  const body = await readJson(request);
  if (body.website) return json({ error: 'That request could not be read.' }, 400); // hidden field that only bots fill in
  await rateLimit(request, 'book', 10, 60);
  return json({ booking: await createBooking(body) }, 201);
});
