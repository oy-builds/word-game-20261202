// Bootstrap: build the heist, wire the controls, run the alarm clock.
// With ?shot=start|play|end in the URL the game stages a screenshot scene
// instead of waiting for a player, so the shots show real gameplay states.
import { SCREEN_PLAY, newGame, startRound, tick } from './state.js';
import { wireInput } from './input.js';
import { renderAll, renderHud } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '20261202') || 20261202;
const shot = params.get('shot');

const game = newGame(seed);
startRound(game);
const live = wireInput(game, () => renderAll(game));

if (shot) {
  // A staged scene: frozen in time, no alarm ticking, no input needed.
  stageShot(shot, game);
  renderAll(game);
} else {
  renderAll(game);
  // The alarm: ten ticks a second, each one a tenth of a second off the clock.
  // A tick only redraws the alarm bar and clock; full redraws happen on moves,
  // so a click never lands on a tile the timer just rebuilt.
  window.setInterval(() => {
    if (live.paused) return;
    const wasOver = game.over;
    tick(game, 0.1);
    if (game.over && !wasOver) renderAll(game);
    else renderHud(game);
  }, 100);
}

// Surface any page error in the DOM so a headless play-test can see it.
window.addEventListener('error', (event) => {
  const status = document.getElementById('status');
  if (status) status.textContent = `PAGE ERROR: ${event.message}`;
});
