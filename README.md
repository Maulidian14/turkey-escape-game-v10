# Gobble Run — The Great Turkey Escape

[![Turkey Run Game](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/Maulidian14/turkey-escape-game-v10/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/Maulidian14/turkey-escape-game-v10/reward.svg)](https://make.fun/c/turkey-run-game-01)

A complete 2D turkey escape game for the [make.fun turkey-run-game-01 bounty](https://make.fun/c/turkey-run-game-01): you are the turkey, the farmer wants you for Thanksgiving dinner, and the forest gate is 900 metres away.

## Play

- **→ / D** — sprint (outrun the farmer, open the gap)
- **← / A** — slow down (time a falling bale, line up a jump)
- **Space / ↑ / W** — jump, twice (double jump)
- **↓ / S** — hide in a haystack while the farmer searches
- **P** — pause · **M** — mute

Dodge fences, hay bales, hot ovens and frying pans. Jump the farmer's thrown carving knives. Grab corn for score — and for breathing room, since every cob pushes the farmer back. Hide in the hay when he gets close: he searches for three seconds, then gives up and you slip away. Four stages grow harder as you run: farmyard → barn → kitchen → forest gate.

## Run it

No build step, no network. Serve `game/` with any static server and open `game/index.html`:

```sh
cd game && python3 -m http.server 8080
```

Playtest hooks (for development only): `?playtest=escape` runs an autopilot that plays the whole run; `?shot=1..4` freezes one of the four screenshot poses.

## Layout

- `game/index.html` — canvas page (favicon is a `data:` URI, so no 404)
- `game/src/config.js` — all tuning numbers in one place
- `game/src/stages.js` — one palette and danger mix per stage
- `game/src/turkey.js` — the player: run, double jump, hide
- `game/src/farmer.js` — chaser, searcher, cornerer, knife-thrower
- `game/src/obstacles.js` — fences, bales, ovens, pans, falling bales, corn, haystacks, thrown knives
- `game/src/world.js` — scrolling, distance, stage backdrops
- `game/src/props.js` — background dressing (clouds, pumpkins, trees, kitchen, barn)
- `game/src/hud.js` — HUD, banners, title and end screens
- `game/src/audio.js` — synthesized WebAudio sounds, no audio files
- `game/src/input.js` — keyboard, mouse and touch
- `game/src/random.js` — seeded RNG for reproducible poses
- `game/src/shots.js` — the four deterministic screenshot poses
- `game/src/main.js` — states, the loop, collisions, scoring, autopilot
- `main.ts` — hands `game/` + `screenshots/` to `/output` with `buildDossier`
- `vendor/makefun-game.ts` — the kit's library, unchanged

## License

MIT — see [LICENSE](LICENSE).
