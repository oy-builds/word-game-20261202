[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/oy-builds/word-game-20261202/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/oy-builds/word-game-20261202/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Anagram Heist

A small, complete, original word game for the make.fun "Build a Word Game People Want to Play" bounty. Five vaults, five scrambled codes, one getaway car — crack every vault before the alarm hits zero.

## The twist

No grids, no crosswords, no guessing one letter at a time against a hidden word. Each vault hides a whole word whose letters are **scrambled in front of you**, with a **clue** telling you what the word means. You rearrange the jumble into the code — typing letters or clicking tiles — while a shared **alarm countdown** ticks for the whole heist. A wrong code trips the alarm (−10s), a hint reveals a letter but costs points and time (−25 pts, −5s), and cracking a vault clean (no wrong guess, no hint) doubles its points and grows your combo.

## How to play

Serve `game/` with any static server and open `game/index.html` in desktop Chrome. No install, no network, keyboard + mouse.

- **Type letters** (or click the tiles) to fill the answer slots, **Enter** to crack the vault.
- **Backspace** takes a letter back, **H** asks for a hint.
- Crack all 5 vaults (4 → 8 letters, one word each) before the 180-second alarm runs out.

## Layout

- `game/index.html` — the page; `game/style.css` — the midnight-vault look.
- `game/src/words.js` — the original word bank and clues, grouped by length.
- `game/src/state.js` — the heist rules: scoring, combos, hints, the alarm.
- `game/src/render.js` — DOM rendering (title, vault, end screens).
- `game/src/input.js` — keyboard + mouse input.
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|play|end`).
- `game/src/rng.js` — the seeded random generator behind the deal.
- `game/src/main.js` — bootstrap and the alarm clock.
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — real renders of the game: the rules screen, a round in progress, the getaway.

## License

MIT — see `LICENSE`.
