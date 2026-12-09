/**
 * Tiltally puzzle data and pure scoring helpers.
 * All masses below are fictional, illustrative demo values, not measured specimens.
 */

export const BALANCE_TOLERANCE = 0.04;
export const MAX_WEIGHINGS = 3;
export const WEIGHT_NOTE = 'Prototype: illustrative demo weights, not measured objects.';

const rounds = [
  {
    id: 'everyday-mix',
    title: 'The everyday mix',
    subtitle: 'A little instinct goes a long way.',
    items: [
      { id: 'watermelon', name: 'Watermelon', detail: 'One whole melon', grams: 3000, art: 'watermelon' },
      { id: 'water', name: 'Water bottle', detail: 'A large, full bottle', grams: 2000, art: 'water' },
      { id: 'laptop', name: 'Laptop', detail: 'An everyday laptop', grams: 1600, art: 'laptop' },
      { id: 'console', name: 'Handheld console', detail: 'Controllers attached', grams: 500, art: 'console' },
      { id: 'brick', name: 'House brick', detail: 'One solid brick', grams: 2200, art: 'brick' },
      { id: 'pan', name: 'Frying pan', detail: 'A sturdy metal pan', grams: 1700, art: 'pan' },
    ],
  },
  {
    id: 'shelf-shuffle',
    title: 'The shelf shuffle',
    subtitle: 'Small things can make a big difference.',
    items: [
      { id: 'pineapple', name: 'Pineapple', detail: 'Leaves and all', grams: 1200, art: 'pineapple' },
      { id: 'book', name: 'Hardback book', detail: 'A chunky good read', grams: 600, art: 'book' },
      { id: 'headphones', name: 'Headphones', detail: 'An over-ear pair', grams: 250, art: 'headphones' },
      { id: 'sneaker', name: 'Trainer', detail: 'Just one shoe', grams: 450, art: 'sneaker' },
      { id: 'camera', name: 'Camera', detail: 'Body and lens', grams: 650, art: 'camera' },
      { id: 'plant', name: 'Potted plant', detail: 'Pot and soil included', grams: 950, art: 'plant' },
    ],
  },
  {
    id: 'heavy-lifting',
    title: 'The heavy lifting',
    subtitle: 'Give the little things some credit.',
    items: [
      { id: 'kettle', name: 'Kettle', detail: 'Empty and unplugged', grams: 1200, art: 'kettle' },
      { id: 'toaster', name: 'Toaster', detail: 'Ready for breakfast', grams: 1500, art: 'toaster' },
      { id: 'bowling', name: 'Bowling ball', detail: 'Ready to roll', grams: 6000, art: 'bowling' },
      { id: 'backpack', name: 'Backpack', detail: 'Packed for the day', grams: 2500, art: 'backpack' },
      { id: 'dumbbell', name: 'Dumbbell', detail: 'One solid weight', grams: 4000, art: 'dumbbell' },
      { id: 'milk', name: 'Milk carton', detail: 'A large, full carton', grams: 2200, art: 'milk' },
    ],
  },
];

export const ROUNDS = Object.freeze(rounds.map((round) => Object.freeze({
  ...round,
  items: Object.freeze(round.items.map((item) => Object.freeze(item))),
})));

function checkItems(items) {
  if (!Array.isArray(items) || items.length < 2) {
    throw new TypeError('A balance puzzle needs at least two objects.');
  }
  const ids = new Set();
  for (const item of items) {
    if (!item || typeof item.id !== 'string' || !item.id || ids.has(item.id)) {
      throw new TypeError('Every object needs a unique nonempty id.');
    }
    if (!Number.isFinite(item.grams) || item.grams <= 0) {
      throw new TypeError('Every object needs a positive finite demo weight.');
    }
    ids.add(item.id);
  }
}

function canonicalSignature(items, placements) {
  const entries = items.map(({ id }) => [id, placements[id] === 'left' ? 'L' : placements[id] === 'right' ? 'R' : '_'])
    .sort(([a], [b]) => a.localeCompare(b));
  const forward = JSON.stringify(entries);
  const mirrored = JSON.stringify(entries.map(([id, side]) => [id, side === 'L' ? 'R' : side === 'R' ? 'L' : '_']));
  return forward < mirrored ? forward : mirrored;
}

/**
 * Evaluate one arrangement without mutating its input.
 * imbalance = absolute pan difference / total mass of all puzzle objects.
 * A result within 4% counts as balanced. A perfect 100 requires an exact match.
 * A mirrored arrangement has the same signature and therefore provides no new test.
 * heavier is 'left', 'right', or null for an exact balance.
 */
export function evaluate(items, placements = {}) {
  checkItems(items);
  const assigned = placements && typeof placements === 'object' ? placements : {};
  let leftGrams = 0;
  let rightGrams = 0;
  let missing = 0;
  let leftCount = 0;
  let rightCount = 0;
  let totalGrams = 0;

  for (const item of items) {
    totalGrams += item.grams;
    if (assigned[item.id] === 'left') {
      leftGrams += item.grams;
      leftCount += 1;
    } else if (assigned[item.id] === 'right') {
      rightGrams += item.grams;
      rightCount += 1;
    } else {
      missing += 1;
    }
  }

  const valid = missing === 0 && leftCount > 0 && rightCount > 0;
  const gapGrams = Math.abs(leftGrams - rightGrams);
  const imbalance = gapGrams / totalGrams;
  const score = !valid ? 0 : gapGrams === 0 ? 100 : Math.min(99, Math.max(0, Math.round(100 * (1 - imbalance))));

  return {
    valid,
    reason: missing > 0
      ? `Place all six objects on the scales. ${missing} ${missing === 1 ? 'is' : 'are'} still on the shelf.`
      : !valid ? 'Put at least one object on each side.' : '',
    leftGrams,
    rightGrams,
    totalGrams,
    gapGrams,
    imbalance,
    score,
    balanced: valid && imbalance <= BALANCE_TOLERANCE + Number.EPSILON,
    heavier: leftGrams === rightGrams ? null : leftGrams > rightGrams ? 'left' : 'right',
    signature: canonicalSignature(items, assigned),
  };
}

/** Exhaustively find an optimal split, visiting each mirrored pair only once. */
export function bestPartition(items) {
  checkItems(items);
  if (items.length > 20) {
    throw new RangeError('The prototype solver supports up to 20 objects.');
  }
  let best = null;
  const combinations = 2 ** (items.length - 1);
  for (let mask = 0; mask < combinations; mask += 1) {
    const placements = { [items[0].id]: 'left' };
    for (let index = 1; index < items.length; index += 1) {
      placements[items[index].id] = (mask & (1 << (index - 1))) ? 'left' : 'right';
    }
    const result = evaluate(items, placements);
    if (!result.valid) continue;
    if (!best || result.gapGrams < best.gapGrams) best = { ...result, placements };
    if (best.gapGrams === 0) break;
  }
  return best;
}
