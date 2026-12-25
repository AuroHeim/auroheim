// Creating and changing bookings, with the double-booking checks.
import { randomInt } from 'node:crypto';
import { HttpError } from './http.js';
import { overlaps, quote, todayInManila, validateRequest } from './rules.js';
import { allBookings, getBooking, saveBooking, withLock } from './store.js';

// No 0/O, 1/I/L: codes get read out loud and typed by hand.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const cleanCode = (value) => String(value || '').trim().toUpperCase().slice(0, 24);

function newCode() {
  const [, month, day] = todayInManila().split('-');
  let tail = '';
  for (let i = 0; i < 6; i++) tail += ALPHABET[randomInt(ALPHABET.length)];
  return `AH-${day}${month}-${tail}`;
}

/** Pending and confirmed bookings both hold their dates. */
export const holdsDates = (booking) => booking.status === 'pending' || booking.status === 'confirmed';

export async function createBooking(body) {
  const { errors, value } = validateRequest(body);
  if (errors) throw new HttpError(400, Object.values(errors)[0], { errors });
  const price = quote(value); // always priced here, never from what the browser sent

  return withLock(async () => {
    const existing = await allBookings();
    if (existing.some((other) => holdsDates(other) && overlaps(other, value))) {
      throw new HttpError(409, 'Those dates were just taken. Please choose different dates.', { errors: { dates: 'Those dates are taken.' } });
    }
    let code = newCode();
    while (existing.some((other) => other.code === code)) code = newCode();
    const booking = { code, status: 'pending', ...value, nights: price.nights, total: price.total, createdAt: new Date().toISOString() };
    await saveBooking(booking);
    return booking;
  });
}

export const STATUSES = ['pending', 'confirmed', 'rejected'];

export async function setStatus(code, status) {
  if (!STATUSES.includes(status)) throw new HttpError(400, 'Unknown status.');
  return withLock(async () => {
    const booking = await getBooking(code);
    if (!booking) throw new HttpError(404, 'No booking has that code.');
    if (status !== 'rejected') {
      const clash = (await allBookings()).find((other) => other.code !== code && other.status === 'confirmed' && overlaps(other, booking));
      if (clash) throw new HttpError(409, `Those dates are already confirmed for ${clash.name} (${clash.code}).`);
    }
    const updated = { ...booking, status, updatedAt: new Date().toISOString() };
    await saveBooking(updated);
    return updated;
  });
}
