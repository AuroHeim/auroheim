import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, isDate, overlaps, quote, todayInManila, validateRequest } from '../lib/rules.js';

const TODAY = '2026-12-25';
const guest = { name: 'Maria Santos', contact: '0917 123 4567', guests: 10 };
const stay = (checkIn, checkOut = checkIn) => ({ checkIn, checkOut });

test('dates are real calendar dates', () => {
  assert.ok(isDate('2028-02-29'));
  for (const bad of ['2026-02-29', '2026-02-30', '2026-13-01', '26-1-1', '', null, 20261225]) assert.equal(isDate(bad), false, String(bad));
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('today follows Manila time, not server time', () => {
  assert.equal(todayInManila(new Date('2026-12-24T16:30:00Z')), '2026-12-25');
  assert.equal(todayInManila(new Date('2026-12-24T15:30:00Z')), '2026-12-24');
});

test('two bookings clash only when they need the same date', () => {
  assert.ok(overlaps(stay('2027-01-10'), stay('2027-01-10')), 'day and day');
  assert.ok(overlaps(stay('2027-01-10'), stay('2027-01-10', '2027-01-11')), 'day on a check-in date');
  assert.ok(overlaps(stay('2027-01-11'), stay('2027-01-10', '2027-01-12')), 'day inside a stay');
  assert.ok(overlaps(stay('2027-01-10', '2027-01-13'), stay('2027-01-12', '2027-01-14')), 'stays that overlap');
  assert.ok(!overlaps(stay('2027-01-11'), stay('2027-01-10', '2027-01-11')), 'day on a check-out date');
  assert.ok(!overlaps(stay('2027-01-10', '2027-01-11'), stay('2027-01-11', '2027-01-12')), 'back-to-back stays');
});

test('prices', () => {
  assert.equal(quote({ packageId: 'day-4pm', ...stay('2027-01-10') }).total, 7000);
  const two = quote({ packageId: 'overnight-3pm', ...stay('2027-01-10', '2027-01-12'), rooms: { double: 2, suite: 1 } });
  assert.deepEqual([two.nights, two.packageTotal, two.roomsTotal, two.total, two.balance], [2, 34000, 22000, 56000, 51000]);
  assert.equal(quote({ packageId: 'villa', ...stay('2027-01-10', '2027-01-11'), rooms: { suite: 1 } }).total, 25000, 'villa rooms are included');
});

test('requests are checked field by field', () => {
  const check = (extra) => validateRequest({ ...guest, packageId: 'day-4pm', checkIn: '2027-01-10', ...extra }, TODAY);
  assert.deepEqual(check({}).value.checkOut, '2027-01-10');
  assert.ok(check({ packageId: 'free' }).errors.packageId);
  assert.ok(check({ checkIn: '2026-12-24' }).errors.dates);
  assert.ok(check({ checkIn: '2099-01-01' }).errors.dates);
  assert.ok(check({ guests: 16 }).errors.guests);
  assert.ok(check({ guests: 'lots' }).errors.guests);
  assert.ok(check({ contact: 'call me' }).errors.contact);
  assert.ok(check({ name: ' ' }).errors.name);
  assert.ok(check({ packageId: 'villa' }).errors.dates, 'overnight needs a check-out');
  assert.ok(check({ packageId: 'overnight-3pm', checkOut: '2027-01-11', rooms: { double: 4 } }).errors.rooms);
  assert.ok(check({ packageId: 'overnight-3pm', checkOut: '2027-01-11', rooms: { penthouse: 1 } }).errors.rooms);
  assert.deepEqual(check({ rooms: { suite: 1 } }).value.rooms, {}, 'day packages have no rooms');
  assert.ok(validateRequest(null, TODAY).errors);
});
