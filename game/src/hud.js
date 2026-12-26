// hud.js — the atlas furniture over the world: quest card, minimap with the
// lamp route, the full parchment map, dialogue, upgrades, title and victory.
// Everything is drawn in screen space after the world, so screenshots of the
// game show its map, task and route alongside the character and landmarks.

import {
  WORLD, BIOMES, LIGHTHOUSES, LANDMARKS, NPCS, ROAD,
  RELICS, LETTERS, RACES, HOUSES,
} from "./world.js";
import { roundRect } from "./actors.js";
import { SKY_SHRINES } from "./sky.js";
import { TIDE_BELLS } from "./tide.js";
import { TIDE_PEARLS } from "./deep.js";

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
  if (state.showJournal) drawJournal(g, state, view);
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
  panel(g, 18, 18, 438, 146);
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
    g.save(); g.translate(420, 66); g.rotate(a);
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
  // Secondary errands line: letters, relics, races — the living world.
  g.font = "600 12.5px Georgia, serif";
  g.fillStyle = "#9fe8e0";
  const lettersDone = state.letterStage;
  const racesDone = Object.keys(state.raceBest || {}).length;
  g.fillText(
    `✉ letters ${lettersDone}/6 · ❖ relics ${state.relicsFound.size}/12 · ✦ shrines ${state.shrinesLit.size}/9 · ♪ bells ${state.bellsRung ? state.bellsRung.size : 0}/8 · ○ pearls ${state.pearlsFound ? state.pearlsFound.size : 0}/12`,
    36, 146);
  if (state.race) {
    const race = RACES.find((r) => r.id === state.race.id);
    g.fillStyle = GOLD;
    g.font = "700 15px Georgia, serif";
    g.textAlign = "center";
    g.fillText(
      `⚑ ${race.name} — gate ${state.race.gate + 1}/${race.gates.length} · ${(state.time - state.race.startedAt).toFixed(1)}s (par ${race.par}s)`,
      640, 44);
    g.textAlign = "left";
  }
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
    g.beginPath();
    g.ellipse(x + (b.x + b.w / 2) * sx, y + (b.y + b.h / 2) * sy,
      (b.w / 2) * sx, (b.h / 2) * sy, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(122,84,44,0.45)"; g.lineWidth = 1.4; g.stroke();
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
  for (const shrine of SKY_SHRINES) {
    const px2 = x + shrine.x * sx, py2 = y + shrine.y * sy;
    g.fillStyle = state.shrinesLit.has(shrine.id) ? shrine.hue : "rgba(49,66,78,0.8)";
    g.save(); g.translate(px2, py2); g.rotate(Math.PI / 4);
    g.fillRect(-3.2, -3.2, 6.4, 6.4);
    g.restore();
  }
  // The tide-balloon, wherever it is moored.
  g.fillStyle = "#c8553d";
  g.beginPath();
  g.ellipse(x + state.balloon.x * sx, y + state.balloon.y * sy - 4, 5.4, 6.6, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#fff7e0"; g.lineWidth = 1.2; g.stroke();
  if (state.waypoint) {
    g.fillStyle = "#ef476f";
    const wx = x + state.waypoint.x * sx, wy = y + state.waypoint.y * sy;
    g.beginPath(); g.moveTo(wx, wy - 8); g.lineTo(wx + 6, wy); g.lineTo(wx, wy + 8); g.lineTo(wx - 6, wy);
    g.closePath(); g.fill();
  }
  // Drowned bells in the flooded channels, the tide-skiff, wraiths.
  for (const bell of TIDE_BELLS) {
    const bx = x + bell.x * sx, by = y + bell.y * sy;
    g.fillStyle = state.bellsRung && state.bellsRung.has(bell.id) ? bell.hue : "rgba(49,66,78,0.85)";
    g.beginPath(); g.arc(bx, by, 3.6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#7fd8c9"; g.lineWidth = 1.1;
    g.beginPath(); g.arc(bx, by, 5.2, 0, Math.PI * 2); g.stroke();
  }
  if (state.skiff) {
    g.fillStyle = "#2a9d8f";
    g.beginPath();
    g.moveTo(x + state.skiff.x * sx, y + state.skiff.y * sy - 7);
    g.lineTo(x + state.skiff.x * sx + 6, y + state.skiff.y * sy + 5);
    g.lineTo(x + state.skiff.x * sx - 6, y + state.skiff.y * sy + 5);
    g.closePath(); g.fill();
    g.strokeStyle = "#fff7e0"; g.lineWidth = 1.1; g.stroke();
  }
  for (const pearl of TIDE_PEARLS) {
    const qx = x + pearl.x * sx, qy = y + pearl.y * sy;
    g.fillStyle = state.pearlsFound && state.pearlsFound.has(pearl.id)
      ? "rgba(247,234,210,0.35)" : "#f3e8ff";
    g.beginPath(); g.arc(qx, qy, 2.8, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#b9a7e8"; g.lineWidth = 1;
    g.beginPath(); g.arc(qx, qy, 4.4, 0, Math.PI * 2); g.stroke();
  }
  for (const wraith of state.wraiths || []) {
    g.fillStyle = "#ff9e5e";
    g.beginPath(); g.arc(x + wraith.x * sx, y + wraith.y * sy, 3.4, 0, Math.PI * 2); g.fill();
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
  panel(g, 18, y, 548, 42, 14);
  g.textAlign = "left";
  g.fillStyle = INK;
  g.font = "600 15.5px Georgia, serif";
  const mode = state.diving ? `Diving ○ breath ${Math.max(0, Math.round(state.oxygen ?? 100))}%` : state.flying ? "Tide-balloon" : state.sailing ? "Tide-skiff ⛵" : state.driving ? "Sail-cart" : state.riding ? "Riding Brine" : "On foot";
  const wind = compassName(state.windAngle);
  const clock = state.storm > 0 ? "Sandstorm!" : dayPhaseName(state.dayT);
  const hearts = Math.max(0, Math.min(5, Math.round(state.hearts ?? 5)));
  g.fillText(`${mode}  ·  wind to the ${wind}  ·  ${clock}  ·  ${"♥".repeat(hearts)}${"♡".repeat(5 - hearts)}`, 36, y + 27);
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

function drawJournal(g, state, view) {
  g.fillStyle = "rgba(10,24,30,0.55)";
  g.fillRect(0, 0, view.w, view.h);
  const w = 620, h = 640, x = (view.w - w) / 2, y = (view.h - h) / 2;
  panel(g, x, y, w, h, 22);
  g.textAlign = "center";
  g.fillStyle = GOLD;
  g.font = "700 29px Georgia, serif";
  g.fillText("Courier's Journal", view.w / 2, y + 50);
  g.font = "italic 15.5px Georgia, serif";
  g.fillStyle = "#cfe3dd";
  g.fillText("Everything the dried sea asks of its lamp courier", view.w / 2, y + 78);
  const letter = LETTERS[state.letterStage];
  const rows = [
    ["✦ The Seven Lamps", `${state.lit.size} / 7 lit`,
      state.lit.size >= 7 ? "All burn. The tide remembers." : "Follow the gold route on the atlas."],
    ["✉ Undelivered Letters", `${state.letterStage} / 6 delivered`,
      letter
        ? state.letterCarrying
          ? `Carrying ${letter.item} — deliver it.`
          : `Next: ask ${NPCS.find((n) => n.id === letter.from).name}.`
        : "Every letter home at last."],
    ["❖ Lost Atlas Pages", `${state.relicsFound.size} / 12 found`,
      "Teal-glowing pages hide by the landmarks."],
    ["⚑ Sail-Cart Races", `${Object.keys(state.raceBest || {}).length} / 3 finished`,
      RACES.map((r) => `${r.name}${state.raceBest[r.id] ? ` ${state.raceBest[r.id].toFixed(1)}s` : ""}`).join(" · ")],
    ["🐚 Tide Shells", `${state.shellsFound.size} / 24 gathered`,
      "Spend them at Mira's workshop (U)."],
    ["🦀 Brine, Giant Salt Crab", state.riding ? "Riding now" : "Press R to whistle & ride",
      "Faster than the cart off-road. Shift to surge."],
    ["🐋 The Dust Leviathan", "Circling the salt flats",
      "Sail in its shadow for a doubled wind."],
    ["✦ Sky Shrines", `${state.shrinesLit.size} / 9 awake`,
      "Crystal shrines form the Returning Tide constellation. Walk or fly into the ring."],
    ["🎈 The Tide-Balloon & Pell", state.flying ? "Flying now" : "Press B to board",
      "A fourth way to travel, with Pell the lantern spirit at your shoulder."],
    ["⛵ The Tide-Skiff & Drowned Bells", `${state.bellsRung ? state.bellsRung.size : 0} / 8 bells rung`,
      "Press V to sail the flooded channels. Each bell raises the returning tide."],
    ["👻 Salt Wraiths", `${state.wraithsBanished || 0} banished · ♥ ${Math.round(state.hearts ?? 5)}/5`,
      "They hunt your lantern after dark. Q flares; lit lamps are refuge."],
    ["○ The Sea Below & Tide Pearls", `${state.pearlsFound ? state.pearlsFound.size : 0} / 12 pearls`,
      "Press C in deep channel water to dive the sunken first Ember Port. Vents & Mother Tide refill breath."],
  ];
  rows.forEach(([title, count, note], i) => {
    const rowY = y + 92 + i * 42.5;
    g.fillStyle = "rgba(247,234,210,0.07)";
    roundRect(g, x + 28, rowY, w - 56, 37, 12); g.fill();
    g.textAlign = "left";
    g.fillStyle = INK;
    g.font = "700 16px Georgia, serif";
    g.fillText(title, x + 46, rowY + 19);
    g.font = "12.5px Georgia, serif";
    g.fillStyle = "#9fc4bb";
    g.fillText(note, x + 46, rowY + 35);
    g.textAlign = "right";
    g.fillStyle = GOLD;
    g.font = "700 14.5px Georgia, serif";
    g.fillText(count, x + w - 46, rowY + 25);
  });
  g.textAlign = "center";
  g.fillStyle = "#9fc4bb";
  g.font = "14px Georgia, serif";
  g.fillText("J or Esc — close the journal", view.w / 2, y + h - 16);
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
  // Painted sea, then each biome as an organic inked landmass with a
  // hand-drawn coastline, contour rings and its own little icons.
  const seaGrad = g.createLinearGradient(mapX, mapY, mapX, mapY + mapH);
  seaGrad.addColorStop(0, "#8fd0d4");
  seaGrad.addColorStop(1, "#5aa7b4");
  g.fillStyle = seaGrad; g.fillRect(mapX, mapY, mapW, mapH);
  g.strokeStyle = "rgba(255,255,255,0.4)"; g.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const wx = mapX + ((i * 211) % Math.round(mapW));
    const wy = mapY + ((i * 167) % Math.round(mapH));
    g.beginPath();
    g.arc(wx, wy, 13, Math.PI * 0.15, Math.PI * 0.85);
    g.stroke();
  }
  for (const b of [BIOMES[1], BIOMES[0], BIOMES[2], BIOMES[3], BIOMES[4]]) {
    const bx = mapX + b.x * sx, by = mapY + b.y * sy;
    const bw = b.w * sx, bh = b.h * sy;
    const blob = (inset) => {
      g.beginPath();
      const pts = 14;
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2;
        const wobble = 1 + Math.sin(a * 3 + b.x * 0.01) * 0.055 + Math.cos(a * 5 + b.y * 0.01) * 0.035;
        const px = bx + bw / 2 + Math.cos(a) * (bw / 2 - inset) * wobble;
        const py = by + bh / 2 + Math.sin(a) * (bh / 2 - inset) * wobble;
        i === 0 ? g.moveTo(px, py) : g.lineTo(px, py);
      }
      g.closePath();
    };
    blob(0);
    g.fillStyle = b.ground; g.fill();
    g.strokeStyle = "rgba(122,84,44,0.65)"; g.lineWidth = 2.4; g.stroke();
    blob(16);
    g.strokeStyle = "rgba(122,84,44,0.3)"; g.lineWidth = 1.6; g.stroke();
    blob(34);
    g.strokeStyle = "rgba(122,84,44,0.18)"; g.stroke();
    // Biome icons scattered inside the landmass.
    for (let i = 0; i < 9; i++) {
      const ix = bx + bw * (0.16 + ((i * 37) % 68) / 100);
      const iy = by + bh * (0.2 + ((i * 53) % 60) / 100);
      drawBiomeIcon(g, b.id, ix, iy, 0.85);
    }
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
  // The Returning Tide constellation: shrine diamonds joined in order.
  g.strokeStyle = "rgba(123,44,191,0.55)"; g.lineWidth = 2; g.setLineDash([5, 6]);
  g.beginPath();
  SKY_SHRINES.forEach((shrine, i) => {
    const px2 = mapX + shrine.x * sx, py2 = mapY + shrine.y * sy;
    i === 0 ? g.moveTo(px2, py2) : g.lineTo(px2, py2);
  });
  g.stroke(); g.setLineDash([]);
  for (const shrine of SKY_SHRINES) {
    const px2 = mapX + shrine.x * sx, py2 = mapY + shrine.y * sy;
    const lit = state.shrinesLit.has(shrine.id);
    if (lit) {
      const halo = g.createRadialGradient(px2, py2, 0, px2, py2, 26);
      halo.addColorStop(0, "rgba(199,125,219,0.7)");
      halo.addColorStop(1, "rgba(199,125,219,0)");
      g.fillStyle = halo;
      g.beginPath(); g.arc(px2, py2, 26, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = lit ? shrine.hue : "#5e548e";
    g.save(); g.translate(px2, py2); g.rotate(Math.PI / 4);
    g.fillRect(-6, -6, 12, 12);
    g.strokeStyle = "#fff7e0"; g.lineWidth = 1.8; g.strokeRect(-6, -6, 12, 12);
    g.restore();
  }
  g.fillStyle = "#5e548e";
  g.font = "italic 700 12.5px Georgia, serif";
  g.textAlign = "center";
  g.fillText("9 sky shrines — the Returning Tide", mapX + 2280 * sx, mapY + 1260 * sy);
  // Relics still lost, race starts, the town and the Leviathan.
  for (const relic of RELICS) {
    if (state.relicsFound.has(relic.id)) continue;
    const rx = mapX + relic.x * sx, ry = mapY + relic.y * sy;
    g.fillStyle = "#2a9d8f";
    g.save(); g.translate(rx, ry); g.rotate(0.6);
    g.fillRect(-3.4, -4.6, 6.8, 9.2);
    g.restore();
  }
  g.font = "700 12px Georgia, serif";
  for (const race of RACES) {
    const [gx, gy] = race.gates[0];
    const rx = mapX + gx * sx, ry = mapY + gy * sy;
    g.strokeStyle = "#7a4a12"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(rx, ry + 8); g.lineTo(rx, ry - 12); g.stroke();
    g.fillStyle = "#c8553d";
    g.beginPath(); g.moveTo(rx, ry - 12); g.lineTo(rx + 13, ry - 7); g.lineTo(rx, ry - 2);
    g.closePath(); g.fill();
    g.fillStyle = "#6b4e2e";
    if (race.id === "harbour") {
      g.textAlign = "right";
      g.fillText(race.name, rx - 16, ry + 3);
    } else {
      g.textAlign = "left";
      g.fillText(race.name, rx + 16, ry + 3);
    }
  }
  // Ember Port houses as a little town cluster.
  for (const house of HOUSES) {
    const hx = mapX + house.x * sx, hy = mapY + house.y * sy;
    g.fillStyle = house.roof;
    g.beginPath();
    g.moveTo(hx - 6, hy + 4); g.lineTo(hx, hy - 7); g.lineTo(hx + 6, hy + 4);
    g.closePath(); g.fill();
    g.fillStyle = "#f4ead2"; g.fillRect(hx - 4.6, hy + 4, 9.2, 6);
  }
  g.fillStyle = "#4a3428";
  g.font = "700 13px Georgia, serif";
  g.textAlign = "center";
  g.fillText("Ember Port town", mapX + 4080 * sx, mapY + 3660 * sy);
  // The Dust Leviathan, wherever it swims now.
  const levX = mapX + state.leviathan.x * sx, levY = mapY + state.leviathan.y * sy;
  g.save(); g.translate(levX, levY);
  g.fillStyle = "rgba(90,113,137,0.9)";
  g.beginPath(); g.ellipse(0, 0, 26, 10, 0, 0, Math.PI * 2); g.fill();
  g.beginPath();
  g.moveTo(-24, 0); g.lineTo(-40, -10); g.lineTo(-36, 8); g.closePath(); g.fill();
  g.fillStyle = "#fff7e0";
  g.beginPath(); g.arc(16, -2, 3, 0, Math.PI * 2); g.fill();
  g.restore();
  g.fillStyle = "#41576e";
  g.font = "italic 700 12.5px Georgia, serif";
  g.fillText("Dust Leviathan", levX, levY - 18);
  // The tide-balloon on the parchment.
  const balX = mapX + state.balloon.x * sx, balY = mapY + state.balloon.y * sy;
  g.fillStyle = "#c8553d";
  g.beginPath(); g.ellipse(balX, balY - 8, 9, 11, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#f2cc8f"; g.fillRect(balX - 3, balY - 19, 6, 22);
  g.fillStyle = "#9a6b3f"; g.fillRect(balX - 5, balY + 5, 10, 7);
  // Drowned bells and the tide-skiff on the flooded channels.
  for (const bell of TIDE_BELLS) {
    const bx = mapX + bell.x * sx, by = mapY + bell.y * sy;
    const rung = state.bellsRung && state.bellsRung.has(bell.id);
    if (rung) {
      const halo = g.createRadialGradient(bx, by, 0, bx, by, 22);
      halo.addColorStop(0, "rgba(127,216,201,0.75)");
      halo.addColorStop(1, "rgba(127,216,201,0)");
      g.fillStyle = halo;
      g.beginPath(); g.arc(bx, by, 22, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = rung ? bell.hue : "#17616e";
    g.beginPath();
    g.moveTo(bx - 6, by + 6); g.quadraticCurveTo(bx - 6, by - 8, bx, by - 10);
    g.quadraticCurveTo(bx + 6, by - 8, bx + 6, by + 6);
    g.closePath(); g.fill();
    g.strokeStyle = "#fff7e0"; g.lineWidth = 1.3; g.stroke();
  }
  g.fillStyle = "#17616e";
  g.font = "italic 700 12.5px Georgia, serif";
  g.fillText("8 drowned bells — sail the blue channels (V)", mapX + 1750 * sx, mapY + 1960 * sy);
  for (const pearl of TIDE_PEARLS) {
    const qx = mapX + pearl.x * sx, qy = mapY + pearl.y * sy;
    const got = state.pearlsFound && state.pearlsFound.has(pearl.id);
    g.fillStyle = got ? "rgba(140,120,170,0.45)" : "#ffffff";
    g.beginPath(); g.arc(qx, qy, 5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#8a6fc9"; g.lineWidth = 1.6;
    g.beginPath(); g.arc(qx, qy, 5, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = "#5a4390";
  g.fillText("12 tide pearls — dive the channels (C)", mapX + 2950 * sx, mapY + 3620 * sy);
  if (state.skiff) {
    const skX = mapX + state.skiff.x * sx, skY = mapY + state.skiff.y * sy;
    g.fillStyle = "#2a9d8f";
    g.beginPath();
    g.moveTo(skX, skY - 11); g.lineTo(skX + 8, skY + 7); g.lineTo(skX - 8, skY + 7);
    g.closePath(); g.fill();
    g.strokeStyle = "#fff7e0"; g.lineWidth = 1.4; g.stroke();
    g.fillStyle = "#17616e";
    g.fillText("tide-skiff", skX, skY + 22);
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
    `${state.lit.size}/7 lamps  ·  ${state.shrinesLit.size}/9 shrines  ·  ${state.bellsRung ? state.bellsRung.size : 0}/8 bells  ·  ${state.pearlsFound ? state.pearlsFound.size : 0}/12 pearls  ·  ${state.shellsFound.size}/24 shells  ·  ${state.relicsFound.size}/12 relics  ·  ${state.letterStage}/6 letters  ·  M / Esc — close`,
    view.w / 2, y + h - 30);
}

function drawBiomeIcon(g, biomeId, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (biomeId === "coral") {
    g.strokeStyle = "#8a5a44"; g.lineWidth = 3; g.lineCap = "round";
    g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -4); g.stroke();
    g.fillStyle = "#ff8fa3";
    for (const [ox, oy, r] of [[0, -12, 10], [-9, -5, 7], [9, -5, 7]]) {
      g.beginPath(); g.arc(ox, oy, r, 0, Math.PI * 2); g.fill();
    }
  } else if (biomeId === "glass") {
    g.fillStyle = "#9fe8e0";
    g.beginPath(); g.moveTo(-7, 10); g.lineTo(0, -16); g.lineTo(7, 10); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,0.6)";
    g.beginPath(); g.moveTo(-7, 10); g.lineTo(0, -16); g.lineTo(0, 10); g.closePath(); g.fill();
  } else if (biomeId === "wreck") {
    g.strokeStyle = "#7f5539"; g.lineWidth = 3.4; g.lineCap = "round";
    g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -16); g.stroke();
    g.fillStyle = "rgba(244,241,222,0.95)";
    g.beginPath(); g.moveTo(2, -15); g.lineTo(14, -4); g.lineTo(2, -2); g.closePath(); g.fill();
    g.fillStyle = "#7f5539";
    g.beginPath(); g.moveTo(-13, 6); g.lineTo(13, 6); g.lineTo(7, 12); g.lineTo(-7, 12); g.closePath(); g.fill();
  } else if (biomeId === "port") {
    g.fillStyle = "#c8553d";
    g.beginPath(); g.moveTo(-10, -2); g.lineTo(0, -13); g.lineTo(10, -2); g.closePath(); g.fill();
    g.fillStyle = "#f4ead2"; g.fillRect(-7, -2, 14, 12);
  } else {
    // Salt spire.
    g.fillStyle = "#ffffff";
    g.beginPath(); g.moveTo(-6, 10); g.lineTo(1, -14); g.lineTo(7, 10); g.closePath(); g.fill();
    g.strokeStyle = "rgba(160,130,80,0.7)"; g.lineWidth = 1.8; g.stroke();
  }
  g.restore();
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
  g.fillText("Light 7 lamps, wake 9 sky shrines, ring 8 drowned bells, dive for 12 tide pearls", view.w / 2, 244);
  g.font = "17px Georgia, serif";
  g.fillStyle = "rgba(247,234,210,0.94)";
  g.fillText("Sail & dive the flooding channels · sunken city below · giant crab & tide-balloon · salt wraiths after dark", view.w / 2, 276);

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
  g.fillText("WASD — move · E — talk & board · R — ride Brine · B — tide-balloon · V — tide-skiff · C — dive · F — light a lamp · M — atlas",
    view.w / 2, view.h - 62);
  g.fillText("Q — lantern flare vs wraiths · Shift — run / gust / surge · Space — brake · J — journal · click — waypoint · P — pause", view.w / 2, view.h - 36);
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
  g.fillText(`${state.shellsFound.size}/24 shells · ${state.shrinesLit.size}/9 shrines · ${state.bellsRung ? state.bellsRung.size : 0}/8 bells · ${state.pearlsFound ? state.pearlsFound.size : 0}/12 pearls · the atlas is yours`, view.w / 2, y + 238);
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
