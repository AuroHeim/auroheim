import { DOWNPAYMENT, HOLD_HOURS, MAX_DAYS_AHEAD, MAX_GUESTS, MAX_NIGHTS, ROOMS, findPackage, peso } from './catalog.js';
import { addDays, nightsBetween, quote, todayInManila, validateRequest } from './rules.js';
import { $, api, dateRange, el, facts, longDate, monthName, shortDate, showError } from './ui.js';

const form = $('booking');
const FIELDS = ['packageId', 'dates', 'rooms', 'name', 'contact', 'guests'];
const today = todayInManila();
const lastDay = addDays(today, MAX_DAYS_AHEAD);
const state = { checkIn: null, checkOut: null, month: today.slice(0, 7), taken: null };

const pkg = () => findPackage(form.elements.packageId.value);
const rooms = () => Object.fromEntries(ROOMS.map((r) => [r.id, Number(form.elements[`room-${r.id}`].value)]).filter(([, qty]) => qty > 0));
const takenOn = (date) => state.taken?.find((range) => range.from <= date && date < range.until);
const isFree = (date) => date >= today && date <= lastDay && !takenOn(date);

/** The latest check-out for a check-in: the morning the next booking starts, or the night limit. */
function lastCheckOut(checkIn) {
  const starts = (state.taken || []).map((range) => range.from).filter((from) => from > checkIn);
  return [addDays(checkIn, MAX_NIGHTS), ...starts].sort()[0];
}
const canCheckOut = (date) =>
  Boolean(pkg()?.overnight && state.checkIn && !state.checkOut && date > state.checkIn && date <= lastCheckOut(state.checkIn));

function pickDay(date) {
  if (canCheckOut(date)) state.checkOut = date;
  else if (isFree(date)) Object.assign(state, { checkIn: date, checkOut: null });
  showError($('error-dates'), '');
  render();
}

function renderCalendar() {
  const focused = document.activeElement?.dataset?.date;
  const [year, month] = state.month.split('-').map(Number);
  const first = `${state.month}-01`;
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const offset = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const end = state.checkOut || state.checkIn;

  const days = Array.from({ length }, (_, i) => {
    const date = addDays(first, i);
    const range = takenOn(date);
    const checkOutOnly = canCheckOut(date) && !isFree(date);
    const picked = date === state.checkIn || date === state.checkOut;
    const between = date > state.checkIn && date < end;
    const classes = ['day'];
    let note = 'open';
    if (date < today) { classes.push('is-past'); note = 'past'; }
    else if (range) { classes.push(range.status === 'pending' ? 'is-pending' : 'is-taken'); note = checkOutOnly ? 'check-out only' : range.status === 'pending' ? 'on hold' : 'booked'; }
    if (picked) { classes.push('is-picked'); note = date === state.checkOut ? 'your check-out' : pkg()?.overnight ? 'your check-in' : 'your date'; }
    else if (between) { classes.push('is-between'); note = 'in your stay'; }
    const button = el('button', {
      type: 'button', class: classes.join(' '), 'data-date': date, 'aria-label': `${longDate(date)}, ${note}`, 'aria-pressed': String(picked),
      disabled: !state.taken || !(isFree(date) || canCheckOut(date)), onclick: () => pickDay(date),
    }, String(i + 1));
    if (i === 0) button.style.gridColumnStart = offset + 1;
    return button;
  });

  $('cal-title').textContent = monthName(first);
  $('cal-prev').disabled = state.month <= today.slice(0, 7);
  $('cal-next').disabled = state.month >= lastDay.slice(0, 7);
  $('cal-days').replaceChildren(...days);
  $('cal-days').classList.toggle('is-loading', !state.taken);
  if (focused) $('cal-days').querySelector(`[data-date="${focused}"]`)?.focus();
}

function hint() {
  const { checkIn, checkOut } = state;
  if (!pkg()?.overnight) return checkIn ? shortDate(checkIn) : 'Choose a date.';
  if (!checkIn) return 'Choose your check-in date.';
  if (!checkOut) return `Check-in ${shortDate(checkIn)}. Now choose your check-out date.`;
  const nights = nightsBetween(checkIn, checkOut);
  return `${dateRange(state)}, ${nights} ${nights === 1 ? 'night' : 'nights'}`;
}

function renderSummary() {
  const chosen = pkg();
  const { checkIn, checkOut } = state;
  const price = chosen && quote({ packageId: chosen.id, checkIn, checkOut, rooms: rooms() });
  const nights = chosen?.overnight && checkOut ? ` × ${price.nights} ${price.nights === 1 ? 'night' : 'nights'}` : '';
  $('summary-lines').replaceChildren(...facts([
    ['Package', chosen ? chosen.name : 'Not chosen yet'],
    ['Date', checkIn ? (chosen?.overnight && !checkOut ? `${shortDate(checkIn)}, no check-out yet` : dateRange({ checkIn, checkOut })) : 'Not chosen yet'],
    nights && [`${peso(chosen.price)}${nights}`, peso(price.packageTotal)],
    ...(price?.roomLines || []).map((line) => [line.qty > 1 ? `${line.name} × ${line.qty}` : line.name, peso(line.total)]),
    chosen?.allRooms && ['All rooms', 'Included'],
  ]));
  $('summary-total').textContent = peso(price?.total || 0);
  $('summary-note').textContent = price
    ? `${peso(DOWNPAYMENT)} downpayment within ${HOLD_HOURS} hours, then ${peso(price.balance)} balance.`
    : `${peso(DOWNPAYMENT)} downpayment within ${HOLD_HOURS} hours.`;
}

function render() {
  const chosen = pkg();
  $('field-rooms').hidden = !chosen?.overnight;
  $('rooms-included').hidden = !chosen?.allRooms;
  $('room-list').hidden = Boolean(chosen?.allRooms);
  const limit = chosen?.guests ?? MAX_GUESTS;
  $('guests').max = limit;
  $('guests-hint').textContent = chosen ? `Up to ${limit} for this package. Your best estimate is fine.` : 'Your best estimate is fine.';
  $('date-hint').textContent = hint();
  renderCalendar();
  renderSummary();
}

function showErrors(errors = {}) {
  for (const field of FIELDS) {
    showError($(`error-${field}`), errors[field]);
    const input = $(field);
    if (input?.matches('input')) input.setAttribute('aria-invalid', String(Boolean(errors[field])));
  }
  const firstBad = FIELDS.find((field) => errors[field]);
  if (firstBad) {
    const target = $(`field-${firstBad}`) || $(firstBad);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'center' });
    if (target.matches('fieldset')) target.scrollIntoView({ block: 'start' });
  }
}

async function loadTaken() {
  $('cal-problem').hidden = true;
  try {
    state.taken = (await api('/api/availability')).taken;
    const { checkIn, checkOut } = state;
    if (checkIn && (!isFree(checkIn) || (checkOut && checkOut > lastCheckOut(checkIn)))) Object.assign(state, { checkIn: null, checkOut: null });
  } catch {
    state.taken = null; // never show dates as open when we don't know
    $('cal-problem').hidden = false;
  }
  render();
}

function shiftMonth(step) {
  const [year, month] = state.month.split('-').map(Number);
  state.month = new Date(Date.UTC(year, month - 1 + step, 1)).toISOString().slice(0, 7);
  render();
}

form.addEventListener('change', (event) => {
  if (event.target.name === 'packageId') {
    if (!pkg().overnight) state.checkOut = null;
    showError($('error-packageId'), '');
  }
  render();
});
$('cal-prev').addEventListener('click', () => shiftMonth(-1));
$('cal-next').addEventListener('click', () => shiftMonth(1));
$('cal-retry').addEventListener('click', loadTaken);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const request = {
    packageId: data.packageId, checkIn: state.checkIn, checkOut: state.checkOut, rooms: rooms(),
    name: data.name, contact: data.contact, guests: Number(data.guests), notes: data.notes, website: data.website,
  };
  showError($('error-form'), '');
  const { errors } = validateRequest(request, today);
  showErrors(errors);
  if (errors) return;

  $('submit').disabled = true;
  $('submit').textContent = 'Sending…';
  try {
    const { booking } = await api('/api/bookings', { method: 'POST', body: request });
    location.assign(`/track?code=${encodeURIComponent(booking.code)}&new=1`);
  } catch (error) {
    if (error.status === 409) await loadTaken();
    showErrors(error.errors);
    showError($('error-form'), error.message);
    $('submit').disabled = false;
    $('submit').textContent = 'Send booking request';
  }
});

const wanted = new URLSearchParams(location.search).get('package');
if (findPackage(wanted)) form.elements.packageId.value = wanted;
render();
loadTaken();
// Coming back with the browser's Back button can show an old page: refresh it.
addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  $('submit').disabled = false;
  $('submit').textContent = 'Send booking request';
  loadTaken();
});
