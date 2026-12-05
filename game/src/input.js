// Keyboard and pointer input. Clicking (or tapping) a cell picks it; arrow keys move a
// focus cell, Space or Enter picks the focused cell, Backspace unpicks the last letter,
// Enter spells the word, Escape clears the word in progress.

export const ACTION_CONFIRM = 1;
export const ACTION_SUBMIT = 2;
export const ACTION_BACKSPACE = 4;
export const ACTION_CLEAR = 8;

export function createInput(gridEl, onPick) {
  let actions = 0;
  let focus = 0;

  function pick(index) {
    focus = index;
    onPick(index);
  }

  gridEl.addEventListener('click', (event) => {
    const cell = event.target.closest('[data-cell]');
    if (cell) pick(Number(cell.dataset.cell));
  });

  window.addEventListener('keydown', (event) => {
    const size = 5;
    const row = Math.floor(focus / size);
    const col = focus % size;
    if (event.code === 'ArrowLeft' && col > 0) { focus -= 1; event.preventDefault(); }
    else if (event.code === 'ArrowRight' && col < size - 1) { focus += 1; event.preventDefault(); }
    else if (event.code === 'ArrowUp' && row > 0) { focus -= size; event.preventDefault(); }
    else if (event.code === 'ArrowDown' && row < size - 1) { focus += size; event.preventDefault(); }
    else if (event.code === 'Space') { pick(focus); event.preventDefault(); }
    else if (event.code === 'Enter') {
      if (!event.repeat) actions |= ACTION_SUBMIT;
      event.preventDefault();
    } else if (event.code === 'Backspace') {
      if (!event.repeat) actions |= ACTION_BACKSPACE;
      event.preventDefault();
    } else if (event.code === 'Escape') {
      if (!event.repeat) actions |= ACTION_CLEAR;
      event.preventDefault();
    } else return;
    const cell = gridEl.querySelector(`[data-cell="${focus}"]`);
    if (cell) cell.focus({ preventScroll: true });
  });

  return {
    focusCell() { return focus; },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
