# SALTFALL ATLAS — light the 7 tide lighthouses

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/foxvvin/saltfall-atlas/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/foxvvin/saltfall-atlas/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An open-world game about a sea that left. You are the lamp courier of the
Dried Sea: cross it **on foot and by sail-cart**, follow the lamp road on
your atlas, and relight the **7 tide lighthouses** before the tide forgets
the way home.

## The world, by the numbers

- **1 open world**, 5200 × 3800, crossable end to end on foot or by vehicle
- **7 tide lighthouses** in one quest chain, each with its own colours, beams and story
- **5 biomes**: Coral Forest, Salt Flats, Glass Dunes, Shipwreck Graveyard, Lighthouse Port
- **14 named landmarks** — Whale Rib Arch, Coral Cathedral, Mirror Pool, Sunken Bell,
  Broken Crown, Glass Obelisk, Singing Stones, Salt Piano, Anchor Field, Tide Clock,
  Kelp Gallows, Ember Market, Wind Harp, the Cartographer's Stone
- **6 travellers** with dialogue and side quests (a sailcloth delivery, a shell count)
- **24 tide shells** to gather and spend on **3 upgrade lines** (sail, wheels, lantern)
- **2 ways to travel**: walking with a lantern, and a wind-driven sail-cart with
  drift, gusts, dust trails and a sail that answers the wind
- **A living sky**: dawn, day, golden hour, dusk and night with stars and moon,
  rotating lamp beams, fireflies, bird flocks, wandering salt crabs — and
  **sandstorms** that roll over the flats
- **An atlas that matches the world**: minimap with the gold route, plus a full
  parchment map (M) naming every biome, landmark, traveller and lamp
- **Procedural audio**: wind, a plucked pentatonic melody, shell chimes, lamp bells
- **Autosave** in the browser; continue the crossing where you left it

## Controls

| Key | Action |
| --- | --- |
| WASD / arrows | Walk, or steer and roll the sail-cart |
| E | Talk to a traveller · board / leave the cart · continue dialogue |
| F | Light a lighthouse |
| Shift | Run · catch a gust in the cart |
| Space | Brake |
| M / Tab | Open the parchment atlas |
| U, then 1/2/3 | Mira's workshop upgrades |
| Click | Set a waypoint · drag to look around · wheel to zoom |
| P / O | Pause · sound on/off |

## Run it

Serve `game/` with any static server and open `index.html` — no build step,
no network requests, no dependencies. The hand-in program is `main.ts`
(Node 22): it copies `game/` and `screenshots/` to `/output` and writes the
dossier with the vendored make.fun library.

```sh
node serve.ts                       # play locally at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/src/world.js` — biomes, lighthouses, landmarks, travellers, shells, prop generation
- `game/src/terrain.js` — the painted dried sea: biome washes, salt cracks, tide pools, lamp road
- `game/src/actors.js` — props, landmarks, lighthouses, people, crabs, the sail-cart
- `game/src/hud.js` — quest card, minimap, parchment atlas, dialogue, upgrades, title
- `game/src/audio.js` — procedural wind, melody, chimes and bells
- `game/src/shots.js` — the deterministic scenes behind the entry screenshots
- `game/src/main.js` — state, input, cart physics, quests, weather, saving, render loop

Entered in [make.fun's best open world game bounty](https://make.fun/bounty/best-open-world-game-20261224-0000).
MIT licensed.
