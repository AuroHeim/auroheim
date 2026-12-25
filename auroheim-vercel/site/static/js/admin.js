import { HOLD_HOURS, peso } from './catalog.js';
import { $, api, dateRange, el, facts, roomNames, showError } from './ui.js';

const TABS = [['pending', 'Pending'], ['confirmed', 'Confirmed'], ['rejected', 'Rejected'], ['all', 'All']];
const LABELS = Object.fromEntries(TABS);
let bookings = [];
let tab = 'pending';

function signedOut(message) {
  bookings = [];
  $('list').replaceChildren();
  $('panel').hidden = true;
  $('login').hidden = false;
  showError($('login-error'), message);
  $('username').focus();
}

/** Runs an admin call, going back to sign-in when the session has ended. */
async function guarded(work) {
  showError($('admin-error'), '');
  try {
    await work();
  } catch (error) {
    if (error.status === 401) signedOut('Your session ended. Please sign in again.');
    else showError($('admin-error'), error.message);
  }
}

async function load() {
  ({ bookings } = await api('/api/admin/bookings'));
  $('login').hidden = true;
  $('panel').hidden = false;
  render();
}

const change = (booking, status) => guarded(async () => {
  await api('/api/admin/bookings', { method: 'PATCH', body: { code: booking.code, status } });
  await load();
});
const remove = (booking) => guarded(async () => {
  if (!confirm(`Delete ${booking.code} for ${booking.name}? This can't be undone.`)) return;
  await api('/api/admin/bookings', { method: 'DELETE', body: { code: booking.code } });
  await load();
});

const isLate = (b) => b.status === 'pending' && Date.now() - Date.parse(b.createdAt) > HOLD_HOURS * 3600000;
const sentAt = (iso) => new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));

function ticket(b) {
  const action = (label, status, style = 'btn-quiet') => b.status !== status && el('button', { type: 'button', class: `btn btn-small ${style}`, onclick: () => change(b, status) }, label);
  return el('article', { class: 'ticket' },
    el('div', { class: 'ticket-top' },
      el('strong', {}, b.name),
      isLate(b) && el('span', { class: 'status status-late' }, `Over ${HOLD_HOURS} hours`),
      el('span', { class: `status status-${b.status}` }, LABELS[b.status])),
    el('dl', {}, facts([
      ['Dates', dateRange(b), true],
      ['Package', b.packageName],
      ['Total', peso(b.total)],
      ['Code', b.code],
      ['Contact', el('a', { href: `tel:${b.contact.replace(/[^\d+]/g, '')}` }, b.contact)],
      ['Guests', String(b.guests)],
      ['Sent', sentAt(b.createdAt)],
      roomNames(b.rooms) && ['Extra rooms', roomNames(b.rooms), true],
      b.notes && ['Requests', b.notes, true],
    ])),
    el('div', { class: 'ticket-actions' },
      action('Confirm', 'confirmed', ''),
      action('Reject', 'rejected'),
      b.status !== 'pending' && action('Move to pending', 'pending'),
      el('button', { type: 'button', class: 'btn btn-small btn-quiet btn-delete', onclick: () => remove(b) }, 'Delete')));
}

function render() {
  $('tabs').replaceChildren(...TABS.map(([id, label]) => {
    const count = id === 'all' ? bookings.length : bookings.filter((b) => b.status === id).length;
    return el('button', { type: 'button', 'aria-pressed': String(tab === id), onclick: () => { tab = id; render(); } }, `${label} (${count})`);
  }));
  const query = $('search').value.trim().toLowerCase();
  const shown = bookings
    .filter((b) => (query ? `${b.code} ${b.name} ${b.contact}`.toLowerCase().includes(query) : tab === 'all' || b.status === tab))
    .sort((a, b) => (tab === 'confirmed' && !query ? a.checkIn.localeCompare(b.checkIn) : 0));
  const empty = query ? 'No booking matches that search.' : tab === 'all' ? 'No bookings yet.' : `No ${tab} bookings.`;
  $('list').replaceChildren(...(shown.length ? shown.map(ticket) : [el('p', { class: 'hint' }, empty)]));
}

$('login').addEventListener('submit', async (event) => {
  event.preventDefault();
  showError($('login-error'), '');
  const button = event.target.querySelector('button');
  button.disabled = true;
  try {
    await api('/api/admin/session', { method: 'POST', body: { username: $('username').value.trim(), password: $('password').value } });
    $('login').reset();
    await load();
  } catch (error) {
    showError($('login-error'), error.message);
  }
  button.disabled = false;
});
$('logout').addEventListener('click', async () => {
  await api('/api/admin/session', { method: 'DELETE' }).catch(() => {});
  signedOut('');
});
$('refresh').addEventListener('click', () => guarded(load));
$('search').addEventListener('input', render);

load().catch((error) => signedOut(error.status === 401 ? '' : error.message));
