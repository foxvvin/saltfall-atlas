# SALTFALL ATLAS — light the 7 tide lighthouses

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/foxvvin/saltfall-atlas/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/foxvvin/saltfall-atlas/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An open-world game about a sea that left — and is coming back. You are the
lamp courier of the Dried Sea: cross it **on foot, by sail-cart, astride
Brine the giant salt crab, under a striped tide-balloon and aboard a
tide-skiff sailing the flooding channels**, follow the lamp road on your
atlas, deliver the letters the sea never did, race the checkpoint gates
and the rival couriers, wake the **9 sky shrines** of the Returning Tide
constellation, ring the **8 drowned bells** to raise the returning sea,
**dive beneath the channels into the sunken first Ember Port** to gather
the **12 tide pearls**, and relight the **7 tide lighthouses** before
the tide forgets the way home. After dark **salt wraiths hunt your lantern** — flare it (Q) or
shelter in a lit lamp's light. Overhead, the **Dust Leviathan** swims the
sandstorm sky; sail in its shadow and the wind doubles. Pell the lantern
spirit drifts at your shoulder the whole way.

## The world, by the numbers

- **2 open worlds in one**: the 5200 × 3800 dried sea above, and the
  **sunken first Ember Port below** the flooded channels — drowned houses
  with lit windows, coral gardens, fish schools and god rays
- **7 tide lighthouses** in one quest chain, each with its own colours, beams and story
- **5 biomes**: Coral Forest, Salt Flats, Glass Dunes, Shipwreck Graveyard, Lighthouse Port
- **1 living port town**: Ember Port — 14 houses with lit windows and chimney
  smoke, 8 striped market stalls, 5 beached boats, bunting over a cobbled
  compass plaza, 18 wandering townsfolk
- **14 named landmarks** — Whale Rib Arch, Coral Cathedral, Mirror Pool, Sunken Bell,
  Broken Crown, Glass Obelisk, Singing Stones, Salt Piano, Anchor Field, Tide Clock,
  Kelp Gallows, Ember Market, Wind Harp, the Cartographer's Stone
- **6 travellers** with dialogue, plus **6 undelivered letters** to carry
  between them in order, and side quests (a sailcloth delivery, a shell count)
- **3 sail-cart checkpoint races** — Harbour Dash, Coral Slalom, Salt Psalm
  Sprint — timed gates, par times, best times saved
- **12 lost atlas pages** (relics) hidden by the landmarks, **24 tide shells**
  to gather and spend on **3 upgrade lines** (sail, wheels, lantern)
- **9 sky shrines** — crystal obelisks in rings of standing stones, joined
  on the atlas as the Returning Tide constellation; walk or fly into a ring
  to wake one, and all nine loose a festival over Ember Port
- **6 ways to travel**: walking with a lantern, a wind-driven sail-cart with
  drift and gusts, **Brine, a rideable giant salt crab** who outruns the
  cart off-road (R to whistle and ride), the **tide-balloon** (B to board
  and land) drifting over the whole sea with harbour lanterns hung from
  its ropes, and the **tide-skiff** (V to board) — a striped-sail harbour
  boat that runs fast in the deep flooded channels and grinds aground on
  dry salt, and **diving** (C in deep water) in a brass helmet with a
  lantern that burns under water — plus **Pell, a lantern-spirit
  companion**, **Mother Tide the great sea turtle**, and **3 rival
  couriers** racing the lamp road in coloured sails
- **The returning sea**: three flooded **tide channels** visibly widen and
  deepen as lamps, shrines and bells wake; **8 drowned bells** moored in
  the water ring as you sail through their ripples, each raising the tide
  further (all eight loose a festival)
- **The Sea Below**: press **C** in deep channel water to dive the sunken
  streets — **12 tide pearls** in giant clams (+3 shells each, all twelve
  loose a festival), a **lantern-breath** meter refilled at **bubble
  vents** and in **Mother Tide's slipstream**, coral gardens, fish
  schools, drowned ruins with lit windows, and safety from the wraiths,
  who cannot follow you down. Run out of breath and you burst to the
  surface a heart poorer
- **Salt wraiths after dark**: pale mist hunters rise wherever lamps are
  still unlit and chase your lantern (5 hearts; touch costs one, losing
  them all wakes you at the nearest lit lamp). **Q — lantern flare**
  banishes them, burning lighthouses are refuge they cannot cross, and
  dawn dissolves them
- **A living sky**: dawn, day, golden hour, dusk and night with stars, moon,
  an **aurora that brightens with every lamp and shrine lit**, meteor
  showers, and — once the lamps or shrines are complete — **fireworks and
  rising sky lanterns** over the port; rotating lamp beams, fireflies, bird
  flocks, wandering salt crabs, cloud shadows, **sandstorms**, **tide
  channels** that widen as the water returns, and the Dust Leviathan
- **An atlas that matches the world**: minimap with the gold route, a full
  parchment map (M) with inked coastlines, biome icons, town, races, relics,
  the shrine constellation, drowned bells, tide pearls, the tide-balloon
  and the Leviathan's position,
  plus a courier's journal (J) tracking every errand
- **Procedural audio**: wind, a plucked pentatonic melody, shell chimes, lamp bells
- **Autosave** in the browser; continue the crossing where you left it

## Controls

| Key | Action |
| --- | --- |
| WASD / arrows | Walk, steer the sail-cart / tide-skiff, or scuttle on Brine |
| E | Talk to a traveller · board / leave the cart · continue dialogue |
| R | Whistle for Brine · ride / dismount the giant crab |
| B | Board / land the tide-balloon (ring the harbour bell to summon it) |
| V | Board / leave the tide-skiff (whistle to call her down the channel) |
| C | Dive beneath the channel / surface — gather tide pearls, mind your breath |
| Q | Lantern flare — banish salt wraiths after dark |
| X | Abandon the current race |
| F | Light a lighthouse |
| Shift | Run · catch a gust in the cart / skiff · surge on Brine · surge while diving |
| Space | Brake |
| M / Tab | Open the parchment atlas |
| J | Courier's journal — lamps, letters, relics, races |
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

- `game/src/world.js` — biomes, lighthouses, landmarks, travellers, letters, races, relics, town, tide channels
- `game/src/terrain.js` — the painted dried sea: biome washes, salt cracks, tide pools, lamp road, port plaza
- `game/src/actors.js` — props, landmarks, lighthouses, people, crabs, the sail-cart
- `game/src/expansion.js` — Ember Port town life, Brine the giant crab, the Dust Leviathan, relics, race gates, tide channels
- `game/src/sky.js` — the tide-balloon, 9 sky shrines, Pell the lantern spirit, rival couriers, fireworks, sky lanterns, meteor showers
- `game/src/tide.js` — the returning sea: flooded channels, tide-skiff, 8 drowned bells, salt wraiths, lantern flare
- `game/src/deep.js` — the Sea Below: sunken first Ember Port, 12 tide pearls, bubble vents, Mother Tide, fish schools, the diver
- `game/src/hud.js` — quest card, minimap, parchment atlas, journal, dialogue, upgrades, title
- `game/src/audio.js` — procedural wind, melody, chimes and bells
- `game/src/shots.js` — the deterministic scenes behind the entry screenshots
- `game/src/main.js` — state, input, cart/mount physics, quests, races, weather, saving, render loop

Entered in [make.fun's best open world game bounty](https://make.fun/bounty/best-open-world-game-20261224-0000).
MIT licensed.
