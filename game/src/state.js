// The game state and its rules: one heist is five vaults, each a scrambled word.
// The alarm is a shared countdown; wrong codes and hints eat it, cracking vaults earns points.
import { ROUND_LENGTHS, pickWord } from './words.js';
import { mulberry32, shuffle } from './rng.js';

export const TOTAL_TIME = 180;
export const WRONG_COST_SECONDS = 10;
export const HINT_COST_POINTS = 25;
export const HINT_COST_SECONDS = 5;
export const ROUND_COUNT = ROUND_LENGTHS.length;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** A fresh heist. `seed` fixes which words are dealt and how they are scrambled. */
export function newGame(seed) {
  const random = mulberry32(seed);
  const used = new Set();
  const rounds = ROUND_LENGTHS.map((length) => pickWord(length, random, used));
  return {
    seed,
    random,
    rounds,
    roundIndex: 0,
    screen: SCREEN_TITLE,
    score: 0,
    combo: 1,
    bestCombo: 1,
    timeLeft: TOTAL_TIME,
    cracked: [],
    wrongThisRound: 0,
    hintThisRound: 0,
    // Per-round play state, rebuilt by startRound().
    word: '',
    clue: '',
    scrambled: [],
    slots: [],
    tileUsed: [],
    tileRevealed: [],
    revealed: [],
    feedback: '',
    feedbackKind: '',
    over: false,
    won: false,
  };
}

/** Deal the current round's vault: scramble its word into tiles, empty the answer slots. */
export function startRound(game) {
  const entry = game.rounds[game.roundIndex];
  game.word = entry.word;
  game.clue = entry.clue;
  game.scrambled = shuffle(entry.word.split(''), game.random);
  game.slots = Array(entry.word.length).fill('');
  game.tileUsed = Array(entry.word.length).fill(false);
  game.tileRevealed = Array(entry.word.length).fill(false);
  game.revealed = Array(entry.word.length).fill(false);
  game.wrongThisRound = 0;
  game.hintThisRound = 0;
  game.feedback = '';
  game.feedbackKind = '';
}

/** The word the player has spelled so far, in slot order. */
export function currentGuess(game) {
  return game.slots.join('');
}

/** Put `letter` in the first empty slot; returns false when the slots are full. */
export function placeLetter(game, letter) {
  const at = game.slots.indexOf('');
  if (at === -1) return false;
  game.slots[at] = letter;
  return true;
}

/** Put `letter` in the first empty slot and mark one unused tile holding it used. */
export function placeTileLetter(game, letter) {
  const tileIndex = game.scrambled.findIndex((tile, i) => tile === letter && !game.tileUsed[i]);
  if (tileIndex === -1) return false;
  if (!placeLetter(game, letter)) return false;
  game.tileUsed[tileIndex] = true;
  return true;
}

/**
 * Recompute which tiles are used from the slots: every filled slot consumes one
 * matching tile, and a tile consumed by a revealed slot shows as revealed.
 * Call after any edit that takes letters back out of the slots.
 */
export function syncTiles(game) {
  game.tileUsed = game.scrambled.map(() => false);
  game.tileRevealed = game.scrambled.map(() => false);
  game.slots.forEach((letter, slotIndex) => {
    if (!letter) return;
    const tileIndex = game.scrambled.findIndex((tile, i) => tile === letter && !game.tileUsed[i]);
    if (tileIndex === -1) return;
    game.tileUsed[tileIndex] = true;
    if (game.revealed[slotIndex]) game.tileRevealed[tileIndex] = true;
  });
}
export function takeBack(game) {
  for (let i = game.slots.length - 1; i >= 0; i -= 1) {
    if (game.slots[i] !== '') {
      game.slots[i] = '';
      return;
    }
  }
}

/** Clear every slot the player filled (revealed letters stay). */
export function clearGuess(game) {
  for (let i = 0; i < game.slots.length; i += 1) {
    if (!game.revealed[i]) game.slots[i] = '';
  }
}

/**
 * Submit the spelled word. A correct code cracks the vault: points scale with the
 * word's length and the time left, doubled while the combo holds (no wrong guess,
 * no hint this round). A wrong code trips the alarm.
 */
export function submitGuess(game) {
  const guess = currentGuess(game);
  if (guess.length !== game.word.length) {
    game.feedback = 'Not enough letters — fill every slot first.';
    game.feedbackKind = 'info';
    return 'short';
  }
  if (guess === game.word) {
    const clean = game.wrongThisRound === 0 && game.hintThisRound === 0;
    const base = 100 * game.word.length + Math.ceil(game.timeLeft) * 2;
    const earned = clean ? base * 2 : base;
    game.score += earned;
    game.combo = clean ? game.combo + 1 : 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    game.cracked.push(game.word);
    game.feedback = `🔓 VAULT CRACKED! ${game.word} — +${earned} points${clean ? ' (clean crack ×2)' : ''}`;
    game.feedbackKind = 'good';
    return 'cracked';
  }
  game.wrongThisRound += 1;
  game.combo = 1;
  game.timeLeft = Math.max(0, game.timeLeft - WRONG_COST_SECONDS);
  game.feedback = `❌ Wrong code — the alarm jumps ${WRONG_COST_SECONDS}s closer!`;
  game.feedbackKind = 'bad';
  return 'wrong';
}

/**
 * Reveal one unplaced letter of the word, in the first slot it belongs to.
 * Costs points and alarm time, and breaks the clean-crack bonus for this round.
 */
export function useHint(game) {
  for (let i = 0; i < game.word.length; i += 1) {
    if (!game.revealed[i] && game.slots[i] !== game.word[i]) {
      game.revealed[i] = true;
      game.slots[i] = game.word[i];
      game.hintThisRound += 1;
      game.score = Math.max(0, game.score - HINT_COST_POINTS);
      game.timeLeft = Math.max(0, game.timeLeft - HINT_COST_SECONDS);
      syncTiles(game);
      game.feedback = `💡 Hint: slot ${i + 1} is “${game.word[i]}” (−${HINT_COST_POINTS} pts, −${HINT_COST_SECONDS}s)`;
      game.feedbackKind = 'info';
      return true;
    }
  }
  game.feedback = 'Every letter is already revealed.';
  game.feedbackKind = 'info';
  return false;
}

/** Move to the next vault, or end the heist when the last vault is cracked. */
export function advance(game) {
  if (game.roundIndex + 1 >= ROUND_COUNT) {
    game.screen = SCREEN_OVER;
    game.over = true;
    game.won = true;
    return;
  }
  game.roundIndex += 1;
  startRound(game);
}

/** Tick the alarm down by `seconds`; running out ends the heist, busted. */
export function tick(game, seconds) {
  if (game.screen !== SCREEN_PLAY || game.over) return;
  game.timeLeft = Math.max(0, game.timeLeft - seconds);
  if (game.timeLeft <= 0) {
    game.screen = SCREEN_OVER;
    game.over = true;
    game.won = false;
  }
}
