// Screenshot scenes behind ?shot=start|play|end&seed=N. Each one plays the real
// rules forward from a fresh heist with the seeded words, so the frame is what a
// short game really looks like and the same seed always gives the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, advance, clearGuess, placeTileLetter, startRound, submitGuess, syncTiles, useHint } from './state.js';

/** Type a whole word through the real letter-placement path, one letter at a time. */
function typeWord(game, word) {
  for (const letter of word) placeTileLetter(game, letter);
}

/**
 * Set `game` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'end') {
    game.screen = SCREEN_TITLE;
    return SCREEN_TITLE;
  }
  game.screen = SCREEN_PLAY;
  startRound(game);

  // Round 1: crack it clean, the way a good player would.
  typeWord(game, game.word);
  submitGuess(game);
  advance(game);

  if (name === 'play') {
    // Round 2, mid-play: two letters placed, one hint taken, timer ticking.
    typeWord(game, game.word.slice(0, 2));
    useHint(game);
    game.timeLeft = 142;
    game.feedback = '💡 Hint: one letter revealed — keep going, the alarm is ticking.';
    game.feedbackKind = 'info';
    return SCREEN_PLAY;
  }

  // Round 2 through 5: crack them all, with one slip on round 3 for realism:
  // there the pilot first submits the scrambled tiles in order — a real wrong
  // code — then clears and cracks the vault properly.
  while (!game.over) {
    if (game.roundIndex === 2) {
      for (const letter of game.scrambled) placeTileLetter(game, letter);
      submitGuess(game);
      clearGuess(game);
      syncTiles(game);
    }
    typeWord(game, game.word);
    submitGuess(game);
    if (game.over) break;
    advance(game);
  }
  game.timeLeft = 61;
  return SCREEN_OVER;
}
