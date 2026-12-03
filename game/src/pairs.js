// pairs.js — the antonym pairs Opposite Rain is built from, and the round picker.
// Every pair is [clue, opposite]: the sky shows the clue, the player spells the
// opposite out of falling letters. Short answers open the game; later rounds
// draw the long ones, so a run of eight rounds climbs in difficulty.

export const ANTONYM_PAIRS = [
  ['HOT', 'COLD'], ['DAY', 'NIGHT'], ['UP', 'DOWN'], ['BIG', 'SMALL'],
  ['FAST', 'SLOW'], ['OPEN', 'CLOSED'], ['LOVE', 'HATE'], ['RICH', 'POOR'],
  ['YOUNG', 'OLD'], ['HARD', 'SOFT'], ['LIGHT', 'DARK'], ['EARLY', 'LATE'],
  ['NEAR', 'FAR'], ['HIGH', 'LOW'], ['WET', 'DRY'], ['FULL', 'EMPTY'],
  ['BEGIN', 'END'], ['WIN', 'LOSE'], ['PUSH', 'PULL'], ['LAUGH', 'CRY'],
  ['BRIGHT', 'DIM'], ['SHARP', 'BLUNT'], ['SMOOTH', 'ROUGH'],
  ['GENTLE', 'HARSH'], ['POLITE', 'RUDE'], ['STRONG', 'WEAK'],
  ['AWAKE', 'ASLEEP'], ['SUMMER', 'WINTER'], ['MORNING', 'EVENING'],
  ['NORTH', 'SOUTH'], ['EAST', 'WEST'], ['LEFT', 'RIGHT'],
  ['FRONT', 'BACK'], ['INSIDE', 'OUTSIDE'], ['ABOVE', 'BELOW'],
  ['BEFORE', 'AFTER'], ['ALWAYS', 'NEVER'], ['WHISPER', 'SHOUT'],
  ['FROZEN', 'MELTED'], ['ARRIVE', 'DEPART'], ['REMEMBER', 'FORGET'],
  ['VICTORY', 'DEFEAT'], ['ANCIENT', 'MODERN'], ['GENEROUS', 'SELFISH'],
  ['BRAVE', 'COWARDLY'], ['HEALTHY', 'SICK'], ['HAPPY', 'SAD'],
  ['NOISY', 'QUIET'], ['EMPTY', 'FULL'], ['DARK', 'LIGHT'],
  ['COLD', 'HOT'], ['SLOW', 'FAST'], ['SMALL', 'BIG'],
];

/** Small seeded random source so staged screenshots are deterministic. */
export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function shuffled(list, random) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Pick `count` pairs for one run: answers of 3–4 letters first, then 5, then
 * 6 or more, each band shuffled, so round 1 is gentle and round 8 is not.
 * No clue repeats inside a run.
 */
export function pickRounds(count, random) {
  const bands = [
    ANTONYM_PAIRS.filter(([, answer]) => answer.length <= 4),
    ANTONYM_PAIRS.filter(([, answer]) => answer.length === 5),
    ANTONYM_PAIRS.filter(([, answer]) => answer.length >= 6),
  ].map((band) => shuffled(band, random));
  const rounds = [];
  const usedClues = new Set();
  const quotas = [3, 3, count]; // take up to 3 short, 3 medium, then the rest long
  bands.forEach((band, bandIndex) => {
    for (const pair of band) {
      if (rounds.length >= quotas[bandIndex] || rounds.length >= count) break;
      if (usedClues.has(pair[0])) continue;
      usedClues.add(pair[0]);
      rounds.push({ clue: pair[0], answer: pair[1] });
    }
  });
  // Top up from anything left if a band ran dry.
  for (const pair of shuffled(ANTONYM_PAIRS, random)) {
    if (rounds.length >= count) break;
    if (usedClues.has(pair[0])) continue;
    usedClues.add(pair[0]);
    rounds.push({ clue: pair[0], answer: pair[1] });
  }
  return rounds;
}
