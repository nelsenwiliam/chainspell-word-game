// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh grid, steered by a simple autopilot (search the grid for a word
// that obeys the chain rule, spell it, repeat), so every frame is what a short game
// really looks like and the same seed always gives the same frame.
import { findWords } from './grid.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Pick a word to spell next: 4-6 letters when one exists, else the longest found. */
function chooseWord(candidates, usedWords) {
  const fresh = candidates.filter((c) => !usedWords.has(c.word));
  if (fresh.length === 0) return null;
  const mid = fresh.filter((c) => c.word.length >= 4 && c.word.length <= 6);
  const pool = mid.length > 0 ? mid : fresh;
  pool.sort((a, b) => b.word.length - a.word.length || (a.word < b.word ? -1 : 1));
  return pool[0];
}

/** Spell `count` chained words on `state`, stopping when the chain runs dry. */
function playWords(state, count) {
  const used = new Set(state.found.map((e) => e.word.toLowerCase()));
  for (let i = 0; i < count; i++) {
    const candidates = findWords(state.letters, state.chainLetter);
    const pick = chooseWord(candidates, used);
    if (pick === null) break;
    const ok = state.submitPath(pick.path);
    if (!ok) break;
    used.add(pick.word);
  }
}

/**
 * Set `state` to the named scene (start, play or end; any other name is start).
 * Returns the screen to show.
 */
export function stageShot(name, state) {
  state.reset();
  if (name !== 'play' && name !== 'end') {
    state.screen = SCREEN_TITLE;
    return SCREEN_TITLE;
  }
  if (name === 'play') {
    playWords(state, 3);
    state.timeLeft = 87;
    state.screen = SCREEN_PLAY;
    // A fourth word half-spelled, so the shot shows the word in progress too.
    const candidates = findWords(state.letters, state.chainLetter);
    const pick = chooseWord(candidates, new Set(state.found.map((e) => e.word.toLowerCase())));
    if (pick !== null) {
      for (const cell of pick.path.slice(0, 3)) state.pickCell(cell);
      state.feedback = `Nice! ${state.found[state.found.length - 1].word} scored — keep the chain going!`;
      state.feedbackKind = 'good';
    }
    return SCREEN_PLAY;
  }
  playWords(state, 14);
  state.timeLeft = 0;
  state.screen = SCREEN_OVER;
  if (state.score > state.best) state.best = state.score;
  return SCREEN_OVER;
}
