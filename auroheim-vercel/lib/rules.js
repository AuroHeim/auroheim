// Booking rules shared by the browser and the server. No I/O in here.
// Dates are plain 'YYYY-MM-DD' strings, so time zones can't shift them.
import { DOWNPAYMENT, MAX_DAYS_AHEAD, MAX_GUESTS, MAX_NIGHTS, findPackage, findRoom } from './catalog.js';

const DAY_MS = 86400000;
const toUTC = (date) => Date.parse(date + 'T00:00:00Z');

export function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = toUTC(value);
  return !Number.isNaN(ms) && new Date(ms).toISOString().slice(0, 10) === value;
}
export const addDays = (date, n) => new Date(toUTC(date) + n * DAY_MS).toISOString().slice(0, 10);
export const nightsBetween = (from, to) => Math.round((toUTC(to) - toUTC(from)) / DAY_MS);

/** Today at the resort, wherever the server or the visitor is. */
export const todayInManila = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

/**
 * The dates a booking uses up, as [from, until) with `until` excluded.
 * A day booking uses its own date. An overnight stay uses every night but not the
 * check-out date: guests leave by 9AM or 10AM, before the next package starts.
 */
export const occupied = ({ checkIn, checkOut }) => ({
  from: checkIn,
  until: checkOut > checkIn ? checkOut : addDays(checkIn, 1),
});

export function overlaps(a, b) {
  const x = occupied(a);
  const y = occupied(b);
  return x.from < y.until && y.from < x.until;
}

/** Works out the price. `rooms` is { double: 2, suite: 1 }. */
export function quote({ packageId, checkIn, checkOut, rooms = {} }) {
  const pkg = findPackage(packageId);
  const nights = pkg.overnight && checkOut ? nightsBetween(checkIn, checkOut) : 1;
  const roomLines = pkg.overnight && !pkg.allRooms
    ? Object.entries(rooms).filter(([, qty]) => qty > 0).map(([id, qty]) => {
        const room = findRoom(id);
        return { id, qty, name: room.name, total: room.price * qty * nights };
      })
    : [];
  const packageTotal = pkg.price * nights;
  const roomsTotal = roomLines.reduce((sum, line) => sum + line.total, 0);
  const total = packageTotal + roomsTotal;
  return { nights, packageTotal, roomLines, roomsTotal, total, downpayment: DOWNPAYMENT, balance: total - DOWNPAYMENT };
}

const text = (value, max) =>
  (typeof value === 'string' ? value : '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);

/** Checks a booking request. Returns { errors } keyed by field, or { value } ready to store. */
export function validateRequest(body, today = todayInManila()) {
  const errors = {};
  const input = body && typeof body === 'object' ? body : {};
  const pkg = findPackage(input.packageId);
  if (!pkg) return { errors: { packageId: 'Choose a package.' } };

  const { checkIn } = input;
  let checkOut = checkIn;
  if (!isDate(checkIn)) errors.dates = pkg.overnight ? 'Choose your check-in date.' : 'Choose a date.';
  else if (checkIn < today) errors.dates = 'That date has already passed.';
  else if (nightsBetween(today, checkIn) > MAX_DAYS_AHEAD) errors.dates = 'That date is too far ahead to book online.';
  else if (pkg.overnight) {
    checkOut = input.checkOut;
    if (!isDate(checkOut) || checkOut <= checkIn) errors.dates = 'Choose a check-out date after your check-in.';
    else if (nightsBetween(checkIn, checkOut) > MAX_NIGHTS) errors.dates = `Stays are limited to ${MAX_NIGHTS} nights online.`;
  }

  const rooms = {};
  if (pkg.overnight && !pkg.allRooms && input.rooms && typeof input.rooms === 'object') {
    for (const [id, raw] of Object.entries(input.rooms)) {
      const room = findRoom(id);
      const qty = Number(raw);
      if (!room || !Number.isInteger(qty) || qty < 0 || qty > room.available) errors.rooms = 'Check your room add-ons.';
      else if (qty > 0) rooms[id] = qty;
    }
  }

  const name = text(input.name, 80);
  if (name.length < 2) errors.name = 'Enter your full name.';

  const contact = text(input.contact, 30);
  const digits = contact.replace(/\D/g, '');
  if (!/^[\d\s()+.-]+$/.test(contact) || digits.length < 7 || digits.length > 15) {
    errors.contact = 'Enter a phone number we can reach, such as 0917 123 4567.';
  }

  const limit = pkg.guests ?? MAX_GUESTS;
  const guests = Number(input.guests);
  if (!Number.isInteger(guests) || guests < 1) errors.guests = 'Enter how many guests are coming.';
  else if (guests > limit) errors.guests = `This package is for up to ${limit} guests.`;

  if (Object.keys(errors).length) return { errors };
  return { value: { packageId: pkg.id, packageName: pkg.name, checkIn, checkOut, rooms, name, contact, guests, notes: text(input.notes, 500) } };
}
