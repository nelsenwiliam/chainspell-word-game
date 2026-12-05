// The letter grid: seeded generation, adjacency, and the word search the screenshot
// autopilot uses to play real words forward from a fresh grid.
import { GRID_CELLS, GRID_SIZE, GRID_TRIES, LETTER_FREQ, MAX_WORD, MIN_VOWELS, VOWELS } from './config.js';
import { PREFIXES, WORD_SET } from './words.js';

/** A small seeded random number generator (mulberry32): the same seed, the same grid. */
export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The 8 neighbours of a cell (row, col), inside the grid. */
export function neighbours(index) {
  const row = Math.floor(index / GRID_SIZE);
  const col = index % GRID_SIZE;
  const out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE) out.push(r * GRID_SIZE + c);
    }
  }
  return out;
}

/** One random grid: frequency-weighted letters, with enough vowels to spell with. */
function dealGrid(random) {
  const letters = [];
  for (let i = 0; i < GRID_CELLS; i++) {
    letters.push(LETTER_FREQ[Math.floor(random() * LETTER_FREQ.length)]);
  }
  let vowels = letters.filter((ch) => VOWELS.includes(ch)).length;
  let guard = 0;
  while (vowels < MIN_VOWELS && guard < 40) {
    const i = Math.floor(random() * GRID_CELLS);
    if (!VOWELS.includes(letters[i])) {
      letters[i] = VOWELS[Math.floor(random() * VOWELS.length)];
      vowels++;
    }
    guard++;
  }
  return letters;
}

/**
 * Every word of the dictionary the grid can spell, as paths of cell indexes, in the
 * order the depth-first search finds them. `startLetter` limits the first letter
 * (the chain rule); null means any first letter.
 */
export function findWords(letters, startLetter) {
  const found = [];
  const used = new Array(GRID_CELLS).fill(false);
  const path = [];
  function walk(index, word) {
    used[index] = true;
    path.push(index);
    const next = word + letters[index].toLowerCase();
    if (next.length >= 3 && WORD_SET.has(next)) found.push({ word: next, path: [...path] });
    if (next.length < MAX_WORD && PREFIXES.has(next)) {
      for (const n of neighbours(index)) if (!used[n]) walk(n, next);
    }
    path.pop();
    used[index] = false;
  }
  for (let i = 0; i < GRID_CELLS; i++) {
    if (startLetter !== null && letters[i] !== startLetter) continue;
    walk(i, '');
  }
  return found;
}

/**
 * A grid with plenty of words to find: deal up to GRID_TRIES grids and keep the one
 * with the most spellable words, so a round never starts on a dead board.
 */
export function createGrid(random) {
  let best = null;
  let bestCount = -1;
  for (let t = 0; t < GRID_TRIES; t++) {
    const letters = dealGrid(random);
    const count = findWords(letters, null).length;
    if (count > bestCount) {
      bestCount = count;
      best = letters;
      if (count >= 40) break;
    }
  }
  return { letters: best, wordCount: bestCount };
}
