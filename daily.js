import { CATALOG } from './catalog.js';
import { ROUNDS } from './engine.js';

/** The date of a challenge is shared worldwide, on Melbourne's calendar. */
export const GAME_TIME_ZONE = 'Australia/Melbourne';
export const DAILY_VERSION = 'daily-v1';
const DAY_MS = 86_400_000;
const EPOCH_MS = Date.parse('2026-12-09T00:00:00.000Z');
const MAX_CANDIDATES_PER_ROUND = 1500;

const dayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: GAME_TIME_ZONE,
  year: 'numeric', month: '2-digit', day: '2-digit',
});
const clockFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: GAME_TIME_ZONE,
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});
const labelFormatter = new Intl.DateTimeFormat('en-AU', {
  timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric',
});

const catalog = [...CATALOG].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const catalogById = new Map(catalog.map((item) => [item.id, item]));

function parts(formatter, value) {
  return Object.fromEntries(formatter.formatToParts(value)
    .filter(({ type }) => type !== 'literal')
    .map(({ type, value: part }) => [type, part]));
}

function asDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) throw new RangeError('Use a valid date.');
  return date;
}

function dayMilliseconds(key) {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) {
    throw new RangeError('Use a date key in YYYY-MM-DD format.');
  }
  const value = Date.parse(`${key}T00:00:00.000Z`);
  if (!Number.isFinite(value) || new Date(value).toISOString().slice(0, 10) !== key) {
    throw new RangeError('Use a real calendar date.');
  }
  return value;
}

/** Returns the current Melbourne calendar date, independent of device timezone. */
export function dateKey(now = new Date()) {
  const p = parts(dayFormatter, asDate(now));
  return `${p.year.padStart(4, '0')}-${p.month}-${p.day}`;
}

export function previousDateKey(key) {
  return new Date(dayMilliseconds(key) - DAY_MS).toISOString().slice(0, 10);
}

export function puzzleNumber(key) {
  return Math.round((dayMilliseconds(key) - EPOCH_MS) / DAY_MS) + 1;
}

export function formatDailyDate(key) {
  return labelFormatter.format(new Date(dayMilliseconds(key)));
}

/**
 * Finds midnight at the start of tomorrow in Melbourne, including the 23- and
 * 25-hour days when daylight saving changes. Midnight itself is unambiguous.
 */
export function nextResetAt(now = new Date()) {
  const date = asDate(now);
  const desiredWallTime = dayMilliseconds(dateKey(date)) + DAY_MS;
  let candidate = desiredWallTime - 10 * 60 * 60 * 1000;
  for (let pass = 0; pass < 4; pass += 1) {
    const p = parts(clockFormatter, new Date(candidate));
    const observedWallTime = Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}.000Z`);
    const correction = desiredWallTime - observedWallTime;
    if (correction === 0) return new Date(candidate);
    candidate += correction;
  }
  throw new Error('Could not calculate the next daily reset.');
}

function hash(text) {
  let result = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    result ^= text.charCodeAt(i);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

function randomSource(seed) {
  let value = hash(seed);
  return () => {
    value = (value + 0x6D2B79F5) >>> 0;
    let mixed = value;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function sample(pool, count, random) {
  const result = pool.slice();
  for (let i = 0; i < count; i += 1) {
    const pick = i + Math.floor(random() * (result.length - i));
    [result[i], result[pick]] = [result[pick], result[i]];
  }
  return result.slice(0, count);
}

/** Fast boolean check; it never changes a reference weight to create a puzzle. */
function hasExactSplit(items) {
  const total = items.reduce((sum, item) => sum + item.grams, 0);
  if (total % 2 !== 0) return false;
  const target = total / 2;
  for (let mask = 0; mask < 32; mask += 1) {
    let left = items[0].grams;
    for (let i = 1; i < 6; i += 1) {
      if (mask & (1 << (i - 1))) left += items[i].grams;
    }
    if (left === target) return true;
  }
  return false;
}

function worthwhile(items) {
  const weights = items.map((item) => item.grams);
  const total = weights.reduce((sum, grams) => sum + grams, 0);
  const biggest = Math.max(...weights);
  const smallest = Math.min(...weights);
  return new Set(items.map((item) => item.category || 'everyday')).size >= 2
    && biggest <= total / 2
    && biggest / smallest <= 30
    && biggest - smallest >= 250
    && hasExactSplit(items);
}

const titles = ['First impressions', 'Place all 6 objects to weigh', 'The final balance'];
const subtitles = [
  'A little instinct goes a long way.',
  'Small swaps can make a big difference.',
  'One last chance to find your balance.',
];

function makeRound(items, key, index) {
  return {
    id: `${DAILY_VERSION}:${key}:${index + 1}`,
    title: titles[index],
    subtitle: subtitles[index],
    items: items.map((item) => ({ ...item })),
  };
}

function buildRounds(key, seed) {
  const random = randomSource(seed);
  const used = new Set();
  const rounds = [];
  for (let index = 0; index < 3; index += 1) {
    const available = catalog.filter((item) => !used.has(item.id));
    let chosen = null;
    if (available.length >= 6) {
      for (let attempt = 0; attempt < MAX_CANDIDATES_PER_ROUND; attempt += 1) {
        const items = sample(available, 6, random);
        if (worthwhile(items)) { chosen = items; break; }
      }
    }
    if (!chosen) {
      // A complete known-good daily replaces a partial generation. This keeps
      // all eighteen items distinct even if a future catalog change is sparse.
      const fallbacks = sample(ROUNDS, ROUNDS.length, random);
      const safeRounds = fallbacks.map((round, i) => {
        const items = round.items.map((item) => {
          const catalogItem = catalogById.get(item.id);
          return catalogItem?.grams === item.grams ? catalogItem : { ...item, category: 'everyday' };
        });
        return makeRound(sample(items, 6, random), key, i);
      });
      return { rounds: safeRounds, generation: 'fallback' };
    }
    for (const item of chosen) used.add(item.id);
    rounds.push(makeRound(chosen, key, index));
  }
  return { rounds, generation: 'seeded' };
}

/** Same version + date = the same three puzzles, on every device and visit. */
export function generateDaily(key = dateKey()) {
  dayMilliseconds(key);
  const generated = buildRounds(key, `${DAILY_VERSION}|daily|${key}`);
  return { key, number: puzzleNumber(key), version: DAILY_VERSION, ...generated };
}

/** Practice has a separate seed space and never reads or writes daily progress. */
export function createPractice(seed = Date.now()) {
  const key = `practice-${String(seed)}`;
  const generated = buildRounds(key, `${DAILY_VERSION}|practice|${String(seed)}`);
  return { key, number: null, version: DAILY_VERSION, ...generated };
}
