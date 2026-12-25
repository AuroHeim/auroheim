// Shared by the booking, tracking and admin pages.
import { ROOMS } from './catalog.js';

export const $ = (id) => document.getElementById(id);

/** Builds an element. Text always goes in as text, so guest input can never run as code. */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'class') node.className = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
  return node;
}

export const facts = (rows) => rows.filter(Boolean).map(([term, value, wide]) => el('div', { class: wide ? 'wide' : null }, el('dt', {}, term), el('dd', {}, value)));

export function showError(node, message) {
  node.textContent = message || '';
  node.hidden = !message;
}

/** Calls the API and returns its JSON. Throws an Error carrying `status` and field `errors`. */
export async function api(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw Object.assign(new Error('We couldn’t reach the server. Check your connection and try again.'), { status: 0 });
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error || 'Something went wrong. Please try again.'), { status: response.status, errors: data.errors });
  return data;
}

const format = (options) => {
  const formatter = new Intl.DateTimeFormat('en-PH', { ...options, timeZone: 'UTC' });
  return (date) => formatter.format(new Date(`${date}T00:00:00Z`));
};
export const longDate = format({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
export const shortDate = format({ weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
export const monthName = format({ month: 'long', year: 'numeric' });

export const dateRange = ({ checkIn, checkOut }) => (checkOut > checkIn ? `${shortDate(checkIn)} to ${shortDate(checkOut)}` : shortDate(checkIn));
export const roomNames = (rooms = {}) =>
  ROOMS.filter((r) => rooms[r.id]).map((r) => (rooms[r.id] > 1 ? `${r.name} × ${rooms[r.id]}` : r.name)).join(', ');
