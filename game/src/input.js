// Input: keyboard and mouse, both driving the same game functions.
// Typing a letter fills the next empty slot; clicking a tile does the same and
// marks that tile used. Enter cracks, Backspace takes a letter back, H hints.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, advance, clearGuess, placeTileLetter, submitGuess, syncTiles, takeBack, useHint } from './state.js';
import { renderAll } from './render.js';

/** After a crack, the game pauses a beat so the player reads the feedback. */
const CRACK_PAUSE_MS = 1400;

/**
 * Wire every control to `game` and `rerender`. Returns the live state the timer
 * loop reads (whether input is paused during the crack beat).
 */
export function wireInput(game, rerender) {
  const live = { paused: false };

  function refresh() {
    renderAll(game);
    rerender();
  }

  function afterCrack() {
    live.paused = true;
    refresh();
    window.setTimeout(() => {
      live.paused = false;
      advance(game);
      refresh();
    }, CRACK_PAUSE_MS);
  }

  function typeLetter(letter) {
    if (game.screen !== SCREEN_PLAY || game.over || live.paused) return;
    if (!placeTileLetter(game, letter)) return;
    refresh();
  }

  function submit() {
    if (game.screen !== SCREEN_PLAY || game.over || live.paused) return;
    const result = submitGuess(game);
    if (result === 'cracked') afterCrack();
    else refresh();
  }

  document.getElementById('btn-start').addEventListener('click', () => {
    game.screen = SCREEN_PLAY;
    refresh();
  });
  document.getElementById('btn-again').addEventListener('click', () => {
    window.location.reload();
  });
  document.getElementById('btn-hint').addEventListener('click', () => {
    if (game.screen !== SCREEN_PLAY || game.over || live.paused) return;
    useHint(game);
    refresh();
  });
  document.getElementById('btn-clear').addEventListener('click', () => {
    if (game.screen !== SCREEN_PLAY || game.over || live.paused) return;
    clearGuess(game);
    syncTiles(game);
    refresh();
  });
  document.getElementById('btn-submit').addEventListener('click', submit);

  document.getElementById('tiles').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (!tile || tile.disabled) return;
    typeLetter(tile.textContent);
  });

  document.addEventListener('keydown', (event) => {
    if (game.screen === SCREEN_TITLE && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      document.getElementById('btn-start').click();
      return;
    }
    if (game.screen === SCREEN_OVER && event.key === 'Enter') {
      document.getElementById('btn-again').click();
      return;
    }
    if (game.screen !== SCREEN_PLAY || game.over || live.paused) return;
    if (event.key === ' ') {
      // Space is the hint key: it can never be a letter, so it never fights
      // with typing the word (which contains an H in SAPPHIRE).
      event.preventDefault();
      useHint(game);
      refresh();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      typeLetter(event.key.toUpperCase());
    } else if (event.key === 'Enter') {
      event.preventDefault();
      submit();
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      takeBack(game);
      syncTiles(game);
      refresh();
    }
  });

  return live;
}
