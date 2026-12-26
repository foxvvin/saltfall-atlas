// world.js — the dried sea of Saltfall Atlas: its five biomes, seven tide
// lighthouses, fourteen landmarks, six travellers and twenty-four tide shells.
// Everything here is data and seeded generation; rendering lives in actors.js
// and terrain.js, the game loop in main.js.

export const WORLD = { w: 5200, h: 3800, name: "The Dried Sea" };

export const BIOMES = [
  { id: "coral", name: "Coral Forest", x: 0, y: 0, w: 1850, h: 1750,
    ground: "#7fb59a", deep: "#4d8a72", accent: "#ff8fa3", label: [760, 420] },
  { id: "salt", name: "Salt Flats", x: 500, y: 1200, w: 3100, h: 2000,
    ground: "#f2e4c4", deep: "#ddc491", accent: "#ffffff", label: [2050, 2620] },
  { id: "glass", name: "Glass Dunes", x: 3350, y: 0, w: 1850, h: 2250,
    ground: "#eec27f", deep: "#d99a4e", accent: "#9fe8e0", label: [4150, 1280] },
  { id: "wreck", name: "Shipwreck Graveyard", x: 0, y: 2650, w: 3500, h: 1150,
    ground: "#c9b18c", deep: "#9a7f5c", accent: "#5d7d84", label: [1650, 3450] },
  { id: "port", name: "Lighthouse Port", x: 3550, y: 2250, w: 1650, h: 1550,
    ground: "#e8cf9f", deep: "#c2a06d", accent: "#c8553d", label: [4400, 3450] },
];

// The quest chain, in the order the atlas suggests: a full loop of the world.
export const LIGHTHOUSES = [
  { id: "ember", name: "Ember Port Light", x: 4580, y: 2920, biome: "port",
    hue: "#c8553d", note: "The harbour lamp. It has not burned since the sea left." },
  { id: "glassspire", name: "Glassspire Light", x: 4720, y: 1480, biome: "glass",
    hue: "#2a9d8f", note: "Its lens is one dune fused by a lightning summer." },
  { id: "dunecrown", name: "Dune Crown Light", x: 3820, y: 620, biome: "glass",
    hue: "#e9c46a", note: "Sailors once read the wind from its turning crown." },
  { id: "coralmother", name: "Coral Mother Light", x: 940, y: 720, biome: "coral",
    hue: "#ef6f9c", note: "The coral grew around the tower and kept it standing." },
  { id: "saltpsalm", name: "Salt Psalm Light", x: 2380, y: 1820, biome: "salt",
    hue: "#1d7874", note: "Pilgrims sang the tide back here. The salt remembers." },
  { id: "wrecklantern", name: "Wreck Lantern Light", x: 1380, y: 3120, biome: "wreck",
    hue: "#577590", note: "Built from a hundred figureheads, all facing home." },
  { id: "lasttide", name: "Last Tide Light", x: 620, y: 2050, biome: "salt",
    hue: "#9b5de5", note: "The last lamp lit before the water went. Light it last." },
];

export const LANDMARKS = [
  { name: "Whale Rib Arch", x: 2050, y: 980, kind: "ribs" },
  { name: "Coral Cathedral", x: 520, y: 1180, kind: "cathedral" },
  { name: "Mirror Pool", x: 2750, y: 2550, kind: "pool" },
  { name: "Sunken Bell", x: 880, y: 2880, kind: "bell" },
  { name: "Broken Crown", x: 2350, y: 3300, kind: "hull" },
  { name: "Glass Obelisk", x: 4250, y: 900, kind: "obelisk" },
  { name: "Singing Stones", x: 3300, y: 1650, kind: "stones" },
  { name: "Salt Piano", x: 1750, y: 2250, kind: "piano" },
  { name: "Anchor Field", x: 3050, y: 3050, kind: "anchors" },
  { name: "Tide Clock", x: 4050, y: 2650, kind: "clock" },
  { name: "Kelp Gallows", x: 1250, y: 1500, kind: "kelp" },
  { name: "Ember Market", x: 4280, y: 3180, kind: "market" },
  { name: "Wind Harp", x: 3550, y: 480, kind: "harp" },
  { name: "The Cartographer's Stone", x: 2620, y: 1400, kind: "stone" },
];

export const NPCS = [
  { id: "mira", name: "Mira the Cartwright", x: 4210, y: 3260, coat: "#c8553d", hat: "#f2cc8f",
    lines: [
      "That sail-cart? I built her for the old sea roads. Wind does the rowing now.",
      "Light the seven lamps, courier. When the last one burns, the tide may remember us.",
      "One favour: take this parcel of sailcloth to Tovin in the Glass Dunes. He pays in shells.",
    ] },
  { id: "noor", name: "Captain Noor", x: 4420, y: 3120, coat: "#1d3557", hat: "#e63946",
    lines: [
      "I captained the Ember Gull. She sits in the graveyard now, still pointing at the horizon.",
      "Drive with the wind at your back and the cart flies. Fight it and she sulks.",
      "Press M and the atlas shows your route. A good captain always knows the next lamp.",
      "Hear that? Water in the old channels. Press V and take my tide-skiff — ring the eight drowned bells and the sea will rise to meet you.",
    ] },
  { id: "fen", name: "Old Fen", x: 1080, y: 980, coat: "#52796f", hat: "#cad2c5",
    lines: [
      "The coral still grows, you know. Slow as prayer, pink as a held breath.",
      "Salt crabs follow the old currents. Watch them and you will never be lost.",
      "The Coral Mother kept her lamp through every storm. She is waiting for a hand, not a hero.",
    ] },
  { id: "tovin", name: "Tovin the Glassblower", x: 4380, y: 1180, coat: "#bc6c25", hat: "#606c38",
    lines: [
      "Dune glass sings when the sandstorm comes. I bottle the sound and sell it to insomniacs.",
      "A bigger sail, sturdier wheels, a brighter lantern — shells buy all three. Press U.",
      "If Mira sent sailcloth, tell her the desert thanks her. And take these shells.",
    ] },
  { id: "pippa", name: "Pippa the Shell-Diver", x: 2820, y: 2480, coat: "#2a9d8f", hat: "#f4a261",
    lines: [
      "Twenty-four tide shells hide in this sea-that-was. They glow at dusk. I have counted twice.",
      "Gather eight and I will teach your lantern to call the rest. Well — Mira will, for shells.",
      "The Mirror Pool shows the sky it misses. Stand still and you can hear gulls.",
    ] },
  { id: "brack", name: "Sister Brack", x: 1620, y: 3260, coat: "#5e548e", hat: "#e0b1cb",
    lines: [
      "Every wreck here is a letter the sea never delivered. I read them aloud on Sundays.",
      "The Wreck Lantern's figureheads all face home. Light it and they will see the way.",
      "Sandstorms strip the paint and the pride. Shelter by a hull and wait them out.",
      "After dark the salt wraiths hunt your lantern, courier. Flare it with Q, or stand in a lit lamp's light where they cannot follow.",
    ] },
];

// Twenty-four tide shells, tucked by landmarks and along the lamp road.
export const SHELLS = [
  [4380, 3020], [4750, 2750], [4900, 1900], [4550, 1320], [4180, 760], [3680, 520],
  [3180, 760], [2620, 1080], [2080, 900], [1500, 620], [1010, 560], [560, 940],
  [430, 1420], [700, 1960], [1180, 2380], [1720, 2180], [2280, 1720], [2680, 2050],
  [2820, 2620], [3220, 2920], [2520, 3220], [1820, 3080], [1260, 2980], [760, 3320],
].map(([x, y], i) => ({ id: i, x, y }));

// Twelve lost atlas pages: the cartographer's own relics, one per landmark
// cluster. Gathering them fills the journal and pays out in shells.
export const RELICS = [
  { name: "Page of Currents", x: 2110, y: 905 },
  { name: "Page of Coral Songs", x: 585, y: 1110 },
  { name: "Page of the Mirror Sky", x: 2815, y: 2475 },
  { name: "Page of the Sunken Bell", x: 945, y: 2810 },
  { name: "Page of the Broken Crown", x: 2415, y: 3235 },
  { name: "Page of Glass Light", x: 4315, y: 835 },
  { name: "Page of Singing Stones", x: 3365, y: 1585 },
  { name: "Page of the Salt Piano", x: 1815, y: 2185 },
  { name: "Page of Anchors", x: 3115, y: 2985 },
  { name: "Page of the Tide Clock", x: 4115, y: 2585 },
  { name: "Page of the Wind Harp", x: 3615, y: 415 },
  { name: "Page of Ember Market", x: 4345, y: 3115 },
].map((r, i) => ({ id: i, ...r }));

// Six letters the dried sea never delivered. The courier carries each one
// from its writer to its reader, in order, across the whole map.
export const LETTERS = [
  { from: "noor", to: "brack", item: "Captain Noor's harbour log" },
  { from: "brack", to: "fen", item: "Sister Brack's wreck-reading" },
  { from: "fen", to: "pippa", item: "Old Fen's coral cutting" },
  { from: "pippa", to: "tovin", item: "Pippa's shell tally" },
  { from: "tovin", to: "mira", item: "Tovin's bottled storm-sound" },
  { from: "mira", to: "noor", item: "Mira's new sail plan" },
];

// Three sail-cart checkpoint races: drive the glowing gates in order,
// beat the par time, and the harbour pays in shells.
export const RACES = [
  { id: "harbour", name: "Harbour Dash", par: 55, gates: [
    [4520, 3060], [4750, 2720], [4880, 2280], [4720, 1900], [4480, 1620]] },
  { id: "coral", name: "Coral Slalom", par: 60, gates: [
    [1250, 1420], [1020, 1120], [760, 900], [560, 620], [820, 420]] },
  { id: "salt", name: "Salt Psalm Sprint", par: 58, gates: [
    [1720, 2320], [1980, 2180], [2260, 2240], [2400, 2520], [2180, 2720]] },
];

// Ember Port is a living town now: fourteen houses with lit windows,
// eight striped market stalls, five beached boats and strings of bunting
// over the plaza. Coordinates cluster around the Ember Market landmark.
export const HOUSES = [
  [3980, 3020, "#c8553d"], [4120, 2960, "#2a9d8f"], [4460, 3000, "#e9c46a"],
  [4620, 3080, "#577590"], [4780, 3000, "#bc6c25"], [3920, 3220, "#577590"],
  [4060, 3380, "#bc6c25"], [4520, 3360, "#c8553d"], [4700, 3300, "#2a9d8f"],
  [4860, 3220, "#e9c46a"], [4180, 3520, "#2a9d8f"], [4400, 3560, "#577590"],
  [4640, 3520, "#c8553d"], [4880, 3480, "#bc6c25"],
].map(([x, y, roof], i) => ({ id: i, x, y, roof, scale: 0.9 + (i % 4) * 0.14 }));

export const STALLS = [
  [4200, 3100, "#c8553d"], [4330, 3060, "#2a9d8f"], [4460, 3120, "#e9c46a"],
  [4150, 3230, "#577590"], [4410, 3250, "#ef6f9c"], [4280, 3340, "#bc6c25"],
  [4550, 3200, "#2a9d8f"], [4050, 3130, "#e9c46a"],
].map(([x, y, awning], i) => ({ id: i, x, y, awning }));

export const BOATS = [
  [4920, 2820, "#c8553d"], [4980, 3020, "#2a9d8f"], [4900, 3380, "#577590"],
  [3820, 3420, "#bc6c25"], [3720, 3180, "#e9c46a"],
].map(([x, y, hull], i) => ({ id: i, x, y, hull, flip: i % 2 ? -1 : 1 }));

export const BUNTING = [
  [[4060, 3000], [4460, 3000]], [[4120, 3140], [4550, 3140]],
  [[4200, 3320], [4620, 3320]], [[3980, 3200], [4060, 3380]],
  [[4460, 3000], [4780, 3000]],
];

// Eighteen townsfolk wander the port plaza, market and dockside.
export const TOWNSFOLK = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: 4020 + ((i * 173) % 760),
  y: 3040 + ((i * 211) % 440),
  coat: ["#c8553d", "#2a9d8f", "#577590", "#bc6c25", "#5e548e", "#52796f"][i % 6],
  hat: ["#f2cc8f", "#cad2c5", "#e0b1cb", "#f4a261"][i % 4],
  phase: i * 1.37,
  range: 60 + (i % 5) * 26,
}));

// Tide channels: the routes the returning water will take, drawn as
// ribbons that widen and brighten with every lamp lit.
export const TIDE_CHANNELS = [
  [[5200, 2700], [4700, 2820], [4300, 3060], [3900, 3300], [3300, 3180], [2750, 2550]],
  [[0, 1500], [620, 2050], [1150, 2350], [1750, 2250], [2380, 1820], [3050, 1650], [3950, 1750], [4600, 2050], [5200, 1900]],
  [[940, 0], [940, 720], [1150, 1250], [1500, 1900], [1750, 2600], [1380, 3120], [880, 3400], [700, 3800]],
];

export const START = { x: 4300, y: 3320 };
export const CART_START = { x: 4385, y: 3365, angle: -0.5 };

// The lamp road: the route the atlas draws between the seven lights.
export const ROAD = [
  [4300, 3320], [4580, 2920], [4720, 2150], [4720, 1480], [4450, 950],
  [3820, 620], [3050, 700], [2050, 860], [940, 720], [1150, 1350],
  [1750, 1650], [2380, 1820], [2250, 2500], [1750, 2950], [1380, 3120],
  [950, 2650], [620, 2050],
];

// Deterministic RNG so every visit grows the same world.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function biomeAt(x, y) {
  if (x > 3550 && y > 2250) return BIOMES[4];
  if (y > 2650) return BIOMES[3];
  if (x < 1850 && y < 1750) return BIOMES[0];
  if (x > 3350) return BIOMES[2];
  return BIOMES[1];
}

function distToRoad(x, y) {
  let best = Infinity;
  for (let i = 0; i < ROAD.length - 1; i++) {
    const [ax, ay] = ROAD[i], [bx, by] = ROAD[i + 1];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(x - (ax + dx * t), y - (ay + dy * t)));
  }
  return best;
}

const PROP_KINDS = {
  coral: ["coralTree", "coralTree", "coralFan", "kelp", "shellRock", "coralTree"],
  salt: ["saltSpire", "saltCrystal", "crackedRock", "deadTree", "saltSpire", "tuft"],
  glass: ["glassShard", "duneRock", "glassShard", "deadTree", "tuft", "glassFlower"],
  wreck: ["mast", "hullPiece", "barrel", "anchor", "kelp", "shellRock"],
  port: ["tent", "barrel", "crate", "lampPost", "palm", "crate"],
};

// Scatter ~1100 props, denser in the forest and port, sparse on the flats.
export function generateProps(seed = 20261224) {
  const rnd = mulberry32(seed);
  const props = [];
  const keepOut = [
    ...LIGHTHOUSES.map((l) => [l.x, l.y, 190]),
    ...NPCS.map((n) => [n.x, n.y, 90]),
    ...LANDMARKS.map((l) => [l.x, l.y, 150]),
    [START.x, START.y, 160],
  ];
  for (let i = 0; i < 2600 && props.length < 1150; i++) {
    const x = 120 + rnd() * (WORLD.w - 240);
    const y = 140 + rnd() * (WORLD.h - 280);
    const biome = biomeAt(x, y);
    const density = { coral: 0.95, salt: 0.42, glass: 0.62, wreck: 0.8, port: 0.58 }[biome.id];
    if (rnd() > density) continue;
    if (distToRoad(x, y) < 95) continue;
    if (keepOut.some(([kx, ky, kr]) => Math.hypot(x - kx, y - ky) < kr)) continue;
    const kinds = PROP_KINDS[biome.id];
    const kind = kinds[Math.floor(rnd() * kinds.length)];
    const big = ["coralTree", "mast", "hullPiece", "tent", "palm", "deadTree", "crate", "barrel"].includes(kind);
    props.push({
      kind, x, y, biome: biome.id,
      scale: 0.75 + rnd() * 0.8,
      flip: rnd() < 0.5 ? -1 : 1,
      tint: rnd(),
      radius: big ? 26 : 0,
      sway: rnd() * Math.PI * 2,
    });
  }
  return props.sort((a, b) => a.y - b.y);
}

// Salt crabs patrol the old currents; birds cross on the wind.
export function generateCrabs(seed = 777) {
  const rnd = mulberry32(seed);
  return Array.from({ length: 16 }, (_, i) => ({
    id: i,
    x: 400 + rnd() * 4400, y: 400 + rnd() * 3000,
    angle: rnd() * Math.PI * 2, speed: 14 + rnd() * 22,
    phase: rnd() * Math.PI * 2, hue: ["#e76f51", "#f4a261", "#d62828"][i % 3],
  }));
}
