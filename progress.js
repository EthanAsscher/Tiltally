import { CATALOG } from './catalog.js';
import { evaluate, MAX_WEIGHINGS } from './engine.js';
import { dateKey, previousDateKey, puzzleNumber } from './daily.js';

export const PROGRESS_KEY = 'balance-progress-v1';
const catalog = new Map(CATALOG.map((item) => [item.id, item]));
const roundTitles = ['First impressions', 'Place all 6 objects to weigh', 'The final balance'];
const roundSubtitles = [
  'A little instinct goes a long way.',
  'Small swaps can make a big difference.',
  'One last chance to find your balance.',
];
const phases = new Set(['arrange', 'feedback', 'weighing', 'revealed', 'finished']);
const plain = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
const integerBetween = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const blank = () => ({ schema: 1, runs: {}, completions: {} });

function realDateKey(key) {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const milliseconds = Date.parse(`${key}T00:00:00Z`);
  return Number.isFinite(milliseconds) && new Date(milliseconds).toISOString().slice(0, 10) === key;
}

function isoTime(value) {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) return null;
  return new Date(value).toISOString();
}

function startTime(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return value;
  return isoTime(value);
}

function cleanPuzzle(raw, expectedKey) {
  if (!plain(raw) || !realDateKey(expectedKey) || raw.key !== expectedKey
      || typeof raw.version !== 'string' || !/^[a-zA-Z0-9._-]{1,80}$/.test(raw.version)
      || !Array.isArray(raw.rounds) || raw.rounds.length !== 3) return null;
  const seen = new Set();
  const rounds = [];
  for (let index = 0; index < raw.rounds.length; index += 1) {
    const round = raw.rounds[index];
    if (!plain(round) || !Array.isArray(round.items) || round.items.length !== 6) return null;
    const items = [];
    for (const stored of round.items) {
      if (!plain(stored) || typeof stored.id !== 'string' || !catalog.has(stored.id)
          || seen.has(stored.id) || !Number.isFinite(stored.grams)
          || stored.grams <= 0 || stored.grams > 100_000) return null;
      seen.add(stored.id);
      // Keep the weight used when this run started. Everything that could reach
      // markup comes from our catalog, not arbitrary strings in local storage.
      items.push({ ...catalog.get(stored.id), grams: stored.grams });
    }
    rounds.push({
      id: `${raw.version}:${expectedKey}:${index + 1}`,
      title: roundTitles[index], subtitle: roundSubtitles[index], items,
    });
  }
  return {
    key: expectedKey, number: puzzleNumber(expectedKey), version: raw.version,
    rounds, generation: raw.generation === 'fallback' ? 'fallback' : 'seeded',
  };
}

function cleanPlacements(raw, items) {
  if (!plain(raw)) return null;
  const allowed = new Set(items.map((item) => item.id));
  const placements = {};
  for (const [id, side] of Object.entries(raw)) {
    if (!allowed.has(id) || !['left', 'right', null].includes(side)) return null;
    if (side !== null) placements[id] = side;
  }
  return placements;
}

function cleanResults(raw, key, rounds = null) {
  if (!Array.isArray(raw) || raw.length > 3) return null;
  const results = [];
  for (let index = 0; index < raw.length; index += 1) {
    const result = raw[index];
    if (!plain(result) || !integerBetween(result.score, 0, 100)
        || !integerBetween(result.attempts, 1, MAX_WEIGHINGS)
        || typeof result.balanced !== 'boolean' || typeof result.exact !== 'boolean'
        || result.exact !== (result.score === 100)
        || (result.exact && !result.balanced)
        || (result.balanced && result.score < 96)) return null;
    let roundId = rounds?.[index]?.id;
    if (roundId) {
      if (result.roundId !== roundId) return null;
    } else {
      const match = typeof result.roundId === 'string'
        ? result.roundId.match(/^([a-zA-Z0-9._-]{1,80}):(\d{4}-\d{2}-\d{2}):([123])$/) : null;
      if (!match || match[2] !== key || Number(match[3]) !== index + 1) return null;
      roundId = result.roundId;
    }
    results.push({
      roundId, title: roundTitles[index], score: result.score,
      attempts: result.attempts, balanced: result.balanced, exact: result.exact,
    });
  }
  return results;
}

function cleanCompletion(raw, expectedKey) {
  if (!plain(raw) || !realDateKey(expectedKey) || raw.key !== expectedKey) return null;
  const results = cleanResults(raw.results, expectedKey);
  const completedAt = isoTime(raw.completedAt);
  if (!results || results.length !== 3 || !completedAt) return null;
  return {
    key: expectedKey, number: puzzleNumber(expectedKey),
    score: results.reduce((sum, result) => sum + result.score, 0),
    tries: results.reduce((sum, result) => sum + result.attempts, 0),
    exact: results.filter((result) => result.exact).length,
    results, completedAt,
  };
}

/** Rebuild calculated values rather than trusting stored scores or best pointers. */
export function restoreRun(saved, expectedKey) {
  try {
    if (!plain(saved) || !phases.has(saved.phase)
        || !integerBetween(saved.roundIndex, 0, 2)) return null;
    const puzzle = cleanPuzzle(saved.puzzle, expectedKey);
    if (!puzzle) return null;
    const index = saved.roundIndex;
    const items = puzzle.rounds[index].items;
    let placements = cleanPlacements(saved.placements, items);
    if (!placements || !Array.isArray(saved.attempts) || saved.attempts.length > MAX_WEIGHINGS) return null;
    const signatures = new Set();
    const attempts = [];
    for (const stored of saved.attempts) {
      const attemptPlacements = cleanPlacements(stored?.placements, items);
      if (!attemptPlacements) return null;
      const result = evaluate(items, attemptPlacements);
      if (!result.valid || signatures.has(result.signature)) return null;
      signatures.add(result.signature);
      attempts.push({ ...result, placements: attemptPlacements });
    }
    const results = cleanResults(saved.results, expectedKey, puzzle.rounds);
    if (!results) return null;
    let best = null;
    for (const attempt of attempts) {
      if (!best || attempt.score > best.score
          || (attempt.score === best.score && attempt.gapGrams < best.gapGrams)) best = attempt;
    }

    const finished = saved.phase === 'finished';
    const revealed = saved.phase === 'revealed';
    const expectedResults = finished ? 3 : index + (revealed ? 1 : 0);
    if (results.length !== expectedResults || (finished && index !== 2)) return null;
    if (['feedback', 'weighing', 'revealed'].includes(saved.phase) && !attempts.length) return null;
    if (['arrange', 'feedback'].includes(saved.phase)
        && (attempts.length >= MAX_WEIGHINGS || attempts.some((attempt) => attempt.balanced))) return null;

    if (saved.phase === 'weighing') {
      // The attempt was consumed on commit. Preserve that fact across refresh,
      // including its exact arrangement; the app will finish the animation.
      placements = { ...attempts.at(-1).placements };
    }
    if ((revealed || finished) && best) {
      placements = { ...best.placements };
      results[index] = {
        roundId: puzzle.rounds[index].id, title: roundTitles[index],
        score: best.score, attempts: attempts.length,
        balanced: best.balanced, exact: best.gapGrams === 0,
      };
    }
    const startedAt = startTime(saved.startedAt);
    if (startedAt === null) return null;
    return {
      mode: 'daily', puzzle, roundIndex: index, phase: saved.phase,
      placements, attempts, best, results, showingSolution: false, startedAt,
    };
  } catch {
    return null;
  }
}

/**
 * Compare a live daily state with a run already validated by restoreRun().
 * Committed progress wins across tabs; arranging the same attempts does not.
 */
export function shouldAdoptRun(localState, savedState) {
  if (![localState, savedState].every((state) => plain(state)
      && state.mode === 'daily' && realDateKey(state.puzzle?.key)
      && integerBetween(state.roundIndex, 0, 2)
      && Array.isArray(state.attempts) && state.attempts.length <= MAX_WEIGHINGS
      && Array.isArray(state.results) && state.results.length <= 3)
      || localState.puzzle.key !== savedState.puzzle.key) return false;

  // Attempts restart at zero when moving to a later round.
  if (savedState.roundIndex !== localState.roundIndex) {
    return savedState.roundIndex > localState.roundIndex;
  }
  // Within one round, an older save must never undo a consumed weighing,
  // even if it has already revealed a different, shorter attempt history.
  if (savedState.attempts.length !== localState.attempts.length) {
    return savedState.attempts.length > localState.attempts.length;
  }
  // A completed result proves that an otherwise identical pending weighing
  // has settled. Phase alone does not: feedback can validly become arrange.
  if (savedState.results.length !== localState.results.length) {
    return savedState.results.length > localState.results.length;
  }
  // Concurrent guesses can consume the same attempt number. The latest
  // stored committed history wins; untouched placement edits stay local.
  return savedState.attempts.some((attempt, index) =>
    attempt.signature !== localState.attempts[index].signature);
}

function saveFields(state) {
  return {
    puzzle: state.puzzle, roundIndex: state.roundIndex, phase: state.phase,
    placements: { ...state.placements },
    attempts: state.attempts.map((attempt) => ({ placements: { ...attempt.placements } })),
    results: state.results.map((result) => ({ ...result })),
    startedAt: state.startedAt,
  };
}

/** A compact, canonical JSON-safe save. UI-only solution previews never count. */
export function serializeRun(state) {
  try {
    if (!plain(state) || state.mode === 'practice' || !realDateKey(state.puzzle?.key)
        || !Array.isArray(state.attempts) || !Array.isArray(state.results)) return null;
    const raw = saveFields(state);
    if (['revealed', 'finished'].includes(state.phase) && state.best?.placements) {
      raw.placements = { ...state.best.placements };
    }
    const clean = restoreRun(raw, state.puzzle.key);
    return clean ? saveFields(clean) : null;
  } catch {
    return null;
  }
}

function cleanProgress(raw) {
  if (!plain(raw) || raw.schema !== 1 || !plain(raw.runs) || !plain(raw.completions)) return null;
  const progress = blank();
  for (const [key, saved] of Object.entries(raw.runs)) {
    if (!realDateKey(key)) continue;
    const restored = restoreRun(saved, key);
    if (restored) progress.runs[key] = saveFields(restored);
  }
  for (const [key, record] of Object.entries(raw.completions)) {
    const clean = cleanCompletion(record, key);
    if (clean) progress.completions[key] = clean;
  }
  return progress;
}

export function readProgress(storage) {
  try {
    const raw = storage?.getItem(PROGRESS_KEY);
    return raw ? cleanProgress(JSON.parse(raw)) || blank() : blank();
  } catch {
    return blank();
  }
}

export function writeProgress(storage, progress) {
  try {
    const clean = cleanProgress(progress);
    if (!clean || !storage || typeof storage.setItem !== 'function') return false;
    storage.setItem(PROGRESS_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

/** Mutates only the first valid completion for a real daily date. */
export function recordCompletion(progress, puzzle, results, nowISO = new Date().toISOString()) {
  if (!plain(progress) || !realDateKey(puzzle?.key) || puzzle.number === null) {
    return { record: null, added: false };
  }
  const key = puzzle.key;
  const cleanPuzzleValue = cleanPuzzle(puzzle, key);
  if (!cleanPuzzleValue) return { record: null, added: false };
  if (!plain(progress.completions)) progress.completions = {};
  const existing = cleanCompletion(progress.completions[key], key);
  if (existing) {
    progress.completions[key] = existing;
    return { record: existing, added: false };
  }
  const cleanResultsValue = cleanResults(results, key, cleanPuzzleValue.rounds);
  const completedAt = isoTime(nowISO);
  if (!cleanResultsValue || cleanResultsValue.length !== 3 || !completedAt) return { record: null, added: false };
  const record = cleanCompletion({ key, results: cleanResultsValue, completedAt }, key);
  progress.completions[key] = record;
  return { record, added: true };
}

export function getStats(progress, todayKey = dateKey()) {
  const today = realDateKey(todayKey) ? todayKey : dateKey();
  const records = Object.entries(plain(progress?.completions) ? progress.completions : {})
    .map(([key, record]) => cleanCompletion(record, key)).filter(Boolean)
    .sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
  const completed = new Set(records.map((record) => record.key));
  const todayComplete = completed.has(today);
  let cursor = todayComplete ? today : previousDateKey(today);
  let currentStreak = 0;
  while (completed.has(cursor)) {
    currentStreak += 1;
    cursor = previousDateKey(cursor);
  }
  let bestStreak = 0;
  let streak = 0;
  let previous = null;
  for (const record of records) {
    streak = previous === previousDateKey(record.key) ? streak + 1 : 1;
    bestStreak = Math.max(bestStreak, streak);
    previous = record.key;
  }
  const played = records.length;
  return {
    played, currentStreak, bestStreak,
    average: played ? Math.round(records.reduce((sum, record) => sum + record.score, 0) / played) : 0,
    bestScore: played ? Math.max(...records.map((record) => record.score)) : 0,
    todayComplete,
  };
}
