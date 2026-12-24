// hud.js — the atlas furniture over the world: quest card, minimap with the
// lamp route, the full parchment map, dialogue, upgrades, title and victory.
// Everything is drawn in screen space after the world, so screenshots of the
// game show its map, task and route alongside the character and landmarks.

import { WORLD, BIOMES, LIGHTHOUSES, LANDMARKS, NPCS, ROAD } from "./world.js";
import { roundRect } from "./actors.js";

const INK = "#f7ead2";
const PANEL = "rgba(20,40,48,0.82)";
const GOLD = "#ffd166";

export function drawHud(g, state, view) {
  if (state.screen === "title") { drawTitle(g, state, view); return; }
  if (state.showMap && state.screen === "play") { drawFullMap(g, state, view); return; }
  drawQuestCard(g, state);
  drawMinimap(g, state, view);
  drawStatusBar(g, state, view);
  if (state.prompt) drawPrompt(g, state, view);
  if (state.dialogue) drawDialogue(g, state, view);
  if (state.toast && state.toast.until > state.time) drawToast(g, state, view);
  if (state.showUpgrades) drawUpgrades(g, state, view);
  if (state.screen === "victory") drawVictory(g, state, view);
  if (state.paused) drawPaused(g, view);
}

function panel(g, x, y, w, h, r = 16) {
  g.fillStyle = PANEL;
  roundRect(g, x, y, w, h, r); g.fill();
  g.strokeStyle = "rgba(255,209,102,0.45)";
  g.lineWidth = 1.6;
  roundRect(g, x, y, w, h, r); g.stroke();
}

function drawQuestCard(g, state) {
  const lit = state.lit.size;
  const next = LIGHTHOUSES.find((l) => !state.lit.has(l.id));
  panel(g, 18, 18, 348, 118);
  g.textAlign = "left"; g.textBaseline = "alphabetic";
  g.fillStyle = GOLD;
  g.font = "700 13px Georgia, serif";
  g.fillText("S A L T F A L L   A T L A S", 36, 44);
  g.fillStyle = INK;
  g.font = "700 21px Georgia, serif";
  if (next) {
    g.fillText(`Light the ${next.name}`, 36, 74);
    const d = Math.round(Math.hypot(next.x - state.player.x, next.y - state.player.y) / 10);
    const bearing = compassName(Math.atan2(next.y - state.player.y, next.x - state.player.x));
    g.font = "15px Georgia, serif";
    g.fillStyle = "#cfe3dd";
    g.fillText(`${lit} of 7 lamps lit  ·  ${d} m to the ${bearing}`, 36, 100);
    // Direction arrow, turning with the bearing to the lamp.
    const a = Math.atan2(next.y - state.player.y, next.x - state.player.x);
    g.save(); g.translate(332, 66); g.rotate(a);
    g.fillStyle = GOLD;
    g.beginPath(); g.moveTo(16, 0); g.lineTo(-10, -9); g.lineTo(-5, 0); g.lineTo(-10, 9);
    g.closePath(); g.fill();
    g.restore();
  } else {
    g.fillText("All seven lamps burn", 36, 74);
    g.font = "15px Georgia, serif"; g.fillStyle = "#cfe3dd";
    g.fillText("The tide is remembering. Roam free, courier.", 36, 100);
  }
  // Lamp pips.
  LIGHTHOUSES.forEach((lh, i) => {
    g.fillStyle = state.lit.has(lh.id) ? GOLD : "rgba(247,234,210,0.28)";
    g.beginPath(); g.arc(42 + i * 24, 120, 6.4, 0, Math.PI * 2); g.fill();
  });
}

function compassName(angle) {
  const names = ["east", "south-east", "south", "south-west", "west", "north-west", "north", "north-east"];
  const idx = Math.round(((angle * 180) / Math.PI + 360) / 45) % 8;
  return names[idx];
}

function drawMinimap(g, state, view) {
  const w = 238, h = 174, x = view.w - w - 18, y = 18;
  panel(g, x - 6, y - 6, w + 12, h + 34, 18);
  g.save();
  roundRect(g, x, y, w, h, 12); g.clip();
  const sx = w / WORLD.w, sy = h / WORLD.h;
  g.fillStyle = "#2f8296"; g.fillRect(x, y, w, h);
  for (const b of [BIOMES[1], BIOMES[0], BIOMES[2], BIOMES[3], BIOMES[4]]) {
    g.fillStyle = b.ground;
    roundRect(g, x + b.x * sx, y + b.y * sy, b.w * sx, b.h * sy, 26);
    g.fill();
  }
  // The lamp road, then the gold route still to travel.
  g.strokeStyle = "rgba(122,84,44,0.65)"; g.lineWidth = 2.4;
  g.beginPath();
  ROAD.forEach(([rx, ry], i) => (i === 0 ? g.moveTo(x + rx * sx, y + ry * sy) : g.lineTo(x + rx * sx, y + ry * sy)));
  g.stroke();
  const next = LIGHTHOUSES.find((l) => !state.lit.has(l.id));
  if (next) {
    g.strokeStyle = GOLD; g.lineWidth = 2.6; g.setLineDash([6, 5]);
    g.beginPath();
    g.moveTo(x + state.player.x * sx, y + state.player.y * sy);
    g.lineTo(x + next.x * sx, y + next.y * sy);
    g.stroke(); g.setLineDash([]);
  }
  for (const lh of LIGHTHOUSES) {
    const lx = x + lh.x * sx, ly = y + lh.y * sy;
    g.fillStyle = state.lit.has(lh.id) ? GOLD : "#31424e";
    g.beginPath(); g.arc(lx, ly, state.lit.has(lh.id) ? 5.4 : 4.2, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#fff7e0"; g.lineWidth = 1.4;
    g.beginPath(); g.arc(lx, ly, 5.4, 0, Math.PI * 2); g.stroke();
  }
  if (state.waypoint) {
    g.fillStyle = "#ef476f";
    const wx = x + state.waypoint.x * sx, wy = y + state.waypoint.y * sy;
    g.beginPath(); g.moveTo(wx, wy - 8); g.lineTo(wx + 6, wy); g.lineTo(wx, wy + 8); g.lineTo(wx - 6, wy);
    g.closePath(); g.fill();
  }
  // The courier, as an arrow.
  const px = x + state.player.x * sx, py = y + state.player.y * sy;
  g.save(); g.translate(px, py); g.rotate(state.player.angle);
  g.fillStyle = "#ffffff";
  g.strokeStyle = "#17303a"; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(9, 0); g.lineTo(-6, -5.4); g.lineTo(-3, 0); g.lineTo(-6, 5.4);
  g.closePath(); g.fill(); g.stroke();
  g.restore();
  g.restore();
  g.fillStyle = INK;
  g.font = "600 12.5px Georgia, serif";
  g.textAlign = "right";
  g.fillText("THE DRIED SEA · M for atlas", x + w, y + h + 20);
}

function drawStatusBar(g, state, view) {
  const y = view.h - 58;
  panel(g, 18, y, 470, 42, 14);
  g.textAlign = "left";
  g.fillStyle = INK;
  g.font = "600 15.5px Georgia, serif";
  const mode = state.driving ? "Sail-cart" : "On foot";
  const wind = compassName(state.windAngle);
  const clock = state.storm > 0 ? "Sandstorm!" : dayPhaseName(state.dayT);
  g.fillText(`${mode}  ·  wind to the ${wind}  ·  ${clock}`, 36, y + 27);
  panel(g, view.w - 362, y, 344, 42, 14);
  g.fillStyle = GOLD;
  g.font = "700 16px Georgia, serif";
  g.fillText(`Shells ${state.shellsFound.size} / 24`, view.w - 344, y + 27);
  g.fillStyle = INK;
  g.font = "600 13.5px Georgia, serif";
  g.fillText(`Sail ${state.upgrades.sail} · Wheels ${state.upgrades.wheels} · Lantern ${state.upgrades.lantern}  (U)`,
    view.w - 222, y + 27);
}

function dayPhaseName(t) {
  if (t < 0.22) return "Night";
  if (t < 0.32) return "Dawn";
  if (t < 0.62) return "Day";
  if (t < 0.74) return "Golden hour";
  if (t < 0.84) return "Dusk";
  return "Night";
}

function drawPrompt(g, state, view) {
  g.font = "700 18px Georgia, serif";
  const w = g.measureText(state.prompt).width + 44;
  const x = (view.w - w) / 2, y = view.h - 128;
  panel(g, x, y, w, 44, 22);
  g.fillStyle = INK;
  g.textAlign = "center";
  g.fillText(state.prompt, view.w / 2, y + 29);
}

function drawDialogue(g, state, view) {
  const d = state.dialogue;
  const w = Math.min(760, view.w - 120), x = (view.w - w) / 2, y = view.h - 218;
  panel(g, x, y, w, 128, 18);
  g.textAlign = "left";
  g.fillStyle = GOLD;
  g.font = "700 17px Georgia, serif";
  g.fillText(d.npc.name, x + 28, y + 36);
  g.fillStyle = INK;
  g.font = "19px Georgia, serif";
  wrapText(g, d.npc.lines[d.line], x + 28, y + 68, w - 56, 26);
  g.fillStyle = "#9fc4bb";
  g.font = "13.5px Georgia, serif";
  g.textAlign = "right";
  g.fillText(d.line < d.npc.lines.length - 1 ? "E / click — continue" : "E / click — farewell", x + w - 24, y + 112);
}

function drawToast(g, state, view) {
  const text = state.toast.text;
  g.font = "700 20px Georgia, serif";
  const w = g.measureText(text).width + 56;
  const x = (view.w - w) / 2, y = 150;
  panel(g, x, y, w, 50, 25);
  g.fillStyle = GOLD;
  g.textAlign = "center";
  g.fillText(text, view.w / 2, y + 33);
}

export const UPGRADE_DEFS = [
  { key: "sail", name: "Bigger Sail", desc: "+ cart speed, stronger wind boost", costs: [3, 5, 8] },
  { key: "wheels", name: "Ironwood Wheels", desc: "+ acceleration and grip in drifts", costs: [3, 5, 8] },
  { key: "lantern", name: "Tide Lantern", desc: "+ light radius, shells call from farther", costs: [2, 4, 7] },
];

function drawUpgrades(g, state, view) {
  const w = 560, h = 330, x = (view.w - w) / 2, y = (view.h - h) / 2;
  g.fillStyle = "rgba(10,24,30,0.55)";
  g.fillRect(0, 0, view.w, view.h);
  panel(g, x, y, w, h, 22);
  g.textAlign = "center";
  g.fillStyle = GOLD;
  g.font = "700 27px Georgia, serif";
  g.fillText("Mira's Workshop", view.w / 2, y + 48);
  g.fillStyle = INK;
  g.font = "16px Georgia, serif";
  g.fillText(`You carry ${state.shells} tide shells. Press 1, 2 or 3 to fit an upgrade.`, view.w / 2, y + 76);
  UPGRADE_DEFS.forEach((def, i) => {
    const level = state.upgrades[def.key];
    const rowY = y + 104 + i * 62;
    g.fillStyle = "rgba(247,234,210,0.08)";
    roundRect(g, x + 30, rowY, w - 60, 52, 14); g.fill();
    g.textAlign = "left";
    g.fillStyle = INK;
    g.font = "700 18px Georgia, serif";
    g.fillText(`${i + 1}. ${def.name}`, x + 50, rowY + 24);
    g.font = "14px Georgia, serif";
    g.fillStyle = "#cfe3dd";
    g.fillText(def.desc, x + 50, rowY + 43);
    g.textAlign = "right";
    g.font = "700 16px Georgia, serif";
    g.fillStyle = level >= 3 ? "#8fd0a8" : GOLD;
    g.fillText(level >= 3 ? "MAX" : `${"●".repeat(level)}${"○".repeat(3 - level)}  ${def.costs[level]} shells`,
      x + w - 50, rowY + 32);
  });
  g.textAlign = "center";
  g.fillStyle = "#9fc4bb";
  g.font = "14px Georgia, serif";
  g.fillText("U or Esc — close", view.w / 2, y + h - 18);
}

function drawFullMap(g, state, view) {
  g.fillStyle = "rgba(10,24,30,0.62)";
  g.fillRect(0, 0, view.w, view.h);
  const margin = 54;
  const w = view.w - margin * 2, h = view.h - margin * 2;
  const x = margin, y = margin;
  // Parchment.
  const grad = g.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, "#f6e7c3");
  grad.addColorStop(0.55, "#efdcb2");
  grad.addColorStop(1, "#e6cf9e");
  g.fillStyle = grad;
  roundRect(g, x, y, w, h, 22); g.fill();
  g.strokeStyle = "#8a6d3b"; g.lineWidth = 3;
  roundRect(g, x, y, w, h, 22); g.stroke();
  g.strokeStyle = "rgba(138,109,59,0.5)"; g.lineWidth = 1.4;
  roundRect(g, x + 12, y + 12, w - 24, h - 24, 16); g.stroke();

  const mapX = x + 34, mapY = y + 78, mapW = w - 68, mapH = h - 150;
  const sx = mapW / WORLD.w, sy = mapH / WORLD.h;
  g.save();
  roundRect(g, mapX, mapY, mapW, mapH, 14); g.clip();
  g.fillStyle = "#7fc4c9"; g.fillRect(mapX, mapY, mapW, mapH);
  for (const b of [BIOMES[1], BIOMES[0], BIOMES[2], BIOMES[3], BIOMES[4]]) {
    g.fillStyle = b.ground;
    roundRect(g, mapX + b.x * sx, mapY + b.y * sy, b.w * sx, b.h * sy, 54);
    g.fill();
    g.strokeStyle = "rgba(122,84,44,0.35)"; g.lineWidth = 1.6; g.stroke();
  }
  // Lamp road and the remaining route.
  g.strokeStyle = "rgba(122,84,44,0.75)"; g.lineWidth = 3.4; g.lineJoin = "round";
  g.beginPath();
  ROAD.forEach(([rx, ry], i) => (i === 0 ? g.moveTo(mapX + rx * sx, mapY + ry * sy) : g.lineTo(mapX + rx * sx, mapY + ry * sy)));
  g.stroke();
  const next = LIGHTHOUSES.find((l) => !state.lit.has(l.id));
  if (next) {
    g.strokeStyle = "#d98a1f"; g.lineWidth = 3.6; g.setLineDash([9, 7]);
    g.beginPath();
    g.moveTo(mapX + state.player.x * sx, mapY + state.player.y * sy);
    g.lineTo(mapX + next.x * sx, mapY + next.y * sy);
    g.stroke(); g.setLineDash([]);
  }
  // Landmarks and travellers.
  g.font = "600 12px Georgia, serif";
  for (const lm of LANDMARKS) {
    const lx = mapX + lm.x * sx, ly = mapY + lm.y * sy;
    g.fillStyle = "#7a542c";
    g.beginPath(); g.arc(lx, ly, 3.6, 0, Math.PI * 2); g.fill();
    const flip = ["Wind Harp", "Sunken Bell"].includes(lm.name);
    g.textAlign = flip ? "right" : "left";
    const labelX = lx + (flip ? -7 : 7);
    g.strokeStyle = "rgba(246,231,195,0.85)"; g.lineWidth = 3.4;
    g.strokeText(lm.name, labelX, ly + 4);
    g.fillStyle = "rgba(74,52,32,0.95)";
    g.fillText(lm.name, labelX, ly + 4);
  }
  for (const npc of NPCS) {
    g.fillStyle = npc.coat;
    g.beginPath(); g.arc(mapX + npc.x * sx, mapY + npc.y * sy, 5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#fff7e0"; g.lineWidth = 1.6; g.stroke();
  }
  // Lighthouses with names; lit ones shine.
  g.font = "700 14.5px Georgia, serif";
  for (const lh of LIGHTHOUSES) {
    const lx = mapX + lh.x * sx, ly = mapY + lh.y * sy;
    const lit = state.lit.has(lh.id);
    if (lit) {
      const halo = g.createRadialGradient(lx, ly, 0, lx, ly, 34);
      halo.addColorStop(0, "rgba(255,190,60,0.75)");
      halo.addColorStop(1, "rgba(255,190,60,0)");
      g.fillStyle = halo;
      g.beginPath(); g.arc(lx, ly, 34, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = lit ? "#e9a13b" : "#31424e";
    g.beginPath();
    g.moveTo(lx, ly - 13); g.lineTo(lx + 8, ly + 9); g.lineTo(lx - 8, ly + 9);
    g.closePath(); g.fill();
    g.fillStyle = "#4a3428";
    g.textAlign = "center";
    g.fillText(lh.name, lx, ly - 19);
  }
  // Biome names, letter-spaced by hand.
  g.fillStyle = "rgba(74,52,32,0.72)";
  g.font = "700 19px Georgia, serif";
  g.textAlign = "center";
  for (const b of BIOMES) {
    g.fillText(b.name.toUpperCase().split("").join(" "),
      mapX + b.label[0] * sx, mapY + b.label[1] * sy);
  }
  // The courier.
  const px = mapX + state.player.x * sx, py = mapY + state.player.y * sy;
  g.save(); g.translate(px, py); g.rotate(state.player.angle);
  g.fillStyle = "#c0392b";
  g.beginPath(); g.moveTo(13, 0); g.lineTo(-8, -7.4); g.lineTo(-4, 0); g.lineTo(-8, 7.4);
  g.closePath(); g.fill();
  g.restore();
  g.fillStyle = "#7a1f14";
  g.font = "700 13px Georgia, serif";
  g.fillText("YOU", px, py - 16);
  g.restore();

  // Title, compass rose and footer.
  g.fillStyle = "#4a3428";
  g.textAlign = "center";
  g.font = "700 31px Georgia, serif";
  g.fillText("Atlas of the Dried Sea", view.w / 2, y + 50);
  drawCompassRose(g, x + w - 78, y + 52, 34);
  g.font = "600 15.5px Georgia, serif";
  g.fillStyle = "#6b4e2e";
  g.fillText(
    `${state.lit.size} of 7 lamps lit  ·  ${state.shellsFound.size} of 24 tide shells  ·  5 biomes  ·  14 landmarks  ·  M / Esc — close the atlas`,
    view.w / 2, y + h - 30);
}

function drawCompassRose(g, x, y, r) {
  g.save(); g.translate(x, y);
  g.strokeStyle = "#8a6d3b"; g.lineWidth = 1.6;
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 === 0 ? r : r * 0.58;
    g.fillStyle = i === 6 ? "#c0392b" : "#8a6d3b";
    g.beginPath();
    g.moveTo(Math.cos(a) * len, Math.sin(a) * len);
    g.lineTo(Math.cos(a + 0.32) * r * 0.24, Math.sin(a + 0.32) * r * 0.24);
    g.lineTo(Math.cos(a - 0.32) * r * 0.24, Math.sin(a - 0.32) * r * 0.24);
    g.closePath(); g.fill();
  }
  g.fillStyle = "#4a3428";
  g.font = "700 15px Georgia, serif";
  g.textAlign = "center";
  g.fillText("N", 0, -r - 7);
  g.restore();
}

function drawTitle(g, state, view) {
  const grad = g.createLinearGradient(0, 0, 0, view.h);
  grad.addColorStop(0, "rgba(16,38,52,0.42)");
  grad.addColorStop(0.55, "rgba(16,38,52,0.12)");
  grad.addColorStop(1, "rgba(16,38,52,0.62)");
  g.fillStyle = grad;
  g.fillRect(0, 0, view.w, view.h);
  g.textAlign = "center";
  g.fillStyle = "rgba(255,241,214,0.92)";
  g.font = "600 17px Georgia, serif";
  g.fillText("T H E   S E A   L E F T .   T H E   L A M P S   R E M A I N .", view.w / 2, 118);
  g.fillStyle = "#fff7e0";
  g.font = "700 84px Georgia, serif";
  g.shadowColor = "rgba(20,40,48,0.55)"; g.shadowBlur = 18; g.shadowOffsetY = 4;
  g.fillText("SALTFALL ATLAS", view.w / 2, 202);
  g.shadowBlur = 0; g.shadowOffsetY = 0;
  g.font = "italic 23px Georgia, serif";
  g.fillStyle = "#ffe9b8";
  g.fillText("Light the 7 tide lighthouses across 5 biomes — on foot and by sail-cart", view.w / 2, 244);
  g.font = "17px Georgia, serif";
  g.fillStyle = "rgba(247,234,210,0.94)";
  g.fillText("14 landmarks · 6 travellers · 24 tide shells · day, night and sandstorms", view.w / 2, 276);

  const bw = 300, bh = 58, bx = (view.w - bw) / 2;
  const buttons = state.hasSave
    ? [["continue", "Continue the crossing", view.h - 238], ["new", "New journey", view.h - 164]]
    : [["new", "Begin the crossing", view.h - 200]];
  state.titleButtons = buttons.map(([id, label, by]) => ({ id, x: bx, y: by, w: bw, h: bh, label }));
  for (const b of state.titleButtons) {
    const hover = state.mouse.x >= b.x && state.mouse.x <= b.x + b.w &&
      state.mouse.y >= b.y && state.mouse.y <= b.y + b.h;
    g.fillStyle = hover ? "#e9a13b" : "rgba(20,40,48,0.85)";
    roundRect(g, b.x, b.y, b.w, b.h, 29); g.fill();
    g.strokeStyle = GOLD; g.lineWidth = 2;
    roundRect(g, b.x, b.y, b.w, b.h, 29); g.stroke();
    g.fillStyle = hover ? "#3d2b12" : INK;
    g.font = "700 21px Georgia, serif";
    g.fillText(b.label, view.w / 2, b.y + 37);
  }
  g.font = "15.5px Georgia, serif";
  g.fillStyle = "rgba(247,234,210,0.92)";
  g.fillText("WASD / arrows — move · E — talk & board the cart · F — light a lamp · M — atlas · U — upgrades · click — set a waypoint",
    view.w / 2, view.h - 62);
  g.fillText("Shift — run / catch a gust · Space — brake · wheel — zoom · P — pause", view.w / 2, view.h - 36);
}

function drawVictory(g, state, view) {
  g.fillStyle = "rgba(10,24,30,0.45)";
  g.fillRect(0, 0, view.w, view.h);
  const w = 640, h = 320, x = (view.w - w) / 2, y = (view.h - h) / 2;
  panel(g, x, y, w, h, 24);
  g.textAlign = "center";
  g.fillStyle = GOLD;
  g.font = "700 40px Georgia, serif";
  g.fillText("The tide remembers", view.w / 2, y + 72);
  g.fillStyle = INK;
  g.font = "20px Georgia, serif";
  wrapText(g, "Seven lamps burn over the dried sea. Somewhere beyond the salt, water is turning in its sleep — and every traveller on the lamp road knows your name.",
    x + 60, y + 116, w - 120, 30);
  g.font = "700 18px Georgia, serif";
  g.fillStyle = "#cfe3dd";
  g.fillText(`${state.shellsFound.size} of 24 tide shells gathered · the atlas is yours to roam`, view.w / 2, y + 238);
  g.fillStyle = GOLD;
  g.font = "700 19px Georgia, serif";
  g.fillText("Press Enter — keep roaming", view.w / 2, y + 282);
}

function drawPaused(g, view) {
  g.fillStyle = "rgba(10,24,30,0.5)";
  g.fillRect(0, 0, view.w, view.h);
  g.fillStyle = INK;
  g.font = "700 42px Georgia, serif";
  g.textAlign = "center";
  g.fillText("Paused", view.w / 2, view.h / 2);
  g.font = "17px Georgia, serif";
  g.fillText("P — resume · your crossing is saved as you travel", view.w / 2, view.h / 2 + 40);
}

function wrapText(g, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "", yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (g.measureText(test).width > maxWidth && line) {
      g.fillText(line, x, yy);
      line = word; yy += lineHeight;
    } else line = test;
  }
  if (line) g.fillText(line, x, yy);
  return yy;
}
