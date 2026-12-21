# clockmakers-vault-escape

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/rakcmd/clockmakers-vault-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/rakcmd/clockmakers-vault-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Clockmaker's Vault** — a first-person-feel escape room game. Locked
in a clockmaker's vault at midnight, you turn between four walls in each
of three rooms, search drawers and toolboxes, repair a gear mechanism,
read a code hidden in plain sight on a stopped clock, crack a 4-digit
keypad safe, focus a beam of light through a crystal lens, set three
pendulum dials, and ring four chime gears in order before the ten-minute
countdown runs out.

- Three rooms, twelve walls, nine locks: clock panel screws, gear
  alignment, cabinet, keypad safe, vault door, dark panel, pendulum
  dials, gallery gate, and the final chime-gear lock
- Clues that chain: the stopped clock's four gold marks (4 · 1 · 7 · 9)
  are confirmed by a UV torch on the blueprint; the dark panel answers
  only to a focused beam, so the lens and torch must be combined
- Labelled inventory with item combining, tiered hints (nudge, direction,
  exact step) that glow when the room stalls, an always-visible objective
  line and a locks counter
- Ten-minute countdown with a forgiving +3:00 clock reset that keeps
  solved locks, star-rated escape screen, synthesized WebAudio clicks,
  clunks, ratchets and chimes (the final tune is also shown as flashes,
  so it can be solved with the sound off)
- Keyboard, mouse and touch; fully offline, no network requests, seeded
  deterministic rendering

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

The game is static files under `game/` and plays fully offline in desktop
Chrome. `main.ts` is the make.fun hand-in program: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.

## Layout

- `game/index.html` — canvas shell, plain script tags, no network
- `game/src/rng.js` — seeded random generator, math helpers, dust motes
- `game/src/rooms.js` — rooms, walls, hotspots, items, objectives, hints
- `game/src/state.js` — game state, lock counting, escape stars
- `game/src/inventory.js` — inventory select/use and item combining
- `game/src/locks.js` — every lock's rules: panel, gears, safe, dials, chimes
- `game/src/audio.js` — synthesized WebAudio clicks, clunks and chimes
- `game/src/gears.js` — gear drawing, alignment marks, chime gears
- `game/src/pendulum.js` — the three pendulum dials of the gallery
- `game/src/keypad.js` — the vault safe and its 4-digit keypad view
- `game/src/render.js` — perspective room rendering and every wall scene
- `game/src/hud.js` — HUD, inventory bar, note/hint/pause/escape panels
- `game/src/input.js` — mouse, touch and keyboard routing
- `game/src/main.js` — game loop, countdown, chime playback
- `game/src/shots.js` — screenshot staging through the real game state
- `main.ts` — the hand-in program (Node 22, standard library only)
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
