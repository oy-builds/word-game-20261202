// Rendering: one function per screen, all DOM, no canvas, so the letters stay big
// and readable in a screenshot at any size.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, TOTAL_TIME, currentGuess } from './state.js';

const $ = (id) => document.getElementById(id);

/** Show one screen and hide the others. */
export function showScreen(name) {
  $( 'screen-title' ).hidden = name !== SCREEN_TITLE;
  $( 'screen-play' ).hidden = name !== SCREEN_PLAY;
  $( 'screen-over' ).hidden = name !== SCREEN_OVER;
}

/** The top bar: score, heist number, combo, and the alarm bar. */
export function renderHud(game) {
  $('hud-score').textContent = String(game.score);
  $('hud-round').textContent = `${Math.min(game.roundIndex + 1, game.rounds.length)}/${game.rounds.length}`;
  $('hud-combo').textContent = `×${game.combo}`;
  const secs = Math.ceil(game.timeLeft);
  $('alarm-secs').textContent = String(secs);
  $('alarm-fill').style.width = `${(game.timeLeft / TOTAL_TIME) * 100}%`;
  const low = game.timeLeft <= 30;
  $('alarm-fill').classList.toggle('low', low);
  $('alarm-label').classList.toggle('low', low);
}

/** The vault panel: clue, answer slots, scrambled tiles, feedback, cracked words. */
export function renderVault(game) {
  $('vault-num').textContent = String(game.roundIndex + 1);
  $('clue').textContent = game.clue;

  const slots = $('slots');
  slots.replaceChildren();
  game.slots.forEach((letter, i) => {
    const slot = document.createElement('div');
    slot.className = 'slot' + (letter ? ' filled' : '') + (game.revealed[i] ? ' correct' : '');
    slot.textContent = letter;
    slots.appendChild(slot);
  });

  const tiles = $('tiles');
  tiles.replaceChildren();
  game.scrambled.forEach((letter, i) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile' + (game.tileUsed[i] ? ' used' : '') + (game.tileRevealed[i] ? ' revealed' : '');
    tile.textContent = letter;
    tile.disabled = game.tileUsed[i];
    tile.dataset.index = String(i);
    tiles.appendChild(tile);
  });

  const feedback = $('feedback');
  feedback.textContent = game.feedback;
  feedback.className = game.feedbackKind;

  const cracked = game.cracked;
  $('cracked-list').innerHTML = cracked.length === 0
    ? 'No vaults cracked yet — the loot is waiting.'
    : `Cracked: <b>${cracked.join(' · ')}</b>`;
}

/** The end screen: getaway or busted, with the heist's numbers. */
export function renderOver(game) {
  $('over-title').textContent = game.won ? '🎉 CLEAN GETAWAY!' : '🚨 BUSTED!';
  $('over-line').textContent = game.won
    ? 'All five vaults cracked — the crew drives off into the night.'
    : 'The alarm hit zero. The vaults keep their loot… this time.';
  const rows = [
    ['Final score', `<b>${game.score}</b>`],
    ['Vaults cracked', `<b>${game.cracked.length} / ${game.rounds.length}</b>`],
    ['Best combo', `<b>×${game.bestCombo}</b>`],
    ['Words cracked', `<b>${game.cracked.join(', ') || '—'}</b>`],
  ];
  $('over-stats').innerHTML = rows.map(([label, value]) => `${label}: ${value}`).join('<br>');
}

/** Redraw everything the player sees right now. */
export function renderAll(game) {
  showScreen(game.screen);
  renderHud(game);
  if (game.screen === SCREEN_PLAY) renderVault(game);
  if (game.screen === SCREEN_OVER) renderOver(game);
  const status = $('status');
  if (status) {
    status.textContent = game.screen === SCREEN_PLAY
      ? `Vault ${game.roundIndex + 1}. Clue: ${game.clue}. Your guess so far: ${currentGuess(game) || 'empty'}. ${game.feedback}`
      : '';
  }
}
