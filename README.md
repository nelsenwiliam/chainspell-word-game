# Chainspell

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/nelsenwiliam/chainspell-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/nelsenwiliam/chainspell-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Chainspell** is a small, complete word game for the [Build a Word Game People Want to Play](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) bounty on [make.fun](https://make.fun/?ref=jec6kmxh). It runs in desktop Chrome from static files, with no install and no network.

## The twist: chain your words

Spell words on a 5&times;5 letter grid. The first word is free — but **every word after it must start with the last letter of the word before it**. That chain letter glows gold on the grid. Keep the chain alive and your combo multiplier climbs (&times;1, &times;2, &times;3&hellip;), so a long chain of long words is where the big points live. A wrong word breaks the chain and the combo resets.

## How to play

- Click letters that touch each other — up, down, sideways or diagonally. Each cell once per word.
- Press **SPELL IT** (or Enter) to score a word of 3+ letters from the game's 2,000-word dictionary.
- Backspace unpicks a letter, Escape clears the word. Arrow keys + Space work too.
- 120 seconds on the clock. Score = word length &times; combo multiplier.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`. No build step, no network requests, no external files — the sounds are synthesized with WebAudio.

## Files

- `game/index.html`, `game/styles.css` — the page and its look
- `game/src/config.js` — tuning numbers and colours
- `game/src/words.js` — the 2,000-word dictionary
- `game/src/grid.js` — seeded grid generation and the word search
- `game/src/input.js` — mouse and keyboard input
- `game/src/render.js` — DOM rendering: title, play and end screens
- `game/src/audio.js` — WebAudio synth blips
- `game/src/shots.js` — the `?shot=` screenshot scenes
- `game/src/main.js` — boot, the game loop and the chain rules
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real renders of the game in a browser (title, play, end)

## License

MIT — see [LICENSE](LICENSE).

---

Built for the make.fun bounty [Build a Word Game People Want to Play](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01). Try make.fun yourself: https://make.fun/?ref=jec6kmxh
