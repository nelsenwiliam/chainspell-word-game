// Every tuning number and colour in one place. The stage is a fixed 1280x720 logical
// area; render.js scales it to the window, so no rule below depends on the screen size.

export const GRID_SIZE = 5;
export const GRID_CELLS = GRID_SIZE * GRID_SIZE;

/** Seconds on the clock for one round. */
export const ROUND_SECONDS = 120;
/** A word must be at least this many letters. */
export const MIN_WORD = 3;
/** The most letters a word in the dictionary has. */
export const MAX_WORD = 8;
/** The grid must hold at least this many vowels, so words are always possible. */
export const MIN_VOWELS = 6;
/** Combo multiplier caps here, however long the chain runs. */
export const MAX_MULTIPLIER = 8;
/** How many times grid generation retries before it keeps the best grid it found. */
export const GRID_TRIES = 60;

export const VOWELS = 'AEIOU';
export const LETTER_FREQ =
  'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTTUUUUVVWWXYYZ';

export const PALETTE = {
  backdrop: '#241a12',
  panel: '#2b1f14',
  gold: '#f2c94c',
  orange: '#e8862e',
  ink: '#2b1408',
  cream: '#fff3d6',
  green: '#8fe388',
  red: '#ff9a8a',
};

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'chainspell.best';
