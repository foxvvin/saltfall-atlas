// deep.js — The Sea Below: under the flooded channels lies the drowned
// first Ember Port, sunk when the sea left and now waking as it returns.
// Press C in deep water to dive: swim the sunken streets among coral
// towers, fish schools and Mother Tide the great sea turtle, gather the
// 12 tide pearls from their giant clams, and mind your lantern-breath —
// bubble vents and Mother Tide's slipstream refill it. The wraiths
// cannot follow you down here.

import { TIDE_CHANNELS } from "./world.js";

// Twelve tide pearls in giant clams along the three channels, each one
// a small moon the old port divers used to harvest.
export const TIDE_PEARLS = [
  { name: "Harbour Pearl", x: 4420, y: 2980 },
  { name: "Anchor Pearl", x: 3560, y: 3240 },
  { name: "Mirror Pearl", x: 2820, y: 2480 },
  { name: "Psalm Pearl", x: 2140, y: 1980 },
  { name: "Piano Pearl", x: 1520, y: 2240 },
  { name: "Last Tide Pearl", x: 840, y: 2240 },
  { name: "Coral Pearl", x: 1020, y: 920 },
  { name: "Singing Pearl", x: 3300, y: 1660 },
  { name: "Ember Pearl", x: 4720, y: 2860 },
  { name: "Glass Pearl", x: 1240, y: 1420 },
  { name: "Wreck Pearl", x: 4080, y: 1820 },
  { name: "Dawn Pearl", x: 560, y: 1980 },
].map((p, i) => ({ id: i, ...p }));

// Bubble vents: cracks in the old sea floor breathing silver air.
export const BUBBLE_VENTS = [
  { x: 4300, y: 3060 }, { x: 2700, y: 2520 }, { x: 2280, y: 1900 },
  { x: 1650, y: 2320 }, { x: 720, y: 2130 }, { x: 1040, y: 800 },
  { x: 3150, y: 1580 }, { x: 3250, y: 3200 },
];

// The sunken streets of Old Ember, drawn where the channels run deep:
// drowned houses with lit windows, a broken arch, the old bell tower.
const RUINS = [
  { x: 4360, y: 3120, w: 150, h: 190, kind: "tower" },
  { x: 4180, y: 3180, w: 120, h: 110, kind: "house" },
  { x: 4560, y: 3180, w: 130, h: 130, kind: "house" },
  { x: 2740, y: 2580, w: 170, h: 150, kind: "arch" },
  { x: 2320, y: 1960, w: 120, h: 120, kind: "house" },
  { x: 1680, y: 2380, w: 140, h: 160, kind: "tower" },
  { x: 760, y: 2190, w: 160, h: 140, kind: "arch" },
  { x: 1080, y: 860, w: 120, h: 130, kind: "house" },
  { x: 3190, y: 1640, w: 130, h: 150, kind: "tower" },
  { x: 3290, y: 3260, w: 120, h: 110, kind: "house" },
];

// Mother Tide, the great sea turtle, circles the deep channels on a
// slow gyre; swim in her slipstream and your breath comes back.
export function turtleAt(time) {
  const cx = 2600, cy = 2200, rx = 1950, ry = 950;
  const a = time * 0.021 + 0.72;
  const x = cx + Math.cos(a) * rx;
  const y = cy + Math.sin(a) * ry;
  const a2 = a + 0.02;
  const angle = Math.atan2(
    (cy + Math.sin(a2) * ry) - y, (cx + Math.cos(a2) * rx) - x);
  return { x, y, angle };
}

// Deterministic pseudo-random from a seed, so the sea floor is the same
// every dive and in every screenshot.
function seeded(n) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

// The whole underwater world, drawn in world space over the surface
// scene: deep gradient water, god rays, the seabed along the channels,
// coral gardens, ruins, clams, vents, fish, turtle and the diver.
export function drawUnderwater(g, state, view) {
  const time = state.time;
  const camX = state.camera.x, camY = state.camera.y;
  const zoom = state.camera.zoom;
  const viewW = view.w / zoom, viewH = view.h / zoom;

  // Deep water: a vertical gradient from sunlit teal to abyss blue,
  // darker after dark when only the lantern and pearls shine.
  const night = state.dayT < 0.22 || state.dayT > 0.86 ? 1
    : state.dayT > 0.74 ? (state.dayT - 0.74) / 0.12 : 0;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  const grad = g.createLinearGradient(0, 0, 0, view.h);
  grad.addColorStop(0, night > 0.5 ? "#0a2e44" : "#1b7f96");
  grad.addColorStop(0.55, night > 0.5 ? "#072238" : "#0f5d7d");
  grad.addColorStop(1, "#04182b");
  g.fillStyle = grad;
  g.fillRect(0, 0, view.w, view.h);
  // God rays slanting from the surface.
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 7; i++) {
    const rx = ((i * 331 + time * 14) % (view.w + 420)) - 210;
    const sway = Math.sin(time * 0.4 + i * 1.7) * 46;
    const ray = g.createLinearGradient(rx, 0, rx + sway, view.h);
    ray.addColorStop(0, `rgba(190,240,230,${0.16 * (1 - night * 0.75)})`);
    ray.addColorStop(1, "rgba(190,240,230,0)");
    g.fillStyle = ray;
    g.beginPath();
    g.moveTo(rx, -20); g.lineTo(rx + 74, -20);
    g.lineTo(rx + sway + 190, view.h); g.lineTo(rx + sway + 30, view.h);
    g.closePath(); g.fill();
  }
  g.globalCompositeOperation = "source-over";
  g.restore();

  g.save();
  g.translate(view.w / 2, view.h / 2);
  g.scale(zoom, zoom);
  g.translate(-camX, -camY);

  drawSeabed(g, time, camX, camY, viewW, viewH);
  for (const ruin of RUINS) {
    if (Math.abs(ruin.x - camX) < viewW / 2 + 320 &&
        Math.abs(ruin.y - camY) < viewH / 2 + 360) {
      drawRuin(g, ruin, time);
    }
  }
  drawCoralGardens(g, time, camX, camY, viewW, viewH);
  for (const vent of BUBBLE_VENTS) {
    if (Math.abs(vent.x - camX) < viewW / 2 + 200 &&
        Math.abs(vent.y - camY) < viewH / 2 + 320) {
      drawVent(g, vent, time);
    }
  }
  for (const pearl of TIDE_PEARLS) {
    if (Math.abs(pearl.x - camX) < viewW / 2 + 160 &&
        Math.abs(pearl.y - camY) < viewH / 2 + 200) {
      drawClam(g, pearl, state.pearlsFound.has(pearl.id), time);
    }
  }
  drawFishSchools(g, state, camX, camY, viewW, viewH);
  const turtle = turtleAt(time);
  if (Math.abs(turtle.x - camX) < viewW / 2 + 420 &&
      Math.abs(turtle.y - camY) < viewH / 2 + 420) {
    drawTurtle(g, turtle, time);
  }
  drawDiver(g, state, time);
  drawPlankton(g, time, camX, camY, viewW, viewH);
  g.restore();

  // Lantern light punched through the deep, and a soft vignette.
  g.save();
  const sx = view.w / 2 + (state.player.x - camX) * zoom;
  const sy = view.h / 2 + (state.player.y - camY) * zoom;
  g.globalCompositeOperation = "lighter";
  const glow = g.createRadialGradient(sx, sy - 16, 4, sx, sy - 16, 300 * zoom);
  glow.addColorStop(0, `rgba(255,214,140,${0.3 + night * 0.22})`);
  glow.addColorStop(1, "rgba(255,214,140,0)");
  g.fillStyle = glow;
  g.beginPath(); g.arc(sx, sy - 16, 300 * zoom, 0, Math.PI * 2); g.fill();
  g.restore();
}

function drawSeabed(g, time, camX, camY, viewW, viewH) {
  // Sandy floor ribbons under the channels, caustic light dancing on top.
  g.lineCap = "round"; g.lineJoin = "round";
  for (const channel of TIDE_CHANNELS) {
    for (const [width, style] of [
      [430, "rgba(24,74,92,0.85)"], [330, "rgba(38,102,116,0.9)"],
      [230, "rgba(84,140,138,0.85)"], [140, "rgba(150,178,150,0.8)"],
    ]) {
      g.beginPath();
      channel.forEach(([x, y], i) => {
        if (i === 0) g.moveTo(x, y);
        else {
          const [px, py] = channel[i - 1];
          g.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        }
      });
      g.strokeStyle = style;
      g.lineWidth = width;
      g.stroke();
    }
  }
  // Caustics: bright wandering arcs on the sand.
  g.strokeStyle = "rgba(200,245,235,0.35)";
  g.lineWidth = 2.4;
  for (let i = 0; i < 90; i++) {
    const x = camX + (seeded(i * 3 + 1) - 0.5) * viewW * 1.15;
    const y = camY + (seeded(i * 3 + 2) - 0.5) * viewH * 1.15;
    const r = 16 + seeded(i) * 30;
    const wob = Math.sin(time * 1.6 + i * 2.1) * 6;
    g.beginPath();
    g.arc(x + wob, y, r, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();
  }
}

function drawRuin(g, ruin, time) {
  const { x, y, w, h, kind } = ruin;
  g.save();
  g.translate(x, y);
  // Stone body, sea-worn teal-grey with algae at the waterline.
  const body = g.createLinearGradient(0, -h, 0, 30);
  body.addColorStop(0, "#5d7d84");
  body.addColorStop(0.7, "#3d5c66");
  body.addColorStop(1, "#2a4550");
  g.fillStyle = body;
  if (kind === "arch") {
    g.beginPath();
    g.moveTo(-w / 2, 26); g.lineTo(-w / 2, -h * 0.55);
    g.quadraticCurveTo(0, -h * 1.25, w / 2, -h * 0.55);
    g.lineTo(w / 2, 26); g.lineTo(w / 2 - 34, 26);
    g.lineTo(w / 2 - 34, -h * 0.42);
    g.quadraticCurveTo(0, -h * 0.92, -w / 2 + 34, -h * 0.42);
    g.lineTo(-w / 2 + 34, 26);
    g.closePath(); g.fill();
  } else {
    g.beginPath();
    g.moveTo(-w / 2, 26); g.lineTo(-w / 2, -h + 26);
    if (kind === "tower") {
      g.lineTo(-w / 2 + 16, -h - 22); g.lineTo(0, -h - 58);
      g.lineTo(w / 2 - 16, -h - 22);
    } else {
      g.lineTo(0, -h - 34);
    }
    g.lineTo(w / 2, -h + 26); g.lineTo(w / 2, 26);
    g.closePath(); g.fill();
  }
  g.strokeStyle = "rgba(16,38,48,0.7)";
  g.lineWidth = 3;
  g.stroke();
  // Lit windows: someone, or something, still keeps the lamps below.
  const cols = Math.max(2, Math.floor(w / 44));
  const rows = Math.max(2, Math.floor(h / 52));
  for (let cx = 0; cx < cols; cx++) {
    for (let cy = 0; cy < rows; cy++) {
      if (seeded(x + cx * 17 + cy * 31) < 0.22) continue;
      const wx = -w / 2 + 24 + cx * ((w - 48) / Math.max(1, cols - 1 || 1));
      const wy = -h + 52 + cy * 48;
      const flicker = 0.75 + 0.25 * Math.sin(time * 2.4 + cx * 3 + cy * 5 + x);
      g.fillStyle = `rgba(255,205,110,${0.9 * flicker})`;
      g.beginPath();
      g.roundRect(wx - 8, wy - 12, 16, 24, 7);
      g.fill();
      g.strokeStyle = "rgba(16,38,48,0.8)";
      g.lineWidth = 2;
      g.stroke();
    }
  }
  // Kelp beards swaying off the eaves.
  g.strokeStyle = "rgba(46,140,110,0.55)";
  g.lineWidth = 4; g.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const kx = -w / 2 + 12 + i * (w - 24) / 5;
    const sway = Math.sin(time * 1.3 + i * 1.9 + x * 0.01) * 13;
    g.beginPath();
    g.moveTo(kx, -h + 30);
    g.quadraticCurveTo(kx + sway, -h + 78, kx + sway * 1.6, -h + 122);
    g.stroke();
  }
  g.restore();
}

function drawCoralGardens(g, time, camX, camY, viewW, viewH) {
  const hues = ["#ef8fb5", "#f4845f", "#c77dbb", "#7fd8c9", "#ffd166"];
  let i = 0;
  for (const channel of TIDE_CHANNELS) {
    for (let seg = 0; seg < channel.length - 1; seg++) {
      const [ax, ay] = channel[seg];
      const [bx, by] = channel[seg + 1];
      for (let k = 0; k < 9; k++, i++) {
        const t = (k + seeded(i * 7 + 3)) / 9;
        const x = ax + (bx - ax) * t + (seeded(i * 7 + 4) - 0.5) * 300;
        const y = ay + (by - ay) * t + (seeded(i * 7 + 5) - 0.5) * 220;
        if (Math.abs(x - camX) > viewW / 2 + 90 || Math.abs(y - camY) > viewH / 2 + 110) continue;
        const sc = 0.7 + seeded(i * 7 + 6) * 1.15;
        const hue = hues[i % hues.length];
        g.save();
        g.translate(x, y);
        g.scale(sc, sc);
        g.strokeStyle = hue;
        g.lineWidth = 6; g.lineCap = "round";
        for (let b = -2; b <= 2; b++) {
          const sway = Math.sin(time * 1.1 + i + b) * 3;
          g.beginPath();
          g.moveTo(0, 0);
          g.quadraticCurveTo(b * 13 + sway, -26, b * 19 + sway * 1.6, -46 - Math.abs(2 - Math.abs(b)) * 9);
          g.stroke();
          g.fillStyle = "#fff3f8";
          g.beginPath();
          g.arc(b * 19 + sway * 1.6, -48 - Math.abs(2 - Math.abs(b)) * 9, 4.4, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = "rgba(199,125,187,0.4)";
        g.beginPath();
        g.moveTo(26, 0);
        g.quadraticCurveTo(8, -44, 26, -62);
        g.quadraticCurveTo(46, -44, 40, 0);
        g.closePath(); g.fill();
        g.restore();
      }
    }
  }
}

function drawVent(g, vent, time) {
  // Silver bubbles streaming up from a crack in the old floor.
  for (let i = 0; i < 14; i++) {
    const rise = ((time * 62 + i * 37 + vent.x * 0.13) % 300);
    const x = vent.x + Math.sin(time * 2.2 + i * 1.7) * 13 + (seeded(i + vent.x) - 0.5) * 26;
    const y = vent.y - rise;
    const r = 2.6 + (rise / 300) * 6.5;
    g.strokeStyle = `rgba(220,248,255,${0.75 * (1 - rise / 330)})`;
    g.lineWidth = 1.8;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.5)";
    g.beginPath(); g.arc(x - r * 0.32, y - r * 0.32, r * 0.3, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "rgba(160,220,215,0.35)";
  g.beginPath();
  g.ellipse(vent.x, vent.y + 8, 44, 13, 0, 0, Math.PI * 2);
  g.fill();
}

function drawClam(g, pearl, found, time) {
  const open = found ? 0.12 : 0.55 + Math.sin(time * 1.5 + pearl.id * 2.2) * 0.16;
  g.save();
  g.translate(pearl.x, pearl.y);
  if (!found) {
    const glow = g.createRadialGradient(0, -18, 2, 0, -18, 120);
    glow.addColorStop(0, "rgba(255,240,250,0.85)");
    glow.addColorStop(0.4, "rgba(199,190,255,0.35)");
    glow.addColorStop(1, "rgba(199,190,255,0)");
    g.fillStyle = glow;
    g.beginPath(); g.arc(0, -18, 120, 0, Math.PI * 2); g.fill();
  }
  // Lower shell.
  g.fillStyle = "#7a5c8f";
  g.beginPath();
  g.moveTo(-52, 6);
  g.quadraticCurveTo(-58, 34, 0, 40);
  g.quadraticCurveTo(58, 34, 52, 6);
  g.quadraticCurveTo(0, 20, -52, 6);
  g.closePath(); g.fill();
  g.strokeStyle = "rgba(40,24,60,0.7)"; g.lineWidth = 3; g.stroke();
  // Upper shell, hinged open.
  g.save();
  g.translate(-46, 4);
  g.rotate(-open);
  g.fillStyle = "#9678ad";
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(46, -34, 98, -4);
  g.quadraticCurveTo(50, 12, 0, 8);
  g.closePath(); g.fill();
  g.strokeStyle = "rgba(40,24,60,0.7)"; g.stroke();
  g.restore();
  // The pearl itself, a small moon on the clam's tongue.
  if (!found) {
    const bob = Math.sin(time * 2 + pearl.id) * 2.4;
    const pg = g.createRadialGradient(-5, -16 + bob, 2, 0, -10 + bob, 21);
    pg.addColorStop(0, "#ffffff");
    pg.addColorStop(0.55, "#f3e8ff");
    pg.addColorStop(1, "#b9a7e8");
    g.fillStyle = pg;
    g.beginPath(); g.arc(0, -10 + bob, 17, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(120,100,190,0.6)"; g.lineWidth = 2; g.stroke();
  }
  g.font = "600 13px Georgia, serif";
  g.textAlign = "center";
  g.fillStyle = "rgba(230,246,255,0.92)";
  g.fillText(found ? `○ ${pearl.name}` : pearl.name, 0, 62);
  g.restore();
}

function drawFishSchools(g, state, camX, camY, viewW, viewH) {
  const time = state.time;
  const hues = ["#ffd166", "#7fd8c9", "#ef8fb5", "#9fe8e0"];
  for (let school = 0; school < 9; school++) {
    const anchors = [
      [4300, 3060], [3250, 3200], [2700, 2520], [2280, 1900],
      [1650, 2320], [720, 2130], [1040, 800], [3150, 1580], [3950, 1750],
    ];
    const [ax2, ay2] = anchors[school % anchors.length];
    const cx = ax2 + Math.sin(time * 0.09 + school * 2.4) * 330;
    const cy = ay2 - 90 + Math.cos(time * 0.07 + school * 1.8) * 130;
    if (Math.abs(cx - camX) > viewW / 2 + 320 || Math.abs(cy - camY) > viewH / 2 + 320) continue;
    const dir = Math.cos(time * 0.07 + school * 2.4) >= 0 ? 1 : -1;
    g.fillStyle = hues[school % hues.length];
    for (let i = 0; i < 16; i++) {
      const fx = cx + (seeded(school * 100 + i * 3) - 0.5) * 300 +
        Math.sin(time * 1.7 + i * 1.3) * 14;
      const fy = cy + (seeded(school * 100 + i * 3 + 1) - 0.5) * 150 +
        Math.cos(time * 2.1 + i) * 8;
      const wag = Math.sin(time * 9 + i * 1.9) * 0.5;
      g.save();
      g.translate(fx, fy);
      g.scale(dir, 1);
      g.beginPath();
      g.ellipse(0, 0, 13, 5.4, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.moveTo(-11, 0);
      g.lineTo(-21, -7 + wag * 6);
      g.lineTo(-21, 7 + wag * 6);
      g.closePath(); g.fill();
      g.fillStyle = "#17303a";
      g.beginPath(); g.arc(7, -1.4, 1.9, 0, Math.PI * 2); g.fill();
      g.fillStyle = hues[school % hues.length];
      g.restore();
    }
  }
}

function drawTurtle(g, turtle, time) {
  g.save();
  g.translate(turtle.x, turtle.y);
  g.rotate(turtle.angle);
  const paddle = Math.sin(time * 1.6) * 0.34;
  // Flippers.
  g.fillStyle = "#3e7d6b";
  for (const [fx, fy, ph] of [[52, -52, 0], [52, 52, Math.PI], [-58, -46, Math.PI], [-58, 46, 0]]) {
    g.save();
    g.translate(fx, fy);
    g.rotate((fy < 0 ? -0.7 : 0.7) + Math.sin(time * 1.6 + ph) * 0.3);
    g.beginPath();
    g.ellipse(26, 0, 34, 13, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  void paddle;
  // Shell: a mossy island with a tiny lantern tree growing on it.
  const shell = g.createRadialGradient(-16, -18, 10, 0, 0, 105);
  shell.addColorStop(0, "#6fa287");
  shell.addColorStop(0.7, "#47755f");
  shell.addColorStop(1, "#2f5244");
  g.fillStyle = shell;
  g.beginPath(); g.ellipse(0, 0, 102, 76, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(20,44,36,0.75)"; g.lineWidth = 3.4; g.stroke();
  g.strokeStyle = "rgba(220,240,210,0.4)"; g.lineWidth = 2.2;
  for (const r of [34, 60, 84]) {
    g.beginPath(); g.ellipse(0, 0, r, r * 0.74, 0, 0, Math.PI * 2); g.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + 0.4;
    g.beginPath();
    g.moveTo(Math.cos(a) * 30, Math.sin(a) * 22);
    g.lineTo(Math.cos(a) * 96, Math.sin(a) * 70);
    g.stroke();
  }
  // Head, old and kind.
  g.fillStyle = "#5d9077";
  g.beginPath(); g.ellipse(116, 0, 27, 20, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#10241c";
  g.beginPath(); g.arc(128, -7, 3.4, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(128, 7, 3.4, 0, Math.PI * 2); g.fill();
  // The lantern tree.
  g.strokeStyle = "#4a3826"; g.lineWidth = 5; g.lineCap = "round";
  g.beginPath(); g.moveTo(-24, -6); g.quadraticCurveTo(-30, -44, -18, -66); g.stroke();
  for (const [lx, ly] of [[-40, -72], [-12, -84], [8, -64]]) {
    const glow = g.createRadialGradient(lx, ly, 2, lx, ly, 34);
    glow.addColorStop(0, "rgba(255,214,140,0.95)");
    glow.addColorStop(1, "rgba(255,214,140,0)");
    g.fillStyle = glow;
    g.beginPath(); g.arc(lx, ly, 34, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#ffd166";
    g.beginPath(); g.arc(lx, ly, 6, 0, Math.PI * 2); g.fill();
  }
  g.restore();
  g.font = "italic 600 15px Georgia, serif";
  g.textAlign = "center";
  g.fillStyle = "rgba(230,246,255,0.9)";
  g.fillText("Mother Tide", turtle.x, turtle.y + 112);
}

function drawDiver(g, state, time) {
  const p = state.player;
  const kick = Math.sin(time * 7) * (p.moving ? 1 : 0.25);
  g.save();
  g.translate(p.x, p.y);
  g.rotate(p.angle);
  g.scale(1.28, 1.28);
  // Bubble trail from the lantern-breath.
  for (let i = 0; i < 7; i++) {
    const rise = ((time * 46 + i * 29) % 130);
    g.strokeStyle = `rgba(220,248,255,${0.6 * (1 - rise / 140)})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(16 + Math.sin(time * 3 + i * 2) * 6, -14 - rise, 2.4 + rise / 42, 0, Math.PI * 2);
    g.stroke();
  }
  // Legs with brass fins, kicking.
  g.strokeStyle = "#17616e";
  g.lineWidth = 9; g.lineCap = "round";
  for (const side of [-1, 1]) {
    const bend = kick * side * 13;
    g.beginPath();
    g.moveTo(-16, side * 6);
    g.quadraticCurveTo(-34, side * 9 + bend * 0.5, -48, side * 8 + bend);
    g.stroke();
    g.fillStyle = "#e9a13b";
    g.save();
    g.translate(-52, side * 8 + bend);
    g.rotate(side * 0.24 + kick * side * 0.2);
    g.beginPath();
    g.moveTo(0, -4); g.lineTo(-22, -8); g.lineTo(-24, 3); g.lineTo(0, 5);
    g.closePath(); g.fill();
    g.restore();
  }
  // Coat body, scarf streaming.
  g.fillStyle = "#17616e";
  g.beginPath(); g.ellipse(0, 0, 27, 14.5, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#e9c46a"; g.lineWidth = 5;
  g.beginPath();
  g.moveTo(14, -6);
  g.quadraticCurveTo(-6, -16 + Math.sin(time * 4) * 4, -30, -12 + Math.sin(time * 4 + 1) * 6);
  g.stroke();
  // Arms reaching, one holding the lantern ahead.
  g.strokeStyle = "#17616e"; g.lineWidth = 8;
  g.beginPath(); g.moveTo(12, 8); g.quadraticCurveTo(30, 16, 42, 10); g.stroke();
  g.beginPath(); g.moveTo(12, -8); g.quadraticCurveTo(28, -18, 40, -14); g.stroke();
  // Brass diving helmet with a round glass face.
  const helm = g.createRadialGradient(30, -6, 3, 34, 0, 21);
  helm.addColorStop(0, "#f4c97a");
  helm.addColorStop(0.7, "#c98d3d");
  helm.addColorStop(1, "#8a5f24");
  g.fillStyle = helm;
  g.beginPath(); g.arc(34, 0, 19, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(80,54,16,0.8)"; g.lineWidth = 2.6; g.stroke();
  g.fillStyle = "#bfe8ef";
  g.beginPath(); g.arc(41, 0, 10.5, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#8a5f24"; g.stroke();
  g.fillStyle = "#17303a";
  g.beginPath(); g.arc(44, -3.4, 2, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(44, 3.4, 2, 0, Math.PI * 2); g.fill();
  // The lantern, burning under water as lanterns here do.
  const glow = g.createRadialGradient(58, 12, 2, 58, 12, 66);
  glow.addColorStop(0, "rgba(255,220,150,0.95)");
  glow.addColorStop(1, "rgba(255,220,150,0)");
  g.fillStyle = glow;
  g.beginPath(); g.arc(58, 12, 66, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffd166";
  g.beginPath(); g.arc(58, 12, 7.5, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#5d4630"; g.lineWidth = 2.6;
  g.strokeRect(51, 3, 14, 18);
  g.restore();
}

function drawPlankton(g, time, camX, camY, viewW, viewH) {
  g.fillStyle = "rgba(210,245,240,0.55)";
  for (let i = 0; i < 80; i++) {
    const x = camX + (seeded(i * 11 + 4) - 0.5) * viewW * 1.1 +
      Math.sin(time * 0.5 + i) * 22;
    const y = camY + (seeded(i * 11 + 7) - 0.5) * viewH * 1.1 -
      ((time * 9 + i * 53) % 160) + 80;
    g.beginPath();
    g.arc(x, y, 1.4 + seeded(i) * 2, 0, Math.PI * 2);
    g.fill();
  }
}
