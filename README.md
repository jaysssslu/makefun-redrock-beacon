# Redrock Beacon

[![make.fun](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/jaysssslu/makefun-redrock-beacon/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/jaysssslu/makefun-redrock-beacon/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

A dusk canyon flight game that runs offline in a desktop browser.
Entry for the make.fun bounty **Make the best flight game**
(https://make.fun/bounty/best-flight-game-20261219-1200).

![Chase view toward beacon 1](screenshots/1-chase-beacon.jpg)
![Cockpit instruments](screenshots/2-cockpit.jpg)

## How to play

- Thread **5 glowing beacon rings** down a red-rock canyon at dusk.
- **W/S** throttle, **A/D** bank, **↑/↓** pitch, hold mouse to steer,
  **C** camera (chase / cockpit / side), **R** restart, **M** mute.
- Too slow and she **stalls**; too fast and turns run wide. Gold
  **thermals** under each ring lift you back up.
- Ring 3 is the **cargo drop**: slow below 120 kt and press **Space**
  inside the ring.
- Then **land on the mesa strip** — graded on alignment, touchdown
  speed, glide path and sink rate. Fuel burns faster at full throttle.

## Run it

Open `game/index.html` in Chrome — no build step, no network, no
dependencies. Sound is synthesised with WebAudio.

## Layout

- `game/index.html` — canvas shell, loads the modules below
- `game/js/config.js` — palette, physics constants, beacon plan
- `game/js/math.js` — clamp/lerp, seeded noise, perspective projection
- `game/js/input.js` — keyboard + mouse controls
- `game/js/world.js` — canyon profile, thermals, drop zone, runway, landing grade
- `game/js/aircraft.js` — throttle, lift, stall, speed-dependent turn
- `game/js/render.js` — dusk sky, mesas, perspective canyon, rings, runway
- `game/js/plane.js` — chase / cockpit / side aircraft art and instruments
- `game/js/hud.js` — compass tape, corner instruments, warnings, grade panel
- `game/js/audio.js` — WebAudio engine, ring chime, stall horn
- `game/js/game.js` — state machine, scoring, cameras, screenshot presets
- `screenshots/` — 4 real renders: chase, cockpit, drop ring, mesa landing
- `main.ts` — copies `game/` + `screenshots/` to the output dir and writes
  `dossier.json` via `vendor/makefun-game.ts`
- `vendor/makefun-game.ts` — the make.fun kit library, copied unchanged

## License

MIT — see [LICENSE](LICENSE).
