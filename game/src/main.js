// Boot and the one loop: the game moves between three screens (title, play, end),
// the clock ticks only while playing, and every word is checked against the chain
// rule and the dictionary before it scores.
//
// ?seed=N fixes the grid. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, MAX_MULTIPLIER, MIN_WORD, ROUND_SECONDS } from './config.js';
import { createGrid, createRandom, neighbours } from './grid.js';
import { isWord } from './words.js';
import { ACTION_BACKSPACE, ACTION_CLEAR, ACTION_SUBMIT, createInput } from './input.js';
import { createAudio } from './audio.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const renderer = createRenderer();
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

/** The whole game state, with the rules as methods so the shots can play them too. */
const state = {
  screen: SCREEN_TITLE,
  letters: [],
  picked: [],
  found: [],
  score: 0,
  multiplier: 1,
  chainLetter: null,
  chainStreak: 0,
  longestChain: 0,
  timeLeft: ROUND_SECONDS,
  feedback: 'Spell a word on the grid!',
  feedbackKind: '',
  best: readBest(),

  reset() {
    const grid = createGrid(createRandom(seed));
    this.letters = grid.letters;
    this.picked = [];
    this.found = [];
    this.score = 0;
    this.multiplier = 1;
    this.chainLetter = null;
    this.chainStreak = 0;
    this.longestChain = 0;
    this.timeLeft = ROUND_SECONDS;
    this.feedback = 'Spell a word on the grid!';
    this.feedbackKind = '';
  },

  /** Pick a cell: it must touch the last picked cell (or be the first pick). */
  pickCell(index) {
    if (this.screen !== SCREEN_PLAY) return false;
    if (this.picked.includes(index)) return false;
    if (this.picked.length > 0) {
      const last = this.picked[this.picked.length - 1];
      if (!neighbours(last).includes(index)) {
        this.feedback = 'That letter does not touch your word. Pick a neighbour!';
        this.feedbackKind = 'bad';
        return false;
      }
    }
    this.picked.push(index);
    this.feedback = 'Spell a word on the grid!';
    this.feedbackKind = '';
    return true;
  },

  backspace() {
    this.picked.pop();
  },

  clearPicked() {
    this.picked = [];
    this.feedback = 'Spell a word on the grid!';
    this.feedbackKind = '';
  },

  /** Score the word on `path`, by the chain rule and the dictionary. */
  submitPath(path) {
    const word = path.map((i) => this.letters[i]).join('').toLowerCase();
    if (word.length < MIN_WORD) {
      this.feedback = `Too short — words need ${MIN_WORD}+ letters.`;
      this.feedbackKind = 'bad';
      return false;
    }
    if (this.chainLetter !== null && word[0].toUpperCase() !== this.chainLetter) {
      this.feedback = `"${word.toUpperCase()}" breaks the chain — it must start with ${this.chainLetter}.`;
      this.feedbackKind = 'bad';
      this.chainStreak = 0;
      this.multiplier = 1;
      return false;
    }
    if (!isWord(word)) {
      this.feedback = `"${word.toUpperCase()}" is not in the dictionary. Chain broken!`;
      this.feedbackKind = 'bad';
      this.chainStreak = 0;
      this.multiplier = 1;
      return false;
    }
    if (this.found.some((e) => e.word === word.toUpperCase())) {
      this.feedback = `You already found ${word.toUpperCase()}!`;
      this.feedbackKind = 'bad';
      return false;
    }
    const points = word.length * this.multiplier;
    this.score += points;
    this.found.push({ word: word.toUpperCase(), points });
    this.chainStreak += 1;
    this.longestChain = Math.max(this.longestChain, this.chainStreak);
    this.multiplier = Math.min(this.chainStreak + 1, MAX_MULTIPLIER);
    this.chainLetter = word[word.length - 1].toUpperCase();
    this.feedback = `${word.toUpperCase()}! +${points} points — next word starts with ${this.chainLetter}.`;
    this.feedbackKind = 'good';
    this.picked = [];
    return true;
  },

  submitWord() {
    if (this.picked.length === 0) return false;
    const path = [...this.picked];
    const ok = this.submitPath(path);
    if (!ok) this.picked = [];
    return ok;
  },
};

function draw() {
  renderer.drawGrid(state);
  renderer.drawHud(state);
}

function startGame() {
  state.reset();
  state.screen = SCREEN_PLAY;
  renderer.hideOverlay();
  renderer.announce('Playing. 120 seconds. Spell your first word.');
  draw();
}

function endGame() {
  state.screen = SCREEN_OVER;
  state.picked = [];
  if (state.score > state.best) {
    state.best = state.score;
    saveBest(state.best);
  }
  audio.end();
  renderer.showEnd(state, state.best);
  renderer.announce(`Time's up. Score ${state.score}. Best ${state.best}.`);
  draw();
}

function runShot(name) {
  const screen = stageShot(name, state);
  if (screen === SCREEN_TITLE) renderer.showTitle(state.best);
  else if (screen === SCREEN_OVER) renderer.showEnd(state, state.best);
  else renderer.hideOverlay();
  let painted = 0;
  function paint() {
    draw();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(document.getElementById('grid'), (index) => {
    if (state.screen !== SCREEN_PLAY) {
      startGame();
      return;
    }
    if (state.pickCell(index)) audio.pick();
    draw();
  });

  renderer.overlayButton.addEventListener('click', () => {
    audio.pick();
    startGame();
  });
  window.addEventListener('keydown', (event) => {
    if ((event.code === 'Space' || event.code === 'Enter') && state.screen !== SCREEN_PLAY && !event.repeat) {
      event.preventDefault();
      startGame();
    }
  });

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (state.screen === SCREEN_PLAY) {
      const actions = input.takeActions();
      if (actions & ACTION_SUBMIT && state.picked.length > 0) {
        if (state.submitWord()) audio.good();
        else audio.bad();
        draw();
      } else if (actions & ACTION_BACKSPACE) {
        state.backspace();
        draw();
      } else if (actions & ACTION_CLEAR) {
        state.clearPicked();
        draw();
      }
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        endGame();
      }
      draw();
    }
  }

  state.reset();
  renderer.showTitle(state.best);
  renderer.announce('Chainspell. Press Space or click to start.');
  draw();
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
