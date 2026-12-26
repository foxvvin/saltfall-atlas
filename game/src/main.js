// main.js — Saltfall Atlas: a courier crosses a dried sea to light seven
// tide lighthouses and wake nine sky shrines, on foot, by sail-cart,
// astride a giant crab, under a striped tide-balloon and aboard a
// tide-skiff on the flooding channels, ringing eight drowned bells while
// salt wraiths hunt the lantern after dark, and diving beneath the
// channels to the sunken first Ember Port for twelve tide pearls. This file owns
// state, input, physics, quests, the
// day/night and sandstorm cycle, saving, and the render loop that y-sorts
// the world so lighthouses and coral trees stand over the courier.

import {
  WORLD, LIGHTHOUSES, LANDMARKS, NPCS, SHELLS, START, CART_START,
  RELICS, LETTERS, RACES, HOUSES, STALLS, BOATS, BUNTING, TOWNSFOLK,
  generateProps, generateCrabs, biomeAt,
} from "./world.js";
import {
  drawHouse, drawStall, drawBoat, drawBunting, drawTownsfolk,
  drawGiantCrab, drawLeviathan, drawRelic, drawRaceGate, drawTideChannels,
} from "./expansion.js";
import { paintTerrain, TERRAIN_SCALE } from "./terrain.js";
import {
  drawProp, drawLandmark, drawLighthouse, drawPerson, drawSailCart,
  drawCrab, drawShell,
} from "./actors.js";
import { drawHud, UPGRADE_DEFS } from "./hud.js";
import {
  SKY_SHRINES, RIVAL_CARAVAN, rivalCartAt, drawRivalCart, drawSkyShrine,
  drawTideBalloon, drawBalloonShadow, drawLanternSpirit, createFirework,
  updateFireworks, drawFireworks, drawSkyLanterns, drawMeteorShower,
} from "./sky.js";
import { AtlasAudio } from "./audio.js";
import { applyShot } from "./shots.js";
import {
  TIDE_BELLS, tideLevel, nearestChannel, drawFloodWater,
  drawTideBell, drawTideSkiff, drawWraith, drawFlare,
} from "./tide.js";
import {
  TIDE_PEARLS, BUBBLE_VENTS, turtleAt, drawUnderwater,
} from "./deep.js";

const SAVE_KEY = "saltfall-atlas-v1";
const canvas = document.getElementById("game");
const g = canvas.getContext("2d");
const statusEl = document.getElementById("status");

const state = {
  screen: "title",
  time: 0,
  dayT: 0.64,
  player: { x: START.x, y: START.y, angle: -0.6, walk: 0, moving: false, vx: 0, vy: 0 },
  cart: { x: CART_START.x, y: CART_START.y, angle: CART_START.angle, speed: 0, vx: 0, vy: 0, wheel: 0 },
  driving: false,
  camera: { x: 4450, y: 3020, zoom: 1 },
  keys: new Set(),
  mouse: { x: 0, y: 0, down: false, dragX: 0, dragY: 0 },
  lit: new Set(),
  shells: 0,
  shellsFound: new Set(),
  upgrades: { sail: 0, wheels: 0, lantern: 0 },
  windAngle: -0.4,
  storm: 0,
  stormTimer: 75,
  dialogue: null,
  prompt: null,
  toast: null,
  showMap: false,
  showUpgrades: false,
  paused: false,
  waypoint: null,
  parcel: "none", // none | carrying | delivered
  pippaRewarded: false,
  mount: { x: 4160, y: 3420, angle: -0.6, speed: 0 },
  riding: false,
  leviathan: { x: 2100, y: 1250, angle: 0.2 },
  relicsFound: new Set(),
  letterStage: 0, // index into LETTERS
  letterCarrying: false,
  race: null, // { id, gate, startedAt }
  raceBest: {},
  showJournal: false,
  talkedTo: new Set(),
  hasSave: false,
  titleButtons: [],
  particles: [],
  birds: [],
  birdTimer: 6,
  victoryTimer: 0,
  saveTimer: 0,
  // The Sky Returns: tide-balloon, constellation shrines, lantern spirit.
  balloon: { x: 4460, y: 3180, angle: -0.4, vx: 0, vy: 0, alt: 0 },
  flying: false,
  shrinesLit: new Set(),
  spirit: { x: START.x + 64, y: START.y - 70 },
  fireworks: [],
  fireworkTimer: 0,
  shot: null,
  // The Tide Wakes: flooded channels, the tide-skiff, drowned bells,
  // salt wraiths after dark, hearts and the lantern flare.
  skiff: { x: 4330, y: 3090, angle: -0.7, speed: 0, vx: 0, vy: 0 },
  sailing: false,
  bellsRung: new Set(),
  hearts: 5,
  wraiths: [],
  wraithTimer: 5,
  wraithsBanished: 0,
  flareAge: 99,
  flareCooldown: 0,
  hurtTimer: 0,
  groundedToastAt: 0,
  // The Sea Below: diving the flooded channels to the sunken first
  // Ember Port, 12 tide pearls, lantern-breath and Mother Tide.
  diving: false,
  pearlsFound: new Set(),
  oxygen: 100,
  turtleToasted: false,
  breathToastAt: 0,
};

const props = generateProps();
const crabs = generateCrabs();
const terrain = paintTerrain();
const audio = new AtlasAudio();
const view = { w: 1280, h: 800, dpr: 1 };

try {
  state.hasSave = Boolean(localStorage.getItem(SAVE_KEY));
} catch { state.hasSave = false; }

const shotName = new URLSearchParams(location.search).get("shot");
if (shotName) {
  applyShot(state, shotName);
  if (shotName === "cover") {
    seedDustTrail();
    for (let i = 0; i < 7; i++) {
      state.birds.push({
        x: 1760 + i * 52, y: 1440 + Math.abs(i - 3) * 30,
        vx: 128, phase: i * 0.9,
      });
    }
  }
}

// ---------------------------------------------------------------- input
addEventListener("resize", resize);
function resize() {
  view.dpr = Math.min(2, devicePixelRatio || 1);
  view.w = innerWidth; view.h = innerHeight;
  canvas.width = Math.round(view.w * view.dpr);
  canvas.height = Math.round(view.h * view.dpr);
}
resize();

addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "tab"].includes(key)) e.preventDefault();
  if (e.repeat) return;
  state.keys.add(key);
  audio.ensure();
  handleKeyPress(key);
});
addEventListener("keyup", (e) => state.keys.delete(e.key.toLowerCase()));
addEventListener("blur", () => state.keys.clear());

canvas.addEventListener("pointermove", (e) => {
  state.mouse.x = e.clientX; state.mouse.y = e.clientY;
  if (state.mouse.down && state.screen === "play" && !state.showMap) {
    state.camera.x -= (e.clientX - state.mouse.dragX) / state.camera.zoom;
    state.camera.y -= (e.clientY - state.mouse.dragY) / state.camera.zoom;
    state.mouse.dragX = e.clientX; state.mouse.dragY = e.clientY;
    state.mouse.dragged = true;
  }
});
canvas.addEventListener("pointerdown", (e) => {
  audio.ensure();
  state.mouse.down = true;
  state.mouse.dragX = e.clientX; state.mouse.dragY = e.clientY;
  state.mouse.dragged = false;
});
canvas.addEventListener("pointerup", (e) => {
  state.mouse.down = false;
  if (!state.mouse.dragged) handleClick(e.clientX, e.clientY);
});
addEventListener("wheel", (e) => {
  if (state.screen !== "play") return;
  state.camera.zoom = clamp(state.camera.zoom * (e.deltaY < 0 ? 1.09 : 0.92), 0.62, 1.45);
}, { passive: true });

function handleKeyPress(key) {
  if (state.screen === "title") {
    if (key === "enter" || key === " ") startGame(state.hasSave);
    return;
  }
  if (state.screen === "victory") {
    if (key === "enter" || key === " ") state.screen = "play";
    return;
  }
  if (key === "p") { state.paused = !state.paused; return; }
  if (key === "o") { toast(audio.toggleMute() ? "Sound off" : "Sound on"); return; }
  if (state.paused) return;
  if (key === "m" || key === "tab") { state.showMap = !state.showMap; state.showUpgrades = false; state.showJournal = false; return; }
  if (key === "u") { state.showUpgrades = !state.showUpgrades; state.showMap = false; state.showJournal = false; return; }
  if (key === "j") { state.showJournal = !state.showJournal; state.showMap = false; state.showUpgrades = false; return; }
  if (key === "escape") {
    state.showMap = false; state.showUpgrades = false; state.showJournal = false; state.dialogue = null;
    return;
  }
  if (state.showUpgrades && ["1", "2", "3"].includes(key)) {
    buyUpgrade(UPGRADE_DEFS[Number(key) - 1]);
    return;
  }
  if (state.showMap || state.showUpgrades || state.showJournal) return;
  if (key === "e") interact();
  if (key === "f") lightNearestLamp();
  if (key === "r") toggleMount();
  if (key === "b") toggleBalloon();
  if (key === "v") toggleSkiff();
  if (key === "c") toggleDive();
  if (key === "q") lanternFlare();
  if (key === "x" && state.race) {
    const race = RACES.find((r) => r.id === state.race.id);
    state.race = null;
    toast(`${race.name} abandoned — the gates will wait for a fairer wind`);
  }
}

function handleClick(mx, my) {
  if (state.screen === "title") {
    const button = state.titleButtons.find((b) =>
      mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h);
    if (button) startGame(button.id === "continue");
    return;
  }
  if (state.screen === "victory") { state.screen = "play"; return; }
  if (state.dialogue) { advanceDialogue(); return; }
  if (state.showMap) { state.showMap = false; return; }
  if (state.showUpgrades) { state.showUpgrades = false; return; }
  // Click the world to drop a waypoint on the atlas route.
  const world = screenToWorld(mx, my);
  state.waypoint = {
    x: clamp(world.x, 120, WORLD.w - 120),
    y: clamp(world.y, 120, WORLD.h - 120),
  };
  burst(state.waypoint.x, state.waypoint.y, "#ef476f", 10, 60);
  toast("Waypoint marked on the atlas");
}

function screenToWorld(mx, my) {
  return {
    x: state.camera.x + (mx - view.w / 2) / state.camera.zoom,
    y: state.camera.y + (my - view.h / 2) / state.camera.zoom,
  };
}

// ---------------------------------------------------------------- game flow
function startGame(continueSave) {
  if (continueSave && loadGame()) {
    toast("Welcome back, courier");
  } else {
    resetGame();
    toast("Light the Ember Port Light — board your sail-cart with E");
  }
  state.screen = "play";
  state.camera.x = state.player.x;
  state.camera.y = state.player.y;
  announce("The crossing begins. Light the seven tide lighthouses.");
}

function resetGame() {
  state.player = { x: START.x, y: START.y, angle: -0.6, walk: 0, moving: false, vx: 0, vy: 0 };
  state.cart = { x: CART_START.x, y: CART_START.y, angle: CART_START.angle, speed: 0, vx: 0, vy: 0, wheel: 0 };
  state.driving = false;
  state.lit = new Set();
  state.shells = 0;
  state.shellsFound = new Set();
  state.upgrades = { sail: 0, wheels: 0, lantern: 0 };
  state.parcel = "none";
  state.pippaRewarded = false;
  state.mount = { x: 4160, y: 3420, angle: -0.6, speed: 0 };
  state.riding = false;
  state.relicsFound = new Set();
  state.letterStage = 0;
  state.letterCarrying = false;
  state.race = null;
  state.raceBest = {};
  state.talkedTo = new Set();
  state.balloon = { x: 4460, y: 3180, angle: -0.4, vx: 0, vy: 0, alt: 0 };
  state.flying = false;
  state.shrinesLit = new Set();
  state.spirit = { x: START.x + 64, y: START.y - 70 };
  state.fireworks = [];
  state.skiff = { x: 4330, y: 3090, angle: -0.7, speed: 0, vx: 0, vy: 0 };
  state.sailing = false;
  state.bellsRung = new Set();
  state.hearts = 5;
  state.wraiths = [];
  state.wraithTimer = 5;
  state.wraithsBanished = 0;
  state.flareAge = 99;
  state.flareCooldown = 0;
  state.hurtTimer = 0;
  state.diving = false;
  state.pearlsFound = new Set();
  state.oxygen = 100;
  state.turtleToasted = false;
  state.dayT = 0.4;
  state.waypoint = null;
  state.dialogue = null;
}

function saveGame() {
  if (state.shot) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      player: { x: state.player.x, y: state.player.y },
      cart: { x: state.cart.x, y: state.cart.y, angle: state.cart.angle },
      driving: state.driving,
      lit: [...state.lit],
      shells: state.shells,
      shellsFound: [...state.shellsFound],
      upgrades: state.upgrades,
      parcel: state.parcel,
      pippaRewarded: state.pippaRewarded,
      mount: { x: state.mount.x, y: state.mount.y, angle: state.mount.angle },
      riding: state.riding,
      relicsFound: [...state.relicsFound],
      letterStage: state.letterStage,
      letterCarrying: state.letterCarrying,
      raceBest: state.raceBest,
      shrinesLit: [...state.shrinesLit],
      balloon: { x: state.balloon.x, y: state.balloon.y, angle: state.balloon.angle },
      race: state.race ? { id: state.race.id, gate: state.race.gate, elapsed: state.time - state.race.startedAt } : null,
      skiff: { x: state.skiff.x, y: state.skiff.y, angle: state.skiff.angle },
      sailing: state.sailing,
      bellsRung: [...state.bellsRung],
      hearts: state.hearts,
      wraithsBanished: state.wraithsBanished,
      pearlsFound: [...state.pearlsFound],
      dayT: state.dayT,
    }));
    state.hasSave = true;
  } catch { /* private mode: the crossing still goes on */ }
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const save = JSON.parse(raw);
    resetGame();
    state.player.x = save.player.x; state.player.y = save.player.y;
    state.cart.x = save.cart.x; state.cart.y = save.cart.y;
    state.cart.angle = save.cart.angle;
    state.driving = Boolean(save.driving);
    state.lit = new Set(save.lit);
    state.shells = save.shells;
    state.shellsFound = new Set(save.shellsFound);
    state.upgrades = save.upgrades;
    state.parcel = save.parcel;
    state.pippaRewarded = Boolean(save.pippaRewarded);
    if (save.mount) state.mount = { ...save.mount, speed: 0 };
    state.riding = Boolean(save.riding);
    state.relicsFound = new Set(save.relicsFound || []);
    state.letterStage = save.letterStage || 0;
    state.letterCarrying = Boolean(save.letterCarrying);
    state.raceBest = save.raceBest || {};
    state.shrinesLit = new Set(save.shrinesLit || []);
    if (save.balloon) state.balloon = { ...save.balloon, vx: 0, vy: 0, alt: 0 };
    state.flying = false;
    if (save.race) {
      state.race = { id: save.race.id, gate: save.race.gate, startedAt: state.time - (save.race.elapsed || 0) };
    }
    // v3 saves predate the tide: every field below defaults safely.
    if (save.skiff) state.skiff = { ...save.skiff, speed: 0, vx: 0, vy: 0 };
    state.sailing = Boolean(save.sailing);
    state.bellsRung = new Set(save.bellsRung || []);
    state.hearts = save.hearts ?? 5;
    state.wraithsBanished = save.wraithsBanished || 0;
    // v4 saves predate the deep: pearls default safely, never mid-dive.
    state.pearlsFound = new Set(save.pearlsFound || []);
    state.diving = false;
    state.oxygen = 100;
    state.dayT = save.dayT ?? 0.4;
    return true;
  } catch { return false; }
}

function toast(text) {
  state.toast = { text, until: state.time + 3.6 };
  announce(text);
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

// ---------------------------------------------------------------- interaction
function nearestNpc(maxDist = 120) {
  let best = null, bestD = maxDist;
  for (const npc of NPCS) {
    const d = Math.hypot(npc.x - state.player.x, npc.y - state.player.y);
    if (d < bestD) { best = npc; bestD = d; }
  }
  return best;
}

function nearestLamp(maxDist = 170) {
  let best = null, bestD = maxDist;
  for (const lh of LIGHTHOUSES) {
    const d = Math.hypot(lh.x - state.player.x, lh.y - state.player.y);
    if (d < bestD) { best = lh; bestD = d; }
  }
  return best;
}

function toggleMount() {
  if (state.driving || state.dialogue || state.flying || state.sailing || state.diving) return;
  if (state.riding) {
    state.riding = false;
    state.player.x = state.mount.x - 90;
    state.player.y = state.mount.y + 46;
    state.mount.speed = 0;
    toast("You slide down Brine's shell. She waits, patient as a harbour.");
    saveGame();
    return;
  }
  const d = Math.hypot(state.mount.x - state.player.x, state.mount.y - state.player.y);
  if (d < 210) {
    state.riding = true;
    audio.sailFlap();
    toast("Riding Brine the giant salt crab — WASD to scuttle, Shift to surge, R to dismount");
  } else {
    // Whistle: Brine comes scuttling across the salt to the courier.
    state.mount.x = state.player.x + 150;
    state.mount.y = state.player.y + 60;
    state.mount.angle = Math.atan2(state.player.y - state.mount.y, state.player.x - state.mount.x);
    burst(state.mount.x, state.mount.y, "#f4845f", 22, 150);
    toast("You whistle. Brine comes scuttling — press R again to ride");
  }
  saveGame();
}

function interact() {
  if (state.diving) { toggleDive(); return; }
  if (state.dialogue) { advanceDialogue(); return; }
  if (state.sailing) { toggleSkiff(); return; }
  if (state.flying) { toggleBalloon(); return; }
  if (state.riding) { toggleMount(); return; }
  if (!state.driving) {
    const npc = nearestNpc();
    if (npc) {
      state.dialogue = { npc, line: 0 };
      state.talkedTo.add(npc.id);
      return;
    }
  }
  const cartDist = Math.hypot(state.cart.x - state.player.x, state.cart.y - state.player.y);
  if (state.driving) {
    state.driving = false;
    state.player.x = state.cart.x - 70;
    state.player.y = state.cart.y + 34;
    state.cart.speed *= 0.3;
    toast("You step down onto the salt");
    saveGame();
  } else if (cartDist < 150) {
    state.driving = true;
    audio.sailFlap();
    toast("Wind in the sail — W to roll, A/D to steer, Shift for a gust");
    saveGame();
  }
}

function advanceDialogue() {
  const d = state.dialogue;
  if (!d) return;
  if (d.line < d.npc.lines.length - 1) { d.line++; return; }
  state.dialogue = null;
  let letterToast = null;
  // The letter chain: six undelivered letters, carried in order.
  const letter = LETTERS[state.letterStage];
  if (letter && !state.letterCarrying && d.npc.id === letter.from) {
    state.letterCarrying = true;
    const reader = NPCS.find((n) => n.id === letter.to);
    letterToast = `Letter taken: carry ${letter.item} to ${reader.name} (${state.letterStage + 1}/6)`;
    toast(letterToast);
    saveGame();
    if (!((d.npc.id === "mira" && state.parcel === "none") ||
          (d.npc.id === "tovin" && state.parcel === "carrying"))) return;
  } else 
  if (letter && state.letterCarrying && d.npc.id === letter.to) {
    state.letterCarrying = false;
    state.letterStage++;
    state.shells += 4;
    audio.chime();
    letterToast = state.letterStage >= LETTERS.length
      ? "Last letter delivered — the dried sea has no undelivered mail. +4 shells"
      : `Delivered ${letter.item} — +4 shells. ${LETTERS.length - state.letterStage} letters remain`;
    toast(letterToast);
    saveGame();
    if (!((d.npc.id === "mira" && state.parcel === "none") ||
          (d.npc.id === "tovin" && state.parcel === "carrying"))) return;
  }
  // Side quests resolve as the conversation ends.
  if (d.npc.id === "mira" && state.parcel === "none") {
    state.parcel = "carrying";
    toast(letterToast
      ? `${letterToast} · Parcel taken: Mira's sailcloth for Tovin`
      : "Parcel taken: deliver Mira's sailcloth to Tovin in the Glass Dunes");
  } else if (d.npc.id === "tovin" && state.parcel === "carrying") {
    state.parcel = "delivered";
    state.shells += 5;
    audio.chime();
    toast(letterToast
      ? `${letterToast} · Sailcloth delivered — +5 shells`
      : "Sailcloth delivered — Tovin pays 5 tide shells");
  } else if (d.npc.id === "pippa" && !state.pippaRewarded && state.shellsFound.size >= 8) {
    state.pippaRewarded = true;
    state.shells += 3;
    audio.chime();
    toast("Pippa counts your shells and adds 3 of her own");
  }
  saveGame();
}

function lightNearestLamp() {
  if (state.diving) return;
  const lh = nearestLamp();
  if (!lh) return;
  if (state.lit.has(lh.id)) { toast(`${lh.name} already burns`); return; }
  state.lit.add(lh.id);
  state.shells += 2;
  audio.lampBell();
  burst(lh.x, lh.y - 300, "#ffd166", 46, 240);
  burst(lh.x, lh.y - 120, lh.hue, 30, 180);
  if (state.lit.size >= LIGHTHOUSES.length) {
    state.victoryTimer = 2.4;
    launchFireworks(7);
    toast(`${lh.name} burns — all seven lamps are lit`);
  } else {
    const next = LIGHTHOUSES.find((l) => !state.lit.has(l.id));
    toast(`${lh.name} lit (${state.lit.size}/7) — next, the ${next.name}`);
  }
  announce(`${lh.name} lit. ${state.lit.size} of 7 lamps burning.`);
  saveGame();
}

// The tide-balloon: B boards it where it is moored, B again lands.
// Far from it, B rings the harbour bell and Mira's crew walks it over.
function toggleBalloon() {
  if (state.driving || state.riding || state.dialogue || state.sailing || state.diving) return;
  if (state.flying) {
    state.flying = false;
    state.balloon.alt = 0;
    state.balloon.vx = 0; state.balloon.vy = 0;
    state.player.x = state.balloon.x - 86;
    state.player.y = state.balloon.y + 54;
    burst(state.balloon.x, state.balloon.y + 40, "#f2cc8f", 18, 120);
    toast("The tide-balloon settles onto the salt. B to fly again");
    saveGame();
    return;
  }
  const d = Math.hypot(state.balloon.x - state.player.x, state.balloon.y - state.player.y);
  if (d < 240) {
    state.flying = true;
    audio.sailFlap();
    toast("Aboard the tide-balloon — WASD to drift, Shift for a following wind, B to land");
  } else {
    state.balloon.x = state.player.x + 170;
    state.balloon.y = state.player.y - 40;
    state.balloon.alt = 0;
    burst(state.balloon.x, state.balloon.y - 160, "#f4845f", 24, 160);
    toast("You ring the harbour bell. The tide-balloon is walked over — press B to board");
  }
  saveGame();
}

function updateBalloon(dt) {
  const b = state.balloon;
  const input = inputVector();
  const top = state.keys.has("shift") ? 760 : 540;
  const windX = Math.cos(state.windAngle) * 92;
  const windY = Math.sin(state.windAngle) * 52;
  const targetVx = (input.active ? input.x * top : 0) + windX;
  const targetVy = (input.active ? input.y * top * 0.86 : 0) + windY;
  const blend = 1 - Math.exp(-0.85 * dt);
  b.vx += (targetVx - b.vx) * blend;
  b.vy += (targetVy - b.vy) * blend;
  if (input.active) b.angle = Math.atan2(input.y, input.x);
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.alt += (1 - b.alt) * Math.min(1, dt * 1.6);
  clampToWorld(b);
  state.player.x = b.x;
  state.player.y = b.y;
  state.player.angle = b.angle;
  if (Math.random() < dt * 9) {
    spawnParticle(b.x - 30 + Math.random() * 60, b.y - 60, "rgba(255,224,140,0.65)", 26, 6);
  }
}

// Lighting a sky shrine: walk or fly into its ring of stones.
function collectShrines() {
  for (const shrine of SKY_SHRINES) {
    if (state.shrinesLit.has(shrine.id)) continue;
    const reach = state.flying ? 190 : 108;
    if (Math.hypot(shrine.x - state.player.x, shrine.y - state.player.y) < reach) {
      state.shrinesLit.add(shrine.id);
      state.shells += 3;
      audio.lampBell();
      burst(shrine.x, shrine.y - 150, shrine.hue, 44, 230);
      if (state.shrinesLit.size >= SKY_SHRINES.length) {
        state.shells += 10;
        toast("All nine sky shrines burn — the constellation of the Returning Tide is whole. +13 shells");
        launchFireworks(7);
      } else {
        toast(`${shrine.name} wakes (${state.shrinesLit.size}/9 sky shrines) — +3 shells`);
      }
      announce(`${shrine.name} lit. ${state.shrinesLit.size} of 9 sky shrines burning.`);
      saveGame();
    }
  }
}

// ---------------------------------------------------------------- the tide
// The tide-skiff: V boards her where she floats, V again steps ashore.
// Far from her, V calls her along the flooded channel to the water
// nearest the courier — the channels now reach most of the sea.
function toggleSkiff() {
  if (state.driving || state.riding || state.flying || state.dialogue || state.diving) return;
  if (state.sailing) {
    state.sailing = false;
    state.skiff.speed *= 0.25;
    // Step ashore beside the skiff herself, wherever she floats or grounds.
    state.player.x = state.skiff.x + 96;
    state.player.y = state.skiff.y + 58;
    clampToWorld(state.player);
    toast("You step ashore from the tide-skiff. V to sail again");
    saveGame();
    return;
  }
  const d = Math.hypot(state.skiff.x - state.player.x, state.skiff.y - state.player.y);
  if (d < 230) {
    state.sailing = true;
    state.player.x = state.skiff.x;
    state.player.y = state.skiff.y;
    audio.sailFlap();
    toast("Aboard the tide-skiff — W to sail, A/D to steer, Shift for a gust, V to land. Ring the drowned bells!");
  } else {
    const bank = nearestChannel(state.player.x, state.player.y);
    state.skiff.x = bank.x;
    state.skiff.y = bank.y;
    state.skiff.angle = Math.atan2(state.player.y - bank.y, state.player.x - bank.x);
    state.skiff.speed = 0;
    burst(bank.x, bank.y, "#7fd8c9", 26, 170);
    toast(bank.dist > 230
      ? `You whistle over the water. The tide-skiff waits in the channel ${Math.round(bank.dist / 10)} m away — follow the blue on the atlas (M)`
      : "You whistle over the water. The tide-skiff comes down the channel — press V to board");
  }
  saveGame();
}

// Sailing: fast and joyful in deep channel water, sluggish aground on
// the salt. The deeper the returning tide, the wider the fast water.
function updateSkiff(dt) {
  const skiff = state.skiff;
  const k = state.keys;
  const level = tideLevel(state);
  const channel = nearestChannel(skiff.x, skiff.y);
  const deep = channel.dist < 46 + level * 95;
  const maxSpeed = (deep ? 618 : 205) + state.upgrades.sail * 34;
  let accel = 0;
  if (k.has("w") || k.has("arrowup")) accel += deep ? 252 : 96;
  if (k.has("s") || k.has("arrowdown")) accel -= skiff.speed > 12 ? 330 : 110;
  const windPush = Math.max(0, Math.cos(skiff.angle - state.windAngle));
  accel += windPush * (52 + state.upgrades.sail * 26) * (skiff.speed > -20 ? 1 : 0);
  if (k.has("shift")) accel += deep ? 210 + windPush * 150 : 60;
  if (k.has(" ")) accel -= Math.sign(skiff.speed) * 420;
  skiff.speed += accel * dt;
  skiff.speed *= Math.pow(k.has(" ") ? 0.14 : deep ? 0.72 : 0.34, dt);
  skiff.speed = clamp(skiff.speed, -120, maxSpeed + (k.has("shift") && deep ? 120 : 0));
  const steer = (k.has("a") || k.has("arrowleft") ? -1 : 0) +
    (k.has("d") || k.has("arrowright") ? 1 : 0);
  const turnRate = 1.18 * clamp(Math.abs(skiff.speed) / 260, 0.24, 1);
  skiff.angle += steer * turnRate * dt * Math.sign(skiff.speed || 1);
  const grip = deep ? 2.6 : 1.4;
  const targetVx = Math.cos(skiff.angle) * skiff.speed;
  const targetVy = Math.sin(skiff.angle) * skiff.speed * 0.86;
  const blend = 1 - Math.exp(-grip * dt);
  skiff.vx += (targetVx - skiff.vx) * blend;
  skiff.vy += (targetVy - skiff.vy) * blend;
  skiff.x += skiff.vx * dt;
  skiff.y += skiff.vy * dt;
  clampToWorld(skiff);
  state.player.x = skiff.x;
  state.player.y = skiff.y;
  state.player.angle = skiff.angle;
  if (!deep && Math.abs(skiff.speed) > 90 && state.time - state.groundedToastAt > 14) {
    state.groundedToastAt = state.time;
    toast("The hull grinds on salt — deep water runs in the flooded channels (blue on the atlas)");
  }
  if (Math.abs(skiff.speed) > 110 && Math.random() < dt * 30) {
    spawnParticle(skiff.x - Math.cos(skiff.angle) * 64,
      skiff.y + 14, deep ? "rgba(220,248,244,0.75)" : "rgba(240,214,165,0.6)", 80, 10);
  }
  if (state.waypoint && Math.hypot(state.waypoint.x - skiff.x, state.waypoint.y - skiff.y) < 90) {
    state.waypoint = null;
    toast("Waypoint reached");
  }
}

// ---------------------------------------------------------------- the deep
// Diving: C in deep channel water (on foot at the bank, or over the
// skiff's side) drops the courier into the Sea Below — the sunken
// streets of the first Ember Port. Lantern-breath lasts about a
// minute; bubble vents and Mother Tide's slipstream refill it. The
// wraiths cannot follow down here.
function toggleDive() {
  if (state.dialogue) return;
  if (state.diving) {
    state.diving = false;
    state.oxygen = 100;
    if (state.sailing) {
      state.player.x = state.skiff.x;
      state.player.y = state.skiff.y;
      toast("You surface beside the tide-skiff, pearls and all");
    } else {
      toast("You surface where you swam. C to dive again");
    }
    burst(state.player.x, state.player.y, "#bfeee8", 30, 190);
    audio.sailFlap();
    saveGame();
    return;
  }
  if (state.driving || state.riding || state.flying) return;
  const channel = nearestChannel(state.player.x, state.player.y);
  const deep = channel.dist < 62 + tideLevel(state) * 105;
  if (!deep) {
    toast("No deep water here — dive where the flooded channels run blue (M for the atlas)");
    return;
  }
  state.diving = true;
  state.oxygen = 100;
  state.wraiths = [];
  state.wraithTimer = 7;
  state.skiff.speed = 0;
  state.skiff.vx = 0; state.skiff.vy = 0;
  if (state.sailing) {
    state.player.x = state.skiff.x;
    state.player.y = state.skiff.y;
  }
  burst(state.player.x, state.player.y, "#7fd8c9", 36, 210);
  audio.sailFlap();
  toast("You dive beneath the channel — the sunken first Ember Port. WASD to swim, Shift to surge, C to surface. Mind your lantern-breath!");
  announce("Diving the Sea Below. Gather the twelve tide pearls.");
  saveGame();
}

function updateDiving(dt) {
  const input = inputVector();
  const surge = state.keys.has("shift");
  const speed = surge ? 452 : 300;
  const targetVx = input.active ? input.x * speed : 0;
  const targetVy = input.active ? input.y * speed * 0.9 : 0;
  const blend = 1 - Math.exp(-2.4 * dt);
  state.player.vx += (targetVx - state.player.vx) * blend;
  state.player.vy += (targetVy - state.player.vy) * blend;
  if (input.active) state.player.angle = Math.atan2(input.y, input.x);
  // A gentle current carries the diver along the old sea floor.
  state.player.x += (state.player.vx + Math.sin(state.time * 0.6) * 14) * dt;
  state.player.y += (state.player.vy + Math.cos(state.time * 0.5) * 9) * dt;
  clampToWorld(state.player);
  // Lantern-breath: drains slowly, faster surging; vents and Mother
  // Tide refill it. Empty breath costs a heart and surfaces you.
  state.oxygen -= dt * (surge && input.active ? 3.1 : 1.85);
  for (const vent of BUBBLE_VENTS) {
    if (Math.hypot(vent.x - state.player.x, vent.y - state.player.y) < 110) {
      state.oxygen = Math.min(100, state.oxygen + dt * 30);
    }
  }
  const turtle = turtleAt(state.time);
  if (Math.hypot(turtle.x - state.player.x, turtle.y - state.player.y) < 270) {
    state.oxygen = Math.min(100, state.oxygen + dt * 22);
    if (!state.turtleToasted) {
      state.turtleToasted = true;
      toast("Mother Tide, the great sea turtle — swim in her slipstream and your breath returns");
    }
  }
  if (state.oxygen < 30 && state.time - state.breathToastAt > 9) {
    state.breathToastAt = state.time;
    toast("Your lantern-breath thins — find a bubble vent, Mother Tide, or surface with C");
  }
  if (state.oxygen <= 0) {
    state.hearts -= 1;
    state.oxygen = 100;
    state.diving = false;
    if (state.sailing) {
      state.player.x = state.skiff.x;
      state.player.y = state.skiff.y;
    }
    burst(state.player.x, state.player.y, "#ffffff", 40, 230);
    if (state.hearts <= 0) {
      const litLamps = LIGHTHOUSES.filter((l) => state.lit.has(l.id));
      const home = litLamps.length ? litLamps[0] : LIGHTHOUSES[0];
      state.hearts = 5;
      state.shells = Math.max(0, state.shells - 3);
      state.sailing = false;
      state.player.x = home.x + 120;
      state.player.y = home.y + 90;
      toast(`The deep takes your breath — you wake by the ${home.name}, hearts restored (−3 shells)`);
    } else {
      toast(`Out of breath! You burst to the surface, gasping. Hearts ${Math.round(state.hearts)}/5`);
    }
    saveGame();
  }
}

function collectPearls() {
  if (!state.diving) return;
  for (const pearl of TIDE_PEARLS) {
    if (state.pearlsFound.has(pearl.id)) continue;
    if (Math.hypot(pearl.x - state.player.x, pearl.y - state.player.y) < 86) {
      state.pearlsFound.add(pearl.id);
      state.shells += 3;
      state.oxygen = Math.min(100, state.oxygen + 24);
      audio.chime();
      burst(pearl.x, pearl.y - 16, "#f3e8ff", 34, 200);
      if (state.pearlsFound.size >= TIDE_PEARLS.length) {
        state.shells += 16;
        state.hearts = 5;
        toast("All twelve tide pearls gathered — the sunken port rings its drowned bells for you. +19 shells, hearts full");
        launchFireworks(7);
      } else {
        toast(`○ ${pearl.name} gathered (${state.pearlsFound.size}/12 tide pearls) — +3 shells, breath restored`);
      }
      announce(`${pearl.name} gathered. ${state.pearlsFound.size} of 12 tide pearls.`);
      saveGame();
    }
  }
}

// Ringing a drowned bell: sail, walk or fly through its ripples.
function collectBells() {
  for (const bell of TIDE_BELLS) {
    if (state.bellsRung.has(bell.id)) continue;
    const reach = state.sailing ? 138 : state.flying ? 170 : 96;
    if (Math.hypot(bell.x - state.player.x, bell.y - state.player.y) < reach) {
      state.bellsRung.add(bell.id);
      state.shells += 4;
      state.hearts = Math.min(5, state.hearts + 1);
      audio.lampBell();
      burst(bell.x, bell.y - 70, bell.hue, 48, 240);
      burst(bell.x, bell.y + 10, "#bfeee8", 30, 190);
      if (state.bellsRung.size >= TIDE_BELLS.length) {
        state.shells += 12;
        state.hearts = 5;
        toast("All eight drowned bells ring — the sea is coming home. +16 shells, hearts full");
        launchFireworks(7);
      } else {
        toast(`♪ ${bell.name} rings (${state.bellsRung.size}/8 drowned bells) — the tide rises. +4 shells, +1 heart`);
      }
      announce(`${bell.name} rung. ${state.bellsRung.size} of 8 drowned bells.`);
      saveGame();
    }
  }
}

// The lantern flare: a pulse of lamplight that banishes salt wraiths.
// Stronger with Mira's lantern upgrades; brief cooldown so it is a
// decision, not a held button.
function lanternFlare() {
  if (state.flareCooldown > 0 || state.dialogue || state.diving) return;
  state.flareCooldown = 2.1;
  state.flareAge = 0;
  const radius = 285 + state.upgrades.lantern * 55;
  audio.chime();
  burst(state.player.x, state.player.y - 40, "#ffd166", 34, 260);
  let banished = 0;
  for (const wraith of state.wraiths) {
    if (Math.hypot(wraith.x - state.player.x, wraith.y - state.player.y) < radius) {
      wraith.hp -= 1 + state.upgrades.lantern;
      wraith.flash = 0.35;
      const a = Math.atan2(wraith.y - state.player.y, wraith.x - state.player.x);
      wraith.x += Math.cos(a) * 130;
      wraith.y += Math.sin(a) * 110;
      if (wraith.hp <= 0) banished++;
    }
  }
  if (banished > 0) {
    state.wraithsBanished += banished;
    state.shells += banished;
    toast(`Lantern flare! ${banished} salt wraith${banished > 1 ? "s" : ""} banished (${state.wraithsBanished} total) +${banished} shell${banished > 1 ? "s" : ""}`);
  } else if (state.wraiths.length > 0) {
    toast("Lantern flare — the wraiths recoil from the light");
  }
}

// Salt wraiths: they rise after dark wherever lamps are still unlit,
// hunt the courier's lantern, and cannot cross a burning lighthouse's
// light. Touch costs a heart; losing them all wakes you at the nearest
// lit lamp (or Ember Port) with the crossing intact.
function updateWraiths(dt) {
  state.flareCooldown = Math.max(0, state.flareCooldown - dt);
  state.flareAge += dt;
  state.hurtTimer = Math.max(0, state.hurtTimer - dt);
  if (state.shot) return;
  // Reading the atlas or talking is safe: wraiths hold their distance
  // while any overlay or conversation is open.
  if (state.dialogue || state.showMap || state.showJournal || state.showUpgrades) return;
  if (state.diving) return; // the wraiths cannot follow into the deep
  const night = nightFactor(state.dayT);
  const unlit = LIGHTHOUSES.length - state.lit.size;
  if (night > 0.55 && state.screen === "play" && !state.paused && !state.dialogue) {
    state.wraithTimer -= dt;
    const cap = unlit === 0 ? 1 : Math.min(6, 2 + unlit);
    if (state.wraithTimer <= 0 && state.wraiths.length < cap) {
      state.wraithTimer = 6.5 + Math.random() * 4;
      // Spawn on a ring, re-rolling so world-edge clamping never drops
      // a wraith on top of the courier.
      let x = state.player.x, y = state.player.y, a = 0;
      for (let tries = 0; tries < 12; tries++) {
        a = Math.random() * Math.PI * 2;
        const dist = 560 + Math.random() * 180;
        x = clamp(state.player.x + Math.cos(a) * dist, 160, WORLD.w - 160);
        y = clamp(state.player.y + Math.sin(a) * dist * 0.8, 190, WORLD.h - 160);
        if (Math.hypot(x - state.player.x, y - state.player.y) > 420) break;
      }
      if (Math.hypot(x - state.player.x, y - state.player.y) <= 420) return;
      state.wraiths.push({
        x, y, angle: a + Math.PI, hp: 1 + (Math.random() < 0.35 ? 1 : 0),
        seed: Math.random() * 10, flash: 0, speed: 148 + Math.random() * 46,
      });
      if (state.wraiths.length === 1) {
        toast("Salt wraiths rise in the dark — Q for a lantern flare, or shelter by a lit lamp");
      }
    }
  }
  const dawn = night < 0.25;
  for (const wraith of state.wraiths) {
    wraith.flash = Math.max(0, wraith.flash - dt);
    // Refuge: burning lighthouses repel them.
    let refuge = null;
    for (const lh of LIGHTHOUSES) {
      if (!state.lit.has(lh.id)) continue;
      if (Math.hypot(lh.x - state.player.x, lh.y - state.player.y) < 430) refuge = lh;
    }
    const tx = refuge ? wraith.x + (wraith.x - refuge.x) : state.player.x;
    const ty = refuge ? wraith.y + (wraith.y - refuge.y) : state.player.y;
    wraith.angle = Math.atan2(ty - wraith.y, tx - wraith.x);
    const speed = dawn ? wraith.speed * 0.4 : wraith.speed;
    wraith.x += Math.cos(wraith.angle) * speed * dt;
    wraith.y += Math.sin(wraith.angle) * speed * dt * 0.86;
    if (dawn) wraith.hp -= dt * 0.8;
    // Contact.
    const d = Math.hypot(wraith.x - state.player.x, wraith.y - state.player.y);
    if (d < 56 && state.hurtTimer <= 0 && !state.flying) {
      state.hurtTimer = 1.7;
      state.hearts -= 1;
      wraith.hp -= 1;
      wraith.flash = 0.35;
      const a = Math.atan2(wraith.y - state.player.y, wraith.x - state.player.x);
      wraith.x += Math.cos(a) * 170;
      wraith.y += Math.sin(a) * 140;
      burst(state.player.x, state.player.y - 40, "#ff9e5e", 26, 210);
      if (state.hearts <= 0) {
        const litLamps = LIGHTHOUSES.filter((l) => state.lit.has(l.id));
        const home = litLamps.length
          ? litLamps.reduce((best, l) =>
              Math.hypot(l.x - state.player.x, l.y - state.player.y) <
              Math.hypot(best.x - state.player.x, best.y - state.player.y) ? l : best)
          : LIGHTHOUSES[0];
        state.hearts = 5;
        state.shells = Math.max(0, state.shells - 3);
        state.driving = false; state.riding = false; state.sailing = false; state.flying = false;
        state.dialogue = null; state.race = null;
        state.showMap = false; state.showJournal = false; state.showUpgrades = false;
        state.player.x = home.x + 120;
        state.player.y = home.y + 90;
        state.wraiths = [];
        toast(`The wraiths take your lantern — you wake by the ${home.name}, hearts restored (−3 shells)`);
        saveGame();
        return;
      }
      toast(`A salt wraith claws your lantern! Hearts ${Math.max(0, Math.round(state.hearts))}/5 — Q to flare, or run for lamplight`);
      saveGame();
    }
  }
  const before = state.wraiths.length;
  state.wraiths = state.wraiths.filter((w) => w.hp > 0);
  if (dawn && before > 0 && state.wraiths.length === 0) {
    state.hearts = Math.min(5, state.hearts + 1);
    toast("Dawn dissolves the wraiths. +1 heart");
  }
  // Resting in lamplight slowly mends the courier.
  if (state.hearts < 5 && night > 0.3) {
    for (const lh of LIGHTHOUSES) {
      if (state.lit.has(lh.id) &&
          Math.hypot(lh.x - state.player.x, lh.y - state.player.y) < 300) {
        state.hearts = Math.min(5, state.hearts + dt * 0.08);
        break;
      }
    }
  }
}

const FIREWORK_HUES = ["#ffd166", "#ef476f", "#8fd0a8", "#7fd8c9", "#c77dbb", "#f4a261"];
function launchFireworks(count) {
  for (let i = 0; i < count; i++) {
    state.fireworks.push(createFirework(
      state.player.x + (Math.random() - 0.5) * 900,
      state.player.y - 380 - Math.random() * 260,
      FIREWORK_HUES[Math.floor(Math.random() * FIREWORK_HUES.length)]));
  }
}

// Festival logic: once every lamp or every shrine burns, Ember Port
// celebrates after dark, and Pell the lantern spirit keeps station.
function updateSky(dt) {
  if (!state.shot) state.fireworks = updateFireworks(state.fireworks, dt);
  const festival = state.lit.size >= LIGHTHOUSES.length ||
    state.shrinesLit.size >= SKY_SHRINES.length;
  if (festival && !state.shot && state.screen === "play" && !state.paused) {
    state.fireworkTimer -= dt;
    if (state.fireworkTimer <= 0) {
      state.fireworkTimer = 1.5 + Math.random() * 1.4;
      launchFireworks(1);
    }
  }
  if (state.shot) return;
  const orbit = state.time * 0.9;
  const anchorX = state.player.x + Math.cos(orbit) * 74;
  const anchorY = state.player.y - 96 + Math.sin(orbit * 1.7) * 16;
  const blend = 1 - Math.exp(-2.6 * dt);
  state.spirit.x += (anchorX - state.spirit.x) * blend;
  state.spirit.y += (anchorY - state.spirit.y) * blend;
}

function buyUpgrade(def) {
  const level = state.upgrades[def.key];
  if (level >= 3) { toast(`${def.name} is already the finest Mira can fit`); return; }
  const cost = def.costs[level];
  if (state.shells < cost) {
    toast(`Mira shakes her head: ${def.name} costs ${cost} shells, you carry ${state.shells}`);
    return;
  }
  state.shells -= cost;
  state.upgrades[def.key]++;
  audio.chime();
  toast(`${def.name} fitted (level ${state.upgrades[def.key]})`);
  saveGame();
}

// ---------------------------------------------------------------- update
function update(dt) {
  state.time += dt;
  updateParticles(dt);
  updateSky(dt);
  updateCrabs(dt);
  updateBirds(dt);
  updateLeviathan(dt);
  if (state.screen === "title") {
    state.camera.x = 4450 + Math.sin(state.time * 0.07) * 260;
    state.camera.y = 3020 + Math.cos(state.time * 0.05) * 120;
    return;
  }
  if (state.paused || state.screen === "victory") return;

  if (!state.shot) {
    state.dayT = (state.dayT + dt / 300) % 1;
    updateStorm(dt);
  }
  state.windAngle = -0.4 + Math.sin(state.time * 0.021) * 0.85;

  if (state.shot) {
    // Screenshot scenes hold their composition; only weather and wildlife move.
  } else if (!state.dialogue && !state.showMap && !state.showUpgrades && !state.showJournal) {
    if (state.diving) updateDiving(dt);
    else if (state.flying) updateBalloon(dt);
    else if (state.sailing) updateSkiff(dt);
    else if (state.driving) updateCart(dt);
    else if (state.riding) updateMount(dt);
    else updateWalking(dt);
  } else if (state.driving) {
    state.cart.speed *= Math.pow(0.4, dt);
    rollCart(dt);
  }
  state.player.moving = state.diving
    ? Math.hypot(state.player.vx, state.player.vy) > 24
    : state.flying
    ? Math.hypot(state.balloon.vx, state.balloon.vy) > 24
    : state.sailing
      ? Math.abs(state.skiff.speed) > 24
      : state.driving
      ? Math.abs(state.cart.speed) > 24
      : state.riding
        ? Math.abs(state.mount.speed) > 24
        : Math.hypot(state.player.vx, state.player.vy) > 24;
  if (state.player.moving) state.player.walk += dt * (state.driving || state.riding || state.flying || state.sailing ? 4 : 11);

  if (!state.shot) {
    if (state.diving) {
      if (!state.dialogue && !state.showMap && !state.showUpgrades && !state.showJournal) {
        collectPearls();
      }
    } else {
      collectShells();
      collectRelics();
      collectShrines();
      collectBells();
    }
    updateWraiths(dt);
    updateRaces();
    updatePrompt();
    updateCamera(dt);
  }
  audio.update(state);

  if (state.victoryTimer > 0) {
    state.victoryTimer -= dt;
    if (Math.random() < 0.3) {
      const lh = LIGHTHOUSES[Math.floor(Math.random() * LIGHTHOUSES.length)];
      burst(lh.x + (Math.random() - 0.5) * 500, lh.y - 340 - Math.random() * 160,
        ["#ffd166", "#ef476f", "#8fd0a8", "#7fd8c9"][Math.floor(Math.random() * 4)], 26, 200);
    }
    if (state.victoryTimer <= 0) state.screen = "victory";
  }
  state.saveTimer += dt;
  if (state.saveTimer > 12) { state.saveTimer = 0; saveGame(); }
}

function updateStorm(dt) {
  if (state.storm > 0) {
    state.storm -= dt;
    if (state.storm <= 0) toast("The sandstorm spends itself. The lamps still burn.");
    return;
  }
  state.stormTimer -= dt;
  if (state.stormTimer <= 0) {
    state.storm = 18;
    state.stormTimer = 95 + Math.random() * 50;
    toast("A sandstorm rolls over the dried sea — shelter by a hull or keep driving");
  }
}

function inputVector() {
  const k = state.keys;
  let x = 0, y = 0;
  if (k.has("a") || k.has("arrowleft")) x -= 1;
  if (k.has("d") || k.has("arrowright")) x += 1;
  if (k.has("w") || k.has("arrowup")) y -= 1;
  if (k.has("s") || k.has("arrowdown")) y += 1;
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len, active: x !== 0 || y !== 0 };
}

function updateWalking(dt) {
  const input = inputVector();
  const run = state.keys.has("shift");
  const speed = run ? 348 : 238;
  const targetVx = input.active ? input.x * speed : 0;
  const targetVy = input.active ? input.y * speed : 0;
  const blend = 1 - Math.pow(0.0001, dt);
  state.player.vx += (targetVx - state.player.vx) * blend;
  state.player.vy += (targetVy - state.player.vy) * blend;
  if (input.active) state.player.angle = Math.atan2(input.y, input.x);
  state.player.x += state.player.vx * dt;
  state.player.y += state.player.vy * dt;
  clampToWorld(state.player);
  collide(state.player, 22);
  if (input.active && Math.random() < dt * 7) {
    spawnParticle(state.player.x, state.player.y + 4, "rgba(232,205,155,0.5)", 30, 5);
  }
}

function updateMount(dt) {
  const input = inputVector();
  const surge = state.keys.has("shift");
  const topSpeed = surge ? 640 : 470;
  if (input.active) {
    const targetAngle = Math.atan2(input.y, input.x);
    let turn = targetAngle - state.mount.angle;
    while (turn > Math.PI) turn -= Math.PI * 2;
    while (turn < -Math.PI) turn += Math.PI * 2;
    state.mount.angle += clamp(turn, -2.6 * dt, 2.6 * dt);
    state.mount.speed += (topSpeed - state.mount.speed) * Math.min(1, dt * 2.2);
  } else {
    state.mount.speed *= Math.pow(0.08, dt);
  }
  state.mount.x += Math.cos(state.mount.angle) * state.mount.speed * dt;
  state.mount.y += Math.sin(state.mount.angle) * state.mount.speed * dt * 0.86;
  clampToWorld(state.mount);
  collide(state.mount, 72);
  state.player.x = state.mount.x;
  state.player.y = state.mount.y - 30;
  state.player.angle = state.mount.angle;
  if (Math.abs(state.mount.speed) > 180 && Math.random() < dt * 20) {
    spawnParticle(state.mount.x - Math.cos(state.mount.angle) * 90,
      state.mount.y + 34, "rgba(240,214,165,0.6)", 110, 12);
  }
}

function updateLeviathan(dt) {
  if (state.shot) return;
  // The Dust Leviathan circles the salt flats on a slow, wide gyre.
  const cx = 2400, cy = 1850, rx = 1750, ry = 1050;
  const a = state.time * 0.016 + 1.2;
  const nx = cx + Math.cos(a) * rx;
  const ny = cy + Math.sin(a) * ry;
  state.leviathan.angle = Math.atan2(ny - state.leviathan.y, nx - state.leviathan.x);
  state.leviathan.x = nx;
  state.leviathan.y = ny;
  void dt;
}

function collectRelics() {
  for (const relic of RELICS) {
    if (state.relicsFound.has(relic.id)) continue;
    if (Math.hypot(relic.x - state.player.x, relic.y - state.player.y) < 64) {
      state.relicsFound.add(relic.id);
      state.shells += 2;
      audio.chime();
      burst(relic.x, relic.y - 20, "#9fe8e0", 26, 170);
      toast(`Atlas relic found: ${relic.name} (${state.relicsFound.size}/12) — +2 shells`);
      saveGame();
    }
  }
}

function updateRaces() {
  if (!state.driving) return;
  const cart = state.cart;
  if (!state.race) {
    for (const race of RACES) {
      const [gx, gy] = race.gates[0];
      if (Math.hypot(gx - cart.x, gy - cart.y) < 92 && Math.abs(cart.speed) > 60) {
        state.race = { id: race.id, gate: 1, startedAt: state.time };
        toast(`${race.name} — drive the gates in order! Par ${race.par}s`);
        audio.chime();
        return;
      }
    }
    return;
  }
  const race = RACES.find((r) => r.id === state.race.id);
  if (state.time - state.race.startedAt > 240) {
    state.race = null;
    toast(`${race.name} called off — four minutes is a long race, courier`);
    return;
  }
  const [gx, gy] = race.gates[state.race.gate];
  if (Math.hypot(gx - cart.x, gy - cart.y) < 96) {
    burst(gx, gy - 60, "#ffd166", 24, 190);
    state.race.gate++;
    audio.chime();
    if (state.race.gate >= race.gates.length) {
      const elapsed = state.time - state.race.startedAt;
      const best = state.raceBest[race.id];
      const isBest = !best || elapsed < best;
      if (isBest) state.raceBest[race.id] = elapsed;
      const reward = elapsed <= race.par ? 8 : 4;
      state.shells += reward;
      toast(`${race.name} finished in ${elapsed.toFixed(1)}s${isBest ? " — new best!" : ""} +${reward} shells`);
      state.race = null;
      saveGame();
    } else {
      toast(`Gate ${state.race.gate} of ${race.gates.length} — ${(state.time - state.race.startedAt).toFixed(1)}s`);
    }
  }
}

function updateCart(dt) {
  const cart = state.cart;
  const k = state.keys;
  const sail = state.upgrades.sail;
  const wheels = state.upgrades.wheels;
  const maxSpeed = 438 + sail * 46;
  const windPush = Math.max(0, Math.cos(cart.angle - state.windAngle));
  let accel = 0;
  if (k.has("w") || k.has("arrowup")) accel += 215 + wheels * 34;
  if (k.has("s") || k.has("arrowdown")) accel -= cart.speed > 12 ? 330 : 120;
  accel += windPush * (46 + sail * 30) * (cart.speed > -20 ? 1 : 0);
  // The Leviathan's slipstream: sail in its shadow and the wind doubles.
  const levDist = Math.hypot(state.leviathan.x - cart.x, state.leviathan.y - cart.y);
  if (levDist < 620 && cart.speed > 40) accel += 150;
  if (k.has("shift")) accel += 190 + windPush * 170;
  if (k.has(" ")) accel -= Math.sign(cart.speed) * 460;
  cart.speed += accel * dt;
  cart.speed *= Math.pow(k.has(" ") ? 0.12 : 0.62, dt);
  cart.speed = clamp(cart.speed, -130, maxSpeed + (k.has("shift") ? 130 : 0));

  const steer = (k.has("a") || k.has("arrowleft") ? -1 : 0) +
    (k.has("d") || k.has("arrowright") ? 1 : 0);
  const turnRate = (0.92 + wheels * 0.14) * clamp(Math.abs(cart.speed) / 240, 0.22, 1);
  cart.angle += steer * turnRate * dt * Math.sign(cart.speed || 1);
  if (steer !== 0 && Math.abs(cart.speed) > 260 && Math.random() < dt * 22) {
    spawnParticle(cart.x, cart.y + 18, "rgba(240,214,165,0.75)", 90, 9);
  }
  rollCart(dt);
}

function rollCart(dt) {
  const cart = state.cart;
  const grip = 2.1 + state.upgrades.wheels * 0.85;
  const targetVx = Math.cos(cart.angle) * cart.speed;
  const targetVy = Math.sin(cart.angle) * cart.speed * 0.86;
  const blend = 1 - Math.exp(-grip * dt);
  cart.vx += (targetVx - cart.vx) * blend;
  cart.vy += (targetVy - cart.vy) * blend;
  cart.x += cart.vx * dt;
  cart.y += cart.vy * dt;
  cart.wheel += (cart.speed * dt) / 21;
  clampToWorld(cart);
  collide(cart, 46);
  state.player.x = cart.x;
  state.player.y = cart.y;
  state.player.angle = cart.angle;
  if (Math.abs(cart.speed) > 130 && Math.random() < dt * 26) {
    spawnParticle(cart.x - Math.cos(cart.angle) * 60, cart.y + 20,
      "rgba(238,214,168,0.55)", 70, 11);
  }
  if (state.waypoint && Math.hypot(state.waypoint.x - cart.x, state.waypoint.y - cart.y) < 90) {
    state.waypoint = null;
    toast("Waypoint reached");
  }
}

function clampToWorld(body) {
  body.x = clamp(body.x, 130, WORLD.w - 130);
  body.y = clamp(body.y, 150, WORLD.h - 120);
}

function collide(body, radius) {
  const obstacles = [];
  for (const lh of LIGHTHOUSES) obstacles.push([lh.x, lh.y, 58]);
  for (const p of props) {
    if (p.radius > 0 && Math.abs(p.x - body.x) < 140 && Math.abs(p.y - body.y) < 140) {
      obstacles.push([p.x, p.y, p.radius * p.scale]);
    }
  }
  for (const [ox, oy, orr] of obstacles) {
    const dx = body.x - ox, dy = (body.y - oy) * 1.5;
    const d = Math.hypot(dx, dy);
    const min = orr + radius;
    if (d > 0.01 && d < min) {
      body.x = ox + (dx / d) * min;
      body.y = oy + (dy / d) * min / 1.5;
      if (body === state.cart) state.cart.speed *= 0.72;
    }
  }
}

function collectShells() {
  const reach = 52 + state.upgrades.lantern * 18;
  for (const shell of SHELLS) {
    if (state.shellsFound.has(shell.id)) continue;
    if (Math.hypot(shell.x - state.player.x, shell.y - state.player.y) < reach) {
      state.shellsFound.add(shell.id);
      state.shells++;
      audio.chime();
      burst(shell.x, shell.y - 10, "#ffd166", 16, 110);
      toast(`Tide shell gathered (${state.shellsFound.size}/24)`);
      saveGame();
    }
  }
}

function updatePrompt() {
  if (state.dialogue || state.showMap || state.showUpgrades || state.showJournal) { state.prompt = null; return; }
  if (state.diving) {
    state.prompt = `C — surface · ○ pearls ${state.pearlsFound.size}/12 · lantern-breath ${Math.max(0, Math.round(state.oxygen))}%`;
    return;
  }
  if (state.flying) { state.prompt = "B — land the tide-balloon"; return; }
  if (state.sailing) { state.prompt = "V — step ashore · C — dive the Sea Below · sail the blue channels to ring drowned bells"; return; }
  if (state.riding) { state.prompt = null; return; }
  const lamp = nearestLamp();
  if (lamp && !state.lit.has(lamp.id)) {
    state.prompt = `F — light the ${lamp.name}`;
    return;
  }
  if (!state.driving) {
    const npc = nearestNpc();
    if (npc) { state.prompt = `E — talk to ${npc.name}`; return; }
    const cartDist = Math.hypot(state.cart.x - state.player.x, state.cart.y - state.player.y);
    if (cartDist < 150) { state.prompt = "E — board the sail-cart · R — ride Brine"; return; }
    const mountDist = Math.hypot(state.mount.x - state.player.x, state.mount.y - state.player.y);
    if (mountDist < 210) { state.prompt = "R — ride Brine the giant salt crab · B — tide-balloon"; return; }
    const balloonDist = Math.hypot(state.balloon.x - state.player.x, state.balloon.y - state.player.y);
    if (balloonDist < 240) { state.prompt = "B — board the tide-balloon"; return; }
    const skiffDist = Math.hypot(state.skiff.x - state.player.x, state.skiff.y - state.player.y);
    if (skiffDist < 230) { state.prompt = "V — board the tide-skiff · C — dive the Sea Below"; return; }
    const channel = nearestChannel(state.player.x, state.player.y);
    if (channel.dist < 62 + tideLevel(state) * 105) {
      state.prompt = "C — dive beneath the channel to the sunken first Ember Port";
      return;
    }
  } else {
    state.prompt = null;
    return;
  }
  state.prompt = null;
}

function updateCamera(dt) {
  const focus = state.diving ? state.player : state.flying ? state.balloon : state.sailing ? state.skiff : state.driving ? state.cart : state.riding ? state.mount : state.player;
  const lookX = state.diving ? state.player.vx * 0.3
    : state.flying ? state.balloon.vx * 0.3
    : state.sailing ? state.skiff.vx * 0.32
    : state.driving ? state.cart.vx * 0.32
    : state.riding ? Math.cos(state.mount.angle) * state.mount.speed * 0.3
    : state.player.vx * 0.18;
  const lookY = state.diving ? state.player.vy * 0.3
    : state.flying ? state.balloon.vy * 0.3
    : state.sailing ? state.skiff.vy * 0.32
    : state.driving ? state.cart.vy * 0.32
    : state.riding ? Math.sin(state.mount.angle) * state.mount.speed * 0.3
    : state.player.vy * 0.18;
  const blend = 1 - Math.exp(-3.4 * dt);
  state.camera.x += (focus.x + lookX - state.camera.x) * blend;
  state.camera.y += (focus.y + lookY - 40 - state.camera.y) * blend;
  const halfW = view.w / 2 / state.camera.zoom;
  const halfH = view.h / 2 / state.camera.zoom;
  state.camera.x = clamp(state.camera.x, Math.min(halfW, WORLD.w / 2), Math.max(WORLD.w - halfW, WORLD.w / 2));
  state.camera.y = clamp(state.camera.y, Math.min(halfH, WORLD.h / 2), Math.max(WORLD.h - halfH, WORLD.h / 2));
}

function updateCrabs(dt) {
  for (const crab of crabs) {
    const dx = crab.x - state.player.x, dy = crab.y - state.player.y;
    const d = Math.hypot(dx, dy);
    if (d < 150) crab.angle = Math.atan2(dy, dx);
    else if (Math.random() < dt * 0.24) crab.angle += (Math.random() - 0.5) * 1.7;
    const speed = crab.speed * (d < 150 ? 3.1 : 1);
    crab.x += Math.cos(crab.angle) * speed * dt;
    crab.y += Math.sin(crab.angle) * speed * dt * 0.8;
    crab.x = clamp(crab.x, 160, WORLD.w - 160);
    crab.y = clamp(crab.y, 180, WORLD.h - 160);
  }
}

function updateBirds(dt) {
  state.birdTimer -= dt;
  if (state.birdTimer <= 0 && state.screen === "play") {
    state.birdTimer = 13 + Math.random() * 12;
    const fromLeft = Math.random() < 0.5;
    const y = state.camera.y - 320 + Math.random() * 420;
    for (let i = 0; i < 7; i++) {
      state.birds.push({
        x: state.camera.x + (fromLeft ? -900 : 900) - i * 46 * (fromLeft ? 1 : -1),
        y: y + Math.abs(i - 3) * 26,
        vx: (fromLeft ? 1 : -1) * (128 + Math.random() * 30),
        phase: Math.random() * 6,
      });
    }
  }
  for (const bird of state.birds) bird.x += bird.vx * dt;
  state.birds = state.birds.filter((b) => Math.abs(b.x - state.camera.x) < 1500);
}

// ---------------------------------------------------------------- particles
function spawnParticle(x, y, color, spread, size) {
  state.particles.push({
    x, y,
    vx: (Math.random() - 0.5) * spread,
    vy: -Math.random() * spread * 0.55,
    life: 0, maxLife: 0.7 + Math.random() * 0.9,
    color, size: size * (0.6 + Math.random() * 0.9),
  });
}

function burst(x, y, color, count, spread) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = spread * (0.3 + Math.random() * 0.9);
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0, maxLife: 0.8 + Math.random() * 1.1, color, size: 3 + Math.random() * 5,
    });
  }
}

function seedDustTrail() {
  for (let i = 0; i < 46; i++) {
    const back = i * 13;
    state.particles.push({
      x: state.cart.x - Math.cos(state.cart.angle) * back + (Math.random() - 0.5) * 46,
      y: state.cart.y + 20 - Math.sin(state.cart.angle) * back * 0.6 + (Math.random() - 0.5) * 22,
      vx: -40 - Math.random() * 50, vy: -14 - Math.random() * 26,
      life: Math.random() * 0.7, maxLife: 1.5,
      color: "rgba(240,216,170,0.5)", size: 9 + Math.random() * 15,
    });
  }
}

function updateParticles(dt) {
  for (const p of state.particles) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 66 * dt;
    p.vx *= Math.pow(0.4, dt);
  }
  state.particles = state.particles.filter((p) => p.life < p.maxLife);
}

// ---------------------------------------------------------------- render
function nightFactor(dayT) {
  if (dayT < 0.22 || dayT > 0.86) return 1;
  if (dayT < 0.32) return 1 - (dayT - 0.22) / 0.1;
  if (dayT > 0.74) return (dayT - 0.74) / 0.12;
  return 0;
}

function render() {
  g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  if (state.diving && state.screen === "play") {
    drawUnderwater(g, state, view);
    g.save();
    g.translate(view.w / 2, view.h / 2);
    g.scale(state.camera.zoom, state.camera.zoom);
    g.translate(-state.camera.x, -state.camera.y);
    drawParticles();
    g.restore();
    drawVignette();
    drawHud(g, state, view);
    return;
  }
  g.fillStyle = "#2f8296";
  g.fillRect(0, 0, view.w, view.h);
  const night = nightFactor(state.dayT);
  const zoom = state.camera.zoom;
  const camX = state.camera.x, camY = state.camera.y;

  g.save();
  g.translate(view.w / 2, view.h / 2);
  g.scale(zoom, zoom);
  g.translate(-camX, -camY);

  // Terrain window.
  const viewW = view.w / zoom, viewH = view.h / zoom;
  const tx = camX - viewW / 2, ty = camY - viewH / 2;
  g.drawImage(terrain,
    tx * TERRAIN_SCALE, ty * TERRAIN_SCALE, viewW * TERRAIN_SCALE, viewH * TERRAIN_SCALE,
    tx, ty, viewW, viewH);

  drawFloodWater(g, state.time, tideLevel(state), night);
  drawTideChannels(g, state.time, tideLevel(state), night);
  drawBalloonShadow(g, state.balloon, state.time);
  drawCloudShadows(camX, camY, viewW, viewH);
  drawRouteLine();
  if (state.waypoint) drawWaypoint();
  drawRaceGates();

  for (const shell of SHELLS) {
    if (state.shellsFound.has(shell.id)) continue;
    if (Math.abs(shell.x - camX) < viewW / 2 + 90 && Math.abs(shell.y - camY) < viewH / 2 + 90) {
      drawShell(g, shell, state.time, night);
    }
  }
  for (const relic of RELICS) {
    if (state.relicsFound.has(relic.id)) continue;
    if (Math.abs(relic.x - camX) < viewW / 2 + 110 && Math.abs(relic.y - camY) < viewH / 2 + 110) {
      drawRelic(g, relic, state.time, night);
    }
  }

  // Y-sorted standees: props, landmarks, lamps, people, crabs, cart, courier.
  const drawables = [];
  for (const p of props) {
    if (Math.abs(p.x - camX) < viewW / 2 + 190 && Math.abs(p.y - camY) < viewH / 2 + 240) {
      drawables.push({ y: p.y, draw: () => drawProp(g, p, state.time) });
    }
  }
  for (const lm of LANDMARKS) {
    if (Math.abs(lm.x - camX) < viewW / 2 + 320 && Math.abs(lm.y - camY) < viewH / 2 + 360) {
      drawables.push({ y: lm.y, draw: () => drawLandmark(g, lm, state.time) });
    }
  }
  for (const lh of LIGHTHOUSES) {
    if (Math.abs(lh.x - camX) < viewW / 2 + 760 && Math.abs(lh.y - camY) < viewH / 2 + 760) {
      drawables.push({ y: lh.y, draw: () => drawLighthouse(g, lh, state.lit.has(lh.id), state.time, night) });
    }
  }
  for (const npc of NPCS) {
    if (Math.abs(npc.x - camX) < viewW / 2 + 160 && Math.abs(npc.y - camY) < viewH / 2 + 200) {
      const letter = LETTERS[state.letterStage];
      const questMarker = (npc.id === "mira" && state.parcel === "none") ||
        (npc.id === "tovin" && state.parcel === "carrying") ||
        (letter && !state.letterCarrying && npc.id === letter.from) ||
        (letter && state.letterCarrying && npc.id === letter.to);
      drawables.push({
        y: npc.y,
        draw: () => drawPerson(g, npc.x, npc.y, {
          coat: npc.coat, hat: npc.hat, angle: 0.7, time: state.time + npc.x,
          name: npc.name, marker: questMarker,
        }),
      });
    }
  }
  for (const crab of crabs) {
    if (Math.abs(crab.x - camX) < viewW / 2 + 80 && Math.abs(crab.y - camY) < viewH / 2 + 80) {
      drawables.push({ y: crab.y, draw: () => drawCrab(g, crab, state.time) });
    }
  }
  // Ember Port town life: houses, stalls, boats and wandering townsfolk.
  for (const house of HOUSES) {
    if (Math.abs(house.x - camX) < viewW / 2 + 220 && Math.abs(house.y - camY) < viewH / 2 + 260) {
      drawables.push({ y: house.y, draw: () => drawHouse(g, house, state.time, night) });
    }
  }
  for (const stall of STALLS) {
    if (Math.abs(stall.x - camX) < viewW / 2 + 180 && Math.abs(stall.y - camY) < viewH / 2 + 200) {
      drawables.push({ y: stall.y, draw: () => drawStall(g, stall, state.time) });
    }
  }
  for (const boat of BOATS) {
    if (Math.abs(boat.x - camX) < viewW / 2 + 260 && Math.abs(boat.y - camY) < viewH / 2 + 300) {
      drawables.push({ y: boat.y, draw: () => drawBoat(g, boat, state.time) });
    }
  }
  for (const folk of TOWNSFOLK) {
    if (Math.abs(folk.x - camX) < viewW / 2 + 220 && Math.abs(folk.y - camY) < viewH / 2 + 220) {
      drawables.push({ y: folk.y, draw: () => drawTownsfolk(g, folk, state.time) });
    }
  }
  for (const shrine of SKY_SHRINES) {
    if (Math.abs(shrine.x - camX) < viewW / 2 + 320 && Math.abs(shrine.y - camY) < viewH / 2 + 420) {
      drawables.push({
        y: shrine.y,
        draw: () => drawSkyShrine(g, shrine, state.shrinesLit.has(shrine.id), state.time, night),
      });
    }
  }
  // Rival couriers racing the lamp road, dust and all.
  for (const rival of RIVAL_CARAVAN) {
    const pos = rivalCartAt(rival, state.time);
    if (Math.abs(pos.x - camX) < viewW / 2 + 260 && Math.abs(pos.y - camY) < viewH / 2 + 300) {
      drawables.push({ y: pos.y, draw: () => drawRivalCart(g, rival, pos, state.time) });
    }
  }
  // Brine the giant crab, with the courier in the saddle when riding.
  drawables.push({
    y: state.mount.y,
    draw: () => {
      drawGiantCrab(g, state.mount, state.time, state.riding);
      if (state.riding) {
        g.save();
        g.translate(state.mount.x - 6, state.mount.y - 108);
        g.scale(0.92, 0.92);
        drawPerson(g, 0, 0, {
          coat: "#17616e", hat: "#e9c46a", angle: state.mount.angle,
          walk: state.player.walk, moving: false, time: state.time,
        });
        g.restore();
      }
    },
  });
  drawables.push({
    y: state.cart.y,
    draw: () => {
      drawSailCart(g, state.cart, state.time, state.windAngle);
      if (state.driving) {
        g.save();
        g.translate(state.cart.x - 34, state.cart.y - 26);
        g.scale(0.88, 0.88);
        drawPerson(g, 0, 0, {
          coat: "#17616e", hat: "#e9c46a", angle: state.cart.angle,
          walk: state.player.walk, moving: false, time: state.time,
        });
        g.restore();
      }
    },
  });
  // Drowned bells in the flooded channels, and the tide-skiff herself.
  for (const bell of TIDE_BELLS) {
    if (Math.abs(bell.x - camX) < viewW / 2 + 200 && Math.abs(bell.y - camY) < viewH / 2 + 220) {
      drawables.push({
        y: bell.y,
        draw: () => drawTideBell(g, bell, state.bellsRung.has(bell.id), state.time, night),
      });
    }
  }
  drawables.push({
    y: state.skiff.y,
    draw: () => {
      drawTideSkiff(g, state.skiff, state.time, state.sailing);
      if (state.sailing) {
        g.save();
        g.translate(state.skiff.x - 26, state.skiff.y - 24);
        g.scale(0.9, 0.9);
        drawPerson(g, 0, 0, {
          coat: "#17616e", hat: "#e9c46a", angle: state.skiff.angle,
          walk: state.player.walk, moving: false, time: state.time,
          lantern: night > 0.25,
        });
        g.restore();
      }
    },
  });
  // Salt wraiths drift over the salt, above props but under the sky.
  for (const wraith of state.wraiths) {
    drawables.push({ y: wraith.y + 40, draw: () => drawWraith(g, wraith, state.time) });
  }
  if (!state.driving && !state.riding && !state.flying && !state.sailing) {
    drawables.push({
      y: state.player.y,
      draw: () => drawPerson(g, state.player.x, state.player.y, {
        coat: "#17616e", hat: "#e9c46a", angle: state.player.angle,
        walk: state.player.walk, moving: state.player.moving,
        lantern: night > 0.25 || state.upgrades.lantern > 0, time: state.time,
      }),
    });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();

  if (Math.abs(4360 - camX) < viewW / 2 + 700 && Math.abs(3210 - camY) < viewH / 2 + 500) {
    drawBunting(g, BUNTING, state.time);
  }
  // The Dust Leviathan swims above everything, trailing storm-dust.
  if (Math.abs(state.leviathan.x - camX) < viewW / 2 + 760 &&
      Math.abs(state.leviathan.y - camY) < viewH / 2 + 620) {
    drawLeviathan(g, state.leviathan, state.time);
  }
  drawSkyLanterns(g, state.time, night, camX, camY, viewW, viewH);
  // The tide-balloon floats over the world; Pell keeps station nearby.
  if (Math.abs(state.balloon.x - camX) < viewW / 2 + 420 &&
      Math.abs(state.balloon.y - camY) < viewH / 2 + 520) {
    drawTideBalloon(g, state.balloon, state.time, state.flying);
  }
  if (state.screen === "play") drawLanternSpirit(g, state.spirit, state.time, night);
  drawFlare(g, state.player.x, state.player.y, state.flareAge,
    285 + state.upgrades.lantern * 55);
  drawParticles();
  drawBirds();
  if (night > 0.3) drawFireflies(night);
  g.restore();

  drawSkyTint(night);
  drawMeteorShower(g, view, state.time, night,
    0.25 + 0.75 * (state.shrinesLit.size / SKY_SHRINES.length));
  // Place labels sit above the sky tint so they stay readable after dark.
  g.save();
  g.translate(view.w / 2, view.h / 2);
  g.scale(zoom, zoom);
  g.translate(-camX, -camY);
  drawFireworks(g, state.fireworks);
  drawLabels(night);
  g.restore();
  if (state.storm > 0) drawStorm();
  drawVignette();
  if (state.screen === "play") drawObjectiveEdgeArrow();
  drawHud(g, state, view);
}

function drawCloudShadows(camX, camY, viewW, viewH) {
  // Slow cloud shadows drifting over the salt, so the ground breathes.
  g.fillStyle = "rgba(80,90,110,0.13)";
  for (let i = 0; i < 7; i++) {
    const drift = (state.time * (14 + i * 3) + i * 1400) % (WORLD.w + 1200) - 600;
    const x = drift;
    const y = 500 + ((i * 613) % 3000) + Math.sin(state.time * 0.05 + i) * 60;
    if (Math.abs(x - camX) > viewW / 2 + 520 || Math.abs(y - camY) > viewH / 2 + 320) continue;
    for (const [ox, oy, r] of [[0, 0, 300], [-190, 40, 200], [200, 30, 220], [40, -60, 180]]) {
      g.beginPath();
      g.ellipse(x + ox, y + oy, r, r * 0.42, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
}

function drawRaceGates() {
  for (const race of RACES) {
    race.gates.forEach(([gx, gy], i) => {
      if (Math.abs(gx - state.camera.x) > view.w / state.camera.zoom / 2 + 240) return;
      if (Math.abs(gy - state.camera.y) > view.h / state.camera.zoom / 2 + 280) return;
      const racing = state.race && state.race.id === race.id;
      const active = racing ? state.race.gate === i : i === 0;
      const done = racing && i < state.race.gate;
      const label = i === 0 ? race.name.toUpperCase() : `GATE ${i + 1}`;
      drawRaceGate(g, gx, gy, state.time, active, done, label);
    });
  }
}

function drawRouteLine() {
  const next = LIGHTHOUSES.find((l) => !state.lit.has(l.id));
  if (!next || state.screen === "title") return;
  g.save();
  g.strokeStyle = "rgba(217,138,31,0.55)";
  g.lineWidth = 4.4;
  g.setLineDash([4, 20]);
  g.lineCap = "round";
  g.lineDashOffset = -state.time * 46;
  g.beginPath();
  g.moveTo(state.player.x, state.player.y);
  const mx = (state.player.x + next.x) / 2;
  const my = (state.player.y + next.y) / 2 - 130;
  g.quadraticCurveTo(mx, my, next.x, next.y);
  g.stroke();
  g.restore();
  // Bouncing marker over the objective lamp.
  const my2 = next.y - 396 + Math.sin(state.time * 3) * 9;
  g.fillStyle = "#ffd166";
  g.strokeStyle = "#7a4a12"; g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(next.x, my2 + 22); g.lineTo(next.x + 15, my2); g.lineTo(next.x, my2 - 22); g.lineTo(next.x - 15, my2);
  g.closePath(); g.fill(); g.stroke();
}

function drawWaypoint() {
  const { x, y } = state.waypoint;
  const pulse = 26 + Math.sin(state.time * 4) * 6;
  g.strokeStyle = "rgba(239,71,111,0.9)";
  g.lineWidth = 3.4;
  g.beginPath(); g.ellipse(x, y, pulse, pulse * 0.42, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#ef476f";
  g.beginPath();
  g.moveTo(x, y - 58 + Math.sin(state.time * 4) * 5);
  g.lineTo(x + 13, y - 30); g.lineTo(x, y - 38); g.lineTo(x - 13, y - 30);
  g.closePath(); g.fill();
}

function drawLabels(night) {
  g.textAlign = "center";
  for (const lh of LIGHTHOUSES) {
    const d = Math.hypot(lh.x - state.player.x, lh.y - state.player.y);
    const isNext = LIGHTHOUSES.find((l) => !state.lit.has(l.id))?.id === lh.id;
    if (d > 780 && !isNext) continue;
    if (Math.abs(lh.x - state.camera.x) > view.w / state.camera.zoom) continue;
    g.font = "700 20px Georgia, serif";
    const label = state.lit.has(lh.id) ? `${lh.name} ✦` : lh.name;
    const w = g.measureText(label).width + 26;
    g.fillStyle = "rgba(20,40,48,0.72)";
    g.beginPath();
    g.roundRect(lh.x - w / 2, lh.y - 452, w, 32, 16);
    g.fill();
    g.fillStyle = state.lit.has(lh.id) ? "#ffd166" : "#f7ead2";
    g.fillText(label, lh.x, lh.y - 429);
  }
  for (const lm of LANDMARKS) {
    const d = Math.hypot(lm.x - state.player.x, lm.y - state.player.y);
    if (d > 620) continue;
    g.font = "italic 600 16.5px Georgia, serif";
    g.fillStyle = night > 0.5 ? "rgba(247,234,210,0.9)" : "rgba(74,52,32,0.85)";
    g.fillText(lm.name, lm.x, lm.y + 44);
  }
  // Biome name drifts in when you cross into new country.
  const biome = biomeAt(state.player.x, state.player.y);
  if (biome.id !== state.lastBiome && state.screen === "play" && !state.shot) {
    if (state.lastBiome) toast(`— ${biome.name} —`);
    state.lastBiome = biome.id;
  }
}

function drawParticles() {
  for (const p of state.particles) {
    const alpha = 1 - p.life / p.maxLife;
    g.globalAlpha = Math.max(0, alpha);
    g.fillStyle = p.color;
    g.beginPath(); g.arc(p.x, p.y, p.size, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
}

function drawBirds() {
  g.strokeStyle = "rgba(38,54,64,0.85)";
  g.lineWidth = 3.2;
  g.lineCap = "round";
  for (const bird of state.birds) {
    const flap = Math.sin(state.time * 9 + bird.phase) * 8;
    g.beginPath();
    g.moveTo(bird.x - 15, bird.y + flap);
    g.quadraticCurveTo(bird.x - 5, bird.y - 5, bird.x, bird.y);
    g.quadraticCurveTo(bird.x + 5, bird.y - 5, bird.x + 15, bird.y + flap);
    g.stroke();
  }
}

function drawFireflies(night) {
  g.save();
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 42; i++) {
    const seed = i * 137.5;
    const x = state.camera.x + Math.sin(seed + state.time * 0.24) * 620;
    const y = state.camera.y + Math.cos(seed * 1.7 + state.time * 0.19) * 380;
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(state.time * 1.8 + seed));
    g.fillStyle = `rgba(255,224,140,${0.5 * night * twinkle})`;
    g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function drawSkyTint(night) {
  const t = state.dayT;
  // Warm wash at the golden edges of the day.
  const golden = Math.max(0, 1 - Math.abs(t - 0.7) / 0.1) + Math.max(0, 1 - Math.abs(t - 0.29) / 0.07);
  if (golden > 0) {
    g.fillStyle = `rgba(255,150,70,${0.13 * Math.min(1, golden)})`;
    g.fillRect(0, 0, view.w, view.h);
  }
  if (night > 0) {
    g.fillStyle = `rgba(13,24,62,${0.64 * night})`;
    g.fillRect(0, 0, view.w, view.h);
    // Stars, seeded to the screen so they hold still as the world moves.
    for (let i = 0; i < 130; i++) {
      const x = ((i * 733) % 1280) / 1280 * view.w;
      const y = ((i * 389) % 520) / 800 * view.h;
      const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(state.time * 1.4 + i));
      g.fillStyle = `rgba(255,250,230,${0.8 * night * twinkle})`;
      g.beginPath(); g.arc(x, y, i % 9 === 0 ? 2.2 : 1.3, 0, Math.PI * 2); g.fill();
    }
    // Aurora over the dried sea, brighter with every lamp lit: the tide
    // remembering itself in the sky.
    const auroraStrength = night * Math.min(1, 0.3 +
      0.4 * (state.lit.size / LIGHTHOUSES.length) +
      0.4 * (state.shrinesLit.size / SKY_SHRINES.length));
    g.save();
    g.globalCompositeOperation = "lighter";
    for (let band = 0; band < 3; band++) {
      const hues = ["rgba(80,255,190,", "rgba(90,200,255,", "rgba(190,120,255,"];
      g.beginPath();
      for (let x = -40; x <= view.w + 40; x += 40) {
        const y = 70 + band * 44 +
          Math.sin(x * 0.004 + state.time * 0.35 + band * 1.7) * 34 +
          Math.sin(x * 0.011 - state.time * 0.22) * 14;
        x === -40 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      for (let x = view.w + 40; x >= -40; x -= 40) {
        const y = 150 + band * 44 +
          Math.sin(x * 0.004 + state.time * 0.35 + band * 1.7) * 34;
        g.lineTo(x, y);
      }
      g.closePath();
      const grad = g.createLinearGradient(0, 40 + band * 44, 0, 190 + band * 44);
      grad.addColorStop(0, `${hues[band]}${0.38 * auroraStrength})`);
      grad.addColorStop(1, `${hues[band]}0)`);
      g.fillStyle = grad;
      g.fill();
    }
    g.restore();
    // Moon.
    const mx = view.w - 170, my = 118;
    g.save(); g.globalCompositeOperation = "lighter";
    const halo = g.createRadialGradient(mx, my, 0, mx, my, 90);
    halo.addColorStop(0, `rgba(240,244,255,${0.4 * night})`);
    halo.addColorStop(1, "rgba(240,244,255,0)");
    g.fillStyle = halo;
    g.beginPath(); g.arc(mx, my, 90, 0, Math.PI * 2); g.fill();
    g.restore();
    g.fillStyle = `rgba(246,248,255,${0.95 * night})`;
    g.beginPath(); g.arc(mx, my, 27, 0, Math.PI * 2); g.fill();
    g.fillStyle = `rgba(200,210,230,${0.5 * night})`;
    g.beginPath(); g.arc(mx - 9, my - 6, 6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(mx + 10, my + 9, 4.4, 0, Math.PI * 2); g.fill();
    // Lantern light around the courier, punched back through the dark.
    if (state.screen === "play") {
      const sx = view.w / 2 + (state.player.x - state.camera.x) * state.camera.zoom;
      const sy = view.h / 2 + (state.player.y - state.camera.y) * state.camera.zoom;
      const radius = (190 + state.upgrades.lantern * 60) * state.camera.zoom;
      g.save(); g.globalCompositeOperation = "lighter";
      const glow = g.createRadialGradient(sx, sy - 30, 0, sx, sy - 30, radius);
      glow.addColorStop(0, `rgba(255,196,100,${0.34 * night})`);
      glow.addColorStop(1, "rgba(255,196,100,0)");
      g.fillStyle = glow;
      g.beginPath(); g.arc(sx, sy - 30, radius, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }
}

function drawStorm() {
  g.fillStyle = "rgba(214,164,96,0.34)";
  g.fillRect(0, 0, view.w, view.h);
  g.strokeStyle = "rgba(255,226,170,0.5)";
  g.lineWidth = 2.2;
  g.lineCap = "round";
  const windX = Math.cos(state.windAngle), windY = Math.sin(state.windAngle);
  for (let i = 0; i < 90; i++) {
    const speed = 620 + (i % 7) * 90;
    const travel = (state.time * speed + i * 977) % (view.w + 500);
    const x = -250 + travel;
    const y = ((i * 613) % Math.round(view.h)) + Math.sin(state.time * 3 + i) * 22;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + windX * 74, y + windY * 30);
    g.stroke();
  }
}

function drawVignette() {
  const grad = g.createRadialGradient(
    view.w / 2, view.h / 2, Math.min(view.w, view.h) * 0.42,
    view.w / 2, view.h / 2, Math.max(view.w, view.h) * 0.74);
  grad.addColorStop(0, "rgba(20,32,40,0)");
  grad.addColorStop(1, "rgba(20,32,40,0.3)");
  g.fillStyle = grad;
  g.fillRect(0, 0, view.w, view.h);
}

function drawObjectiveEdgeArrow() {
  const next = LIGHTHOUSES.find((l) => !state.lit.has(l.id));
  if (!next) return;
  const sx = view.w / 2 + (next.x - state.camera.x) * state.camera.zoom;
  const sy = view.h / 2 + (next.y - 120 - state.camera.y) * state.camera.zoom;
  if (sx > 30 && sx < view.w - 30 && sy > -60 && sy < view.h - 30) return;
  const cx = clamp(sx, 56, view.w - 56);
  const cy = clamp(sy, 150, view.h - 110);
  const angle = Math.atan2(sy - view.h / 2, sx - view.w / 2);
  g.save();
  g.translate(cx, cy);
  g.fillStyle = "rgba(20,40,48,0.85)";
  g.beginPath(); g.arc(0, 0, 25, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#ffd166"; g.lineWidth = 2;
  g.beginPath(); g.arc(0, 0, 25, 0, Math.PI * 2); g.stroke();
  g.rotate(angle);
  g.fillStyle = "#ffd166";
  g.beginPath(); g.moveTo(15, 0); g.lineTo(-9, -8.4); g.lineTo(-4, 0); g.lineTo(-9, 8.4);
  g.closePath(); g.fill();
  g.restore();
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

// ---------------------------------------------------------------- loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
