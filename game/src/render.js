// Drawing only, in DOM: the game's state in, pixels out. The 1280x720 stage is
// scaled to fit the window, so the screenshots at 1280x720 show it 1:1. Screens:
// title (how-to-play), play, and end (results). Every number and rule the player
// needs is on screen, in large type.

import { GRID_CELLS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const HOW_TO_PLAY = `
<h3>THE TWIST: CHAIN YOUR WORDS</h3>
<p>Spell words on the 5&times;5 letter grid. <b>Every word after the first must START with
the last letter of the word before it</b> &mdash; that is the chain letter, glowing gold
on the grid. Keep the chain alive and your combo grows: &times;1, &times;2, &times;3&hellip;
Score = word length &times; combo.</p>
<h3>HOW TO PLAY</h3>
<ul>
  <li>Click letters that touch &mdash; up, down, sideways or diagonally. Each cell once per word.</li>
  <li>Press <b>SPELL IT</b> (or Enter) to score a word of 3+ letters from the dictionary.</li>
  <li>Backspace unpicks a letter, Escape clears the word. Arrow keys + Space work too.</li>
  <li>120 seconds on the clock. Wrong words break the chain &mdash; the combo resets to &times;1.</li>
</ul>`;
function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function createRenderer() {
  const stage = document.getElementById('stage');
  const timerEl = document.getElementById('timer');
  const scoreEl = document.getElementById('score');
  const comboEl = document.getElementById('combo');
  const chainEl = document.getElementById('chain-letter');
  const currentWordEl = document.getElementById('current-word');
  const feedbackEl = document.getElementById('feedback');
  const gridEl = document.getElementById('grid');
  const foundEl = document.getElementById('found-words');
  const foundEmptyEl = document.getElementById('found-empty');
  const longestEl = document.getElementById('longest-chain');
  const countEl = document.getElementById('word-count');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayBody = document.getElementById('overlay-body');
  const overlayBtn = document.getElementById('overlay-btn');
  const overlayPrompt = document.getElementById('overlay-prompt');
  const statusEl = document.getElementById('status');

  const cells = [];
  for (let i = 0; i < GRID_CELLS; i++) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'cell';
    cell.dataset.cell = String(i);
    gridEl.appendChild(cell);
    cells.push(cell);
  }

  function resize() {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.transform = `scale(${scale})`;
    stage.style.marginLeft = `${(window.innerWidth - 1280 * scale) / 2}px`;
    stage.style.marginTop = `${(window.innerHeight - 720 * scale) / 2}px`;
  }
  resize();
  window.addEventListener('resize', resize);

  /** Paint the grid letters and the selection marks. */
  function drawGrid(state) {
    for (let i = 0; i < GRID_CELLS; i++) {
      const cell = cells[i];
      cell.textContent = state.letters[i];
      cell.classList.toggle('selected', state.picked.includes(i));
      cell.classList.toggle('last-picked', state.picked.length > 0 && state.picked[state.picked.length - 1] === i);
      const isChainStart = state.chainLetter !== null && state.letters[i] === state.chainLetter && !state.picked.includes(i);
      cell.classList.toggle('chain-start', isChainStart);
      cell.disabled = state.screen !== SCREEN_PLAY;
    }
  }

  /** Paint the HUD, the word in progress, the feedback and the found-words list. */
  function drawHud(state) {
    timerEl.textContent = formatTime(state.timeLeft);
    scoreEl.textContent = String(state.score);
    comboEl.textContent = `x${state.multiplier}`;
    chainEl.textContent = state.chainLetter === null ? 'ANY' : state.chainLetter;
    const word = state.picked.map((i) => state.letters[i]).join('');
    currentWordEl.textContent = word === '' ? '_ _ _' : word.split('').join(' ');
    feedbackEl.textContent = state.feedback;
    feedbackEl.className = state.feedbackKind === 'good' ? 'good' : state.feedbackKind === 'bad' ? 'bad' : '';
    feedbackEl.id = 'feedback';
    foundEl.innerHTML = '';
    for (const entry of state.found) {
      const li = document.createElement('li');
      li.textContent = `${entry.word} `;
      const pts = document.createElement('span');
      pts.className = 'pts';
      pts.textContent = `+${entry.points}`;
      li.appendChild(pts);
      foundEl.appendChild(li);
    }
    foundEmptyEl.style.display = state.found.length === 0 ? 'block' : 'none';
    longestEl.textContent = String(state.longestChain);
    countEl.textContent = String(state.found.length);
  }

  function showTitle(best) {
    overlay.classList.remove('hidden');
    overlayTitle.textContent = 'CHAINSPELL';
    overlayBody.innerHTML = HOW_TO_PLAY;
    overlayBtn.textContent = 'START PLAYING';
    overlayPrompt.textContent = best > 0 ? `Your best score: ${best}. Press Space or click to play.` : 'Press Space or click to play.';
  }

  function showEnd(state, best) {
    overlay.classList.remove('hidden');
    overlayTitle.textContent = "TIME'S UP!";
    const words = state.found.map((e) => e.word).join(', ') || 'none';
    overlayBody.innerHTML = `
      <p class="big">Final score: ${state.score} &nbsp;&middot;&nbsp; Best: ${best}</p>
      <p>Words found: <b>${state.found.length}</b> &nbsp;&middot;&nbsp; Longest chain: <b>${state.longestChain}</b> words in a row</p>
      <p>Your words: <b>${words}</b></p>
      <p>Chain rule recap: every word after the first starts with the last letter of the
      word before it &mdash; keep the chain alive and the combo multiplier climbs.</p>`;
    overlayBtn.textContent = 'PLAY AGAIN';
    overlayPrompt.textContent = 'Press Space or click to play again.';
  }

  function hideOverlay() {
    overlay.classList.add('hidden');
  }

  return {
    drawGrid,
    drawHud,
    showTitle,
    showEnd,
    hideOverlay,
    /** The overlay's button, so main.js can wire one start handler. */
    overlayButton: overlayBtn,
    announce(message) { statusEl.textContent = message; },
  };
}
