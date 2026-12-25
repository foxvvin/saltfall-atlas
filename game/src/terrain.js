// terrain.js — paints the whole dried sea once onto an offscreen canvas:
// biome washes, salt cracks, dune ripples, tide pools, the lamp road and the
// shallow sea that still laps the world's edge. The loop blits a window of it.

import { WORLD, BIOMES, ROAD, LANDMARKS, mulberry32, biomeAt } from "./world.js";

export const TERRAIN_SCALE = 0.4;

export function paintTerrain() {
  const c = document.createElement("canvas");
  c.width = Math.round(WORLD.w * TERRAIN_SCALE);
  c.height = Math.round(WORLD.h * TERRAIN_SCALE);
  const g = c.getContext("2d");
  g.scale(TERRAIN_SCALE, TERRAIN_SCALE);
  const rnd = mulberry32(424242);

  // Base wash: warm salt everywhere, then each biome as soft overlapping pools.
  g.fillStyle = "#efe0bd";
  g.fillRect(0, 0, WORLD.w, WORLD.h);
  for (const biome of BIOMES) paintBiomeWash(g, biome, rnd);

  paintSeaEdge(g, rnd);
  paintGroundDetail(g, rnd);
  paintTidePools(g, rnd);
  paintLampRoad(g);
  paintPortTown(g, rnd);
  paintLandmarkAprons(g);
  return c;
}

function paintBiomeWash(g, biome, rnd) {
  const cx = biome.x + biome.w / 2, cy = biome.y + biome.h / 2;
  for (let i = 0; i < 90; i++) {
    const x = biome.x + rnd() * biome.w;
    const y = biome.y + rnd() * biome.h;
    const r = 260 + rnd() * 520;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, hexA(biome.ground, 0.55));
    grad.addColorStop(1, hexA(biome.ground, 0));
    g.fillStyle = grad;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  const core = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(biome.w, biome.h) * 0.62);
  core.addColorStop(0, hexA(biome.deep, 0.28));
  core.addColorStop(1, hexA(biome.deep, 0));
  g.fillStyle = core;
  g.fillRect(biome.x - 300, biome.y - 300, biome.w + 600, biome.h + 600);
}

function paintSeaEdge(g, rnd) {
  // The sea that remains: a teal rim with foam, so the world reads as an island
  // of dry seabed. The player is clamped inside it.
  const rim = 90;
  const grad = g.createLinearGradient(0, 0, 0, WORLD.h);
  grad.addColorStop(0, "#2a7f8f");
  grad.addColorStop(0.5, "#3598a8");
  grad.addColorStop(1, "#1f6f83");
  g.fillStyle = grad;
  g.fillRect(0, 0, WORLD.w, rim);
  g.fillRect(0, WORLD.h - rim, WORLD.w, rim);
  g.fillRect(0, 0, rim, WORLD.h);
  g.fillRect(WORLD.w - rim, 0, rim, WORLD.h);
  g.strokeStyle = "rgba(255,255,255,0.75)";
  g.lineWidth = 7;
  g.strokeRect(rim, rim, WORLD.w - rim * 2, WORLD.h - rim * 2);
  g.strokeStyle = "rgba(255,255,255,0.35)";
  g.lineWidth = 16;
  g.strokeRect(rim + 26, rim + 26, WORLD.w - (rim + 26) * 2, WORLD.h - (rim + 26) * 2);
  for (let i = 0; i < 700; i++) {
    const edge = Math.floor(rnd() * 4);
    const t = rnd();
    const x = edge === 2 ? rnd() * rim : edge === 3 ? WORLD.w - rnd() * rim : t * WORLD.w;
    const y = edge === 0 ? rnd() * rim : edge === 1 ? WORLD.h - rnd() * rim : t * WORLD.h;
    g.fillStyle = `rgba(255,255,255,${0.12 + rnd() * 0.3})`;
    g.beginPath(); g.ellipse(x, y, 14 + rnd() * 34, 3 + rnd() * 5, 0, 0, Math.PI * 2); g.fill();
  }
}

function paintGroundDetail(g, rnd) {
  // Speckle, salt-crack polygons, dune ripples and coral-floor dapple.
  for (let i = 0; i < 9000; i++) {
    const x = rnd() * WORLD.w, y = rnd() * WORLD.h;
    const biome = biomeAt(x, y);
    g.fillStyle = hexA(rnd() < 0.5 ? biome.deep : "#ffffff", 0.05 + rnd() * 0.1);
    g.beginPath();
    g.ellipse(x, y, 3 + rnd() * 16, 2 + rnd() * 7, rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }
  // Salt polygons: pale plates with bright rims, the flats' signature.
  for (let i = 0; i < 260; i++) {
    const x = 700 + rnd() * 2700, y = 1300 + rnd() * 1750;
    if (biomeAt(x, y).id !== "salt") continue;
    const r = 46 + rnd() * 90, sides = 5 + Math.floor(rnd() * 3), rot = rnd() * 3;
    g.beginPath();
    for (let s = 0; s < sides; s++) {
      const a = rot + (s / sides) * Math.PI * 2;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.62;
      s === 0 ? g.moveTo(px, py) : g.lineTo(px, py);
    }
    g.closePath();
    g.fillStyle = `rgba(255,252,240,${0.1 + rnd() * 0.16})`;
    g.fill();
    g.strokeStyle = "rgba(190,160,105,0.4)";
    g.lineWidth = 2.5;
    g.stroke();
  }
  // Dune ripples in the glass east.
  g.strokeStyle = "rgba(180,120,55,0.28)";
  g.lineWidth = 4;
  for (let i = 0; i < 190; i++) {
    const x = 3450 + rnd() * 1600, y = 150 + rnd() * 2000, len = 90 + rnd() * 220;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + len / 2, y - 16 - rnd() * 20, x + len, y);
    g.stroke();
  }
  // Coral dapple: pink and teal freckles under the forest.
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * 1850, y = rnd() * 1750;
    g.fillStyle = hexA(rnd() < 0.5 ? "#ff8fa3" : "#2a9d8f", 0.08 + rnd() * 0.14);
    g.beginPath(); g.arc(x, y, 3 + rnd() * 11, 0, Math.PI * 2); g.fill();
  }
}

const POOLS = [
  [2750, 2550, 210], [1150, 1250, 150], [700, 420, 130], [3300, 2300, 140],
  [2050, 3050, 170], [4600, 2050, 130], [1500, 1900, 120], [3950, 1750, 110],
];

function paintTidePools(g, rnd) {
  for (const [x, y, r] of POOLS) {
    const grad = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
    grad.addColorStop(0, "#bfeef2");
    grad.addColorStop(0.55, "#5fb8c4");
    grad.addColorStop(1, "#2f8296");
    g.fillStyle = grad;
    g.beginPath(); g.ellipse(x, y, r, r * 0.58, 0.2, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(255,255,255,0.65)";
    g.lineWidth = 4;
    g.beginPath(); g.ellipse(x, y, r, r * 0.58, 0.2, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 9; i++) {
      g.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.4})`;
      g.beginPath();
      g.ellipse(x + (rnd() - 0.5) * r * 1.3, y + (rnd() - 0.5) * r * 0.6,
        16 + rnd() * 42, 3 + rnd() * 4, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
}

function paintLampRoad(g) {
  // The old sea road between the lamps: a worn sandy track with a pale spine.
  const trace = () => {
    g.beginPath();
    ROAD.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
  };
  g.lineJoin = "round"; g.lineCap = "round";
  trace(); g.strokeStyle = "rgba(166,124,72,0.5)"; g.lineWidth = 64; g.stroke();
  trace(); g.strokeStyle = "rgba(232,205,155,0.85)"; g.lineWidth = 44; g.stroke();
  trace(); g.strokeStyle = "rgba(255,246,220,0.9)"; g.lineWidth = 5;
  g.setLineDash([26, 30]); g.stroke(); g.setLineDash([]);
}

function paintLandmarkAprons(g) {
  for (const lm of LANDMARKS) {
    const grad = g.createRadialGradient(lm.x, lm.y, 0, lm.x, lm.y, 170);
    grad.addColorStop(0, "rgba(255,250,230,0.4)");
    grad.addColorStop(1, "rgba(255,250,230,0)");
    g.fillStyle = grad;
    g.beginPath(); g.arc(lm.x, lm.y, 170, 0, Math.PI * 2); g.fill();
  }
}

function paintPortTown(g, rnd) {
  // Ember Port plaza: a great cobbled compass rose the market gathers on,
  // with a plank dock running east to the beached boats.
  const cx = 4360, cy = 3210;
  const plaza = g.createRadialGradient(cx, cy, 0, cx, cy, 470);
  plaza.addColorStop(0, "rgba(222,196,150,0.95)");
  plaza.addColorStop(0.8, "rgba(210,178,128,0.85)");
  plaza.addColorStop(1, "rgba(210,178,128,0)");
  g.fillStyle = plaza;
  g.beginPath(); g.ellipse(cx, cy, 500, 360, 0, 0, Math.PI * 2); g.fill();
  // Cobble rings and spokes.
  g.strokeStyle = "rgba(146,112,70,0.5)";
  for (const r of [110, 200, 300, 410]) {
    g.lineWidth = 5;
    g.beginPath(); g.ellipse(cx, cy, r, r * 0.72, 0, 0, Math.PI * 2); g.stroke();
  }
  g.lineWidth = 4;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 44);
    g.lineTo(cx + Math.cos(a) * 440, cy + Math.sin(a) * 320);
    g.stroke();
  }
  // The compass star at the plaza heart, in harbour red and gold.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 === 0 ? 96 : 58;
    g.fillStyle = i % 2 === 0 ? "rgba(200,85,61,0.8)" : "rgba(233,196,106,0.85)";
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len * 0.72);
    g.lineTo(cx + Math.cos(a + 0.3) * 26, cy + Math.sin(a + 0.3) * 19);
    g.lineTo(cx + Math.cos(a - 0.3) * 26, cy + Math.sin(a - 0.3) * 19);
    g.closePath(); g.fill();
  }
  for (let i = 0; i < 900; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 450;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.72;
    g.fillStyle = `rgba(120,88,52,${0.08 + rnd() * 0.14})`;
    g.beginPath(); g.ellipse(x, y, 7 + rnd() * 12, 4 + rnd() * 6, rnd() * 3, 0, Math.PI * 2); g.fill();
  }
  // Plank dock to the east boats.
  g.save();
  g.translate(4760, 3140);
  g.rotate(0.12);
  g.fillStyle = "#a98467";
  g.fillRect(-40, -46, 420, 92);
  g.strokeStyle = "rgba(90,60,40,0.65)"; g.lineWidth = 4;
  for (let x = -40; x <= 380; x += 42) {
    g.beginPath(); g.moveTo(x, -46); g.lineTo(x, 46); g.stroke();
  }
  g.strokeRect(-40, -46, 420, 92);
  g.restore();
}

export function hexA(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
