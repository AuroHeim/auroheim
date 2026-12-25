// Where bookings live: Upstash Redis on Vercel, plain memory when running locally.
import { randomUUID } from 'node:crypto';
import { Redis } from '@upstash/redis';

const BOOKINGS = 'auroheim:bookings';
const LOCK = 'auroheim:lock';
const LOCK_MS = 10_000;

export class StoreNotConfigured extends Error {}

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;

// Local preview only. On Vercel, memory is wiped between requests, so a missing
// database has to be an error there and never a silently lost booking.
const memory = { bookings: new Map(), hits: new Map(), queue: Promise.resolve() };
function useMemory() {
  if (process.env.VERCEL) throw new StoreNotConfigured('No Redis database is connected to this project. See README.md, step 2.');
  return memory;
}

export async function allBookings() {
  if (!redis) return [...useMemory().bookings.values()].map((b) => structuredClone(b));
  return Object.values((await redis.hgetall(BOOKINGS)) || {});
}

export async function getBooking(code) {
  if (!redis) return structuredClone(useMemory().bookings.get(code)) || null;
  return redis.hget(BOOKINGS, code);
}

export async function saveBooking(booking) {
  if (!redis) useMemory().bookings.set(booking.code, structuredClone(booking));
  else await redis.hset(BOOKINGS, { [booking.code]: booking });
}

export async function deleteBooking(code) {
  if (!redis) return useMemory().bookings.delete(code);
  return (await redis.hdel(BOOKINGS, code)) > 0;
}

/** Counts a call and returns the running total for this window. */
export async function hit(name, seconds) {
  if (!redis) {
    const { hits } = useMemory();
    const now = Date.now();
    const entry = hits.get(name);
    const next = entry && entry.until > now ? { ...entry, count: entry.count + 1 } : { count: 1, until: now + seconds * 1000 };
    hits.set(name, next);
    return next.count;
  }
  const key = `auroheim:hits:${name}`;
  const [, count] = await redis.multi().set(key, 0, { ex: seconds, nx: true }).incr(key).exec();
  return count;
}

/**
 * Runs `work` while no other request can change bookings. This is what stops two
 * guests who press "Send" at the same moment from both getting the same date.
 */
export async function withLock(work) {
  if (!redis) {
    const store = useMemory();
    const run = store.queue.then(work);
    store.queue = run.catch(() => {});
    return run;
  }
  const id = randomUUID();
  const giveUp = Date.now() + 5000;
  while (!(await redis.set(LOCK, id, { nx: true, px: LOCK_MS }))) {
    if (Date.now() > giveUp) throw new Error('Timed out waiting for the booking lock.');
    await new Promise((resolve) => setTimeout(resolve, 60 + Math.random() * 90));
  }
  try {
    return await work();
  } finally {
    await redis.eval("if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) end return 0", [LOCK], [id]);
  }
}
