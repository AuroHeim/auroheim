import { DOWNPAYMENT, FACEBOOK_URL, HOLD_HOURS, peso } from './catalog.js';
import { $, api, dateRange, el, facts, roomNames, showError } from './ui.js';

const facebook = (label) => el('a', { class: 'btn', href: FACEBOOK_URL, target: '_blank', rel: 'noopener' }, label);
const step = (title, text) => el('li', {}, el('strong', {}, title), ` ${text}`);

const STATUS = {
  pending: {
    label: 'Waiting for downpayment',
    title: 'Your booking is on hold',
    lead: 'We’re holding these dates while you send the downpayment.',
    next: () => [
      el('h2', {}, 'What to do next'),
      el('ol', { class: 'steps' },
        step('Keep your booking code.', 'Copy it or take a screenshot. You can come back to this page with it.'),
        step('Send us the code on Facebook.', 'We’ll check your dates and give you payment instructions.'),
        step(`Pay the ${peso(DOWNPAYMENT)} downpayment within ${HOLD_HOURS} hours.`, 'Your date isn’t locked in until we receive it.')),
      facebook('Message us on Facebook'),
    ],
  },
  confirmed: {
    label: 'Confirmed',
    title: 'Your booking is confirmed',
    lead: 'These dates are yours. See you at AuroHeim.',
    next: () => [el('h2', {}, 'Need to change something?'), el('p', { class: 'hint' }, 'Message us with your booking code.'), el('br'), facebook('Message us on Facebook')],
  },
  rejected: {
    label: 'Not accepted',
    title: 'This booking didn’t go through',
    lead: 'We released these dates, so nothing is reserved under this code.',
    next: () => [
      el('h2', {}, 'What you can do'),
      el('p', { class: 'hint' }, 'Choose another date, or message us if you think this is a mistake.'), el('br'),
      el('div', { class: 'actions' }, el('a', { class: 'btn', href: '/booking' }, 'Choose another date'), el('a', { class: 'btn btn-quiet', href: FACEBOOK_URL, target: '_blank', rel: 'noopener' }, 'Message us on Facebook')),
    ],
  },
};

function copyButton(code) {
  return el('button', {
    type: 'button', class: 'btn btn-small btn-quiet',
    onclick: async ({ currentTarget: button }) => {
      try {
        await navigator.clipboard.writeText(code);
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Select the code to copy it';
      }
      setTimeout(() => { button.textContent = 'Copy code'; }, 2500);
    },
  }, 'Copy code');
}

function show(booking, isNew) {
  const status = STATUS[booking.status] || STATUS.pending;
  $('track-title').textContent = isNew && booking.status === 'pending' ? 'Request received' : status.title;
  $('track-lead').textContent = status.lead;
  $('result').className = 'result';
  $('result').replaceChildren(
    el('div', { class: 'code-line' }, el('span', { class: 'code' }, booking.code), copyButton(booking.code), el('span', { class: `status status-${booking.status}` }, status.label)),
    el('div', { class: 'split' },
      el('div', {}, ...status.next()),
      el('div', {}, el('dl', { class: 'facts' }, facts([
        ['Package', booking.packageName],
        [booking.checkOut > booking.checkIn ? 'Dates' : 'Date', dateRange(booking)],
        booking.checkOut > booking.checkIn && ['Nights', String(booking.nights)],
        roomNames(booking.rooms) && ['Extra rooms', roomNames(booking.rooms)],
        ['Total', peso(booking.total)],
      ])))));
  $('result').hidden = false;
  $('track-form').hidden = true;
  $('track-title').focus();
}

async function lookUp(code, isNew = false) {
  showError($('track-error'), '');
  try {
    const { booking } = await api(`/api/booking?code=${encodeURIComponent(code)}`);
    history.replaceState(null, '', `/track?code=${encodeURIComponent(booking.code)}`);
    show(booking, isNew);
  } catch (error) {
    $('code').value = code;
    showError($('track-error'), error.message);
    $('code').focus();
  }
}

$('track-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const code = $('code').value.trim().toUpperCase();
  if (code) lookUp(code);
  else showError($('track-error'), 'Enter your booking code.');
});

const query = new URLSearchParams(location.search);
if (query.get('code')) lookUp(query.get('code').trim().toUpperCase(), query.has('new'));
