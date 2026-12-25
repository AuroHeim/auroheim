// GET /api/availability: the date ranges that are taken. No guest details.
import { holdsDates } from '../lib/bookings.js';
import { json, route } from '../lib/http.js';
import { occupied, todayInManila } from '../lib/rules.js';
import { allBookings } from '../lib/store.js';

export const GET = route(async () => {
  const today = todayInManila();
  const taken = (await allBookings())
    .filter(holdsDates)
    .map((booking) => ({ ...occupied(booking), status: booking.status }))
    .filter((range) => range.until > today);
  return json({ taken });
});
