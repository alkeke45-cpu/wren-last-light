# Wren & the Last Light — best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/alkeke45-cpu/wren-last-light/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/alkeke45-cpu/wren-last-light/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point and click game for the make.fun bounty "Make the best point and click game" ($100, top 50 share the pot). You are Wren, apprentice keeper of Gullrock Lighthouse. The festival fleet sails past the rocks tonight — and the lamp is dark. Walk the lamp room, talk to the gull who remembers what you did, oil the wick, key the fuse box, strike the flint — and bring the light back before the fleet reaches the rocks.

## The game

- **A painted lamp room, one scene worth re-reading** — stone walls, a great arched window on the black sea, the festival fleet with its lanterns, the brass lamp, the workbench, the fuse box, the stairs down.
- **Wren walks where you click** — click a hotspot and she walks over and uses it; click the floor and she walks there. The cursor and the glowing outline say what answers back.
- **A puzzle solved from the story** — the gull tells you the order (oil first, then the fuse box), the wrong combinations answer why they are wrong, and nothing is solved by combining everything with everything.
- **An NPC who remembers** — the gull's lines change after the oil, after the power, and after the light; talk to it twice and it talks back differently.
- **Two objects in the satchel** — the oil can and the brass key, picked up from the room and used where they belong; the inventory strip shows both, and the selected one glows.
- **Dialogue that advances** — every hotspot answers in words; click to continue through each line.
- **Pressure without a trap** — the fleet closes one league at a time, but the game never fails you: the score is time and clicks against three solved steps, ranked from Apprentice Still Learning to Keeper of the Light.
- **Keyboard + mouse** — click to walk and use, 1/2 select the satchel objects, Space/Enter advance dialogue, Esc closes it, M mutes.
- **All original** — every line, name, drawing and sound made in code for this competition; no assets, no libraries, no network requests. Sound is WebAudio synth.

## Play it

Serve `game/` with any static server (`node serve.ts`, then http://localhost:8080) and play. No build step, no network.

## Hand-in

`main.ts` (Node 22) copies `game/` + `screenshots/` to `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`. Screenshots are real renders of this game's own code, staged deterministically with `?shot=cover|oil|fuse|win&seed=7` (see `shots.json`).
