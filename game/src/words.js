// The word bank: original heist-themed words and clues, written for this game.
// Grouped by length so the heist gets harder vault by vault (4 letters, then 5, 6, 7, 8).
export const WORDS_BY_LENGTH = {
  4: [
    { word: 'GOLD', clue: 'The metal every vault guards' },
    { word: 'MINT', clue: 'Where coins are born' },
    { word: 'SAFE', clue: 'The box you are cracking right now' },
    { word: 'LOCK', clue: 'It clicks open when the code is right' },
    { word: 'MASK', clue: 'A heist crew wears one' },
    { word: 'COIN', clue: 'Small, round, spendable loot' },
    { word: 'JADE', clue: 'A green stone worth stealing' },
    { word: 'OPAL', clue: 'A gem that flashes rainbow fire' },
  ],
  5: [
    { word: 'VAULT', clue: 'The room full of loot' },
    { word: 'HEIST', clue: 'The job itself' },
    { word: 'STEAL', clue: 'Take without asking' },
    { word: 'LASER', clue: 'The red beams guarding the hall' },
    { word: 'GUARD', clue: 'The person patrolling the hall' },
    { word: 'ALARM', clue: 'It screams when you slip up' },
    { word: 'PEARL', clue: 'A gem from the sea' },
    { word: 'CROWN', clue: 'It sits on a king’s head' },
  ],
  6: [
    { word: 'SILVER', clue: 'Second-place metal, still loot' },
    { word: 'COPPER', clue: 'The metal of small coins' },
    { word: 'TUNNEL', clue: 'Dig one under the bank' },
    { word: 'SHADOW', clue: 'Where a thief hides' },
    { word: 'POCKET', clue: 'Where the loot goes' },
    { word: 'SILENT', clue: 'How a good thief moves' },
    { word: 'ESCAPE', clue: 'The getaway, in one word' },
    { word: 'PEARLS', clue: 'A string of sea gems' },
  ],
  7: [
    { word: 'DIAMOND', clue: 'The hardest loot of all' },
    { word: 'BURGLAR', clue: 'The one doing the job' },
    { word: 'GETAWAY', clue: 'The car waiting outside' },
    { word: 'PLANNER', clue: 'The crew member with the map' },
    { word: 'EMERALD', clue: 'A green gem, cut and clear' },
    { word: 'KEYCARD', clue: 'It opens the staff door' },
    { word: 'LANTERN', clue: 'It lights the dark tunnel' },
    { word: 'RANSOM', clue: 'Pay it, or the loot stays hidden' },
  ],
  8: [
    { word: 'SAPPHIRE', clue: 'A blue gem for a crown' },
    { word: 'MIDNIGHT', clue: 'The hour of the heist' },
    { word: 'PASSWORD', clue: 'The code you are cracking' },
    { word: 'TREASURE', clue: 'What X marks on the map' },
    { word: 'BLACKOUT', clue: 'Kill the lights, then move' },
    { word: 'SMUGGLER', clue: 'Moves loot across borders' },
    { word: 'LOCKPICK', clue: 'A thief’s favourite tool' },
    { word: 'SAFEHOUSE', clue: 'Where the crew lays low' },
  ],
};

/** The round lengths, in order: the heist climbs from short codes to long ones. */
export const ROUND_LENGTHS = [4, 5, 6, 7, 8];

/** Pick one word of `length` the seeded `random` has not picked before in this game. */
export function pickWord(length, random, used) {
  const pool = WORDS_BY_LENGTH[length].filter((entry) => !used.has(entry.word));
  const choice = pool[Math.floor(random() * pool.length)];
  used.add(choice.word);
  return choice;
}
