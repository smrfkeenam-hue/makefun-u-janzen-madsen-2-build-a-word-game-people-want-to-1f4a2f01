# OPPOSITE RAIN — spell the opposite, catch the letters

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/smrfkeenam-hue/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/smrfkeenam-hue/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Competition: https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

The sky rains letters. The game shows a clue word — HOT — and you spell its
**opposite**, COLD, by catching falling letter tiles in order before they
splash into the puddles. Eight opposites, three hearts, and every round the
answers get longer and the rain falls faster.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step, no assets to download.

- **Click a falling tile**, or **type its letter**, to catch it
- Letters must be caught **in order** — the gold slot is next
- Wrong letter: streak lost and −3 seconds
- Needed letter in a puddle: lose a heart (you have three)
- Streaks multiply points; leftover time becomes a bonus
- **P** pause · **M** mute · **R** restart · **Enter** start

## How it works

Plain static files, split by job:

- `game/src/pairs.js` — 54 antonym pairs and the round picker (short
  answers first, long ones last)
- `game/src/rain.js` — falling letter tiles; the spawner guarantees the
  needed letter keeps arriving, decoys fill the storm
- `game/src/audio.js` — procedural WebAudio chimes and splashes, no files
- `game/src/render.js` — storm sky, clue and answer slots, tiles, panels
- `game/src/main.js` — game state, input, scoring, staged screenshot states

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`, unchanged from the kit.
Screenshots are real renders staged deterministically with
`?shot=play|how|mid|end`.
