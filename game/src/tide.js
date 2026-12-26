// tide.js — The Tide Wakes: the returning sea itself. As lamps, sky
// shrines and drowned bells wake, the three old tide channels flood wider
// and deeper until a sail-skiff can ride them across the dried sea.
// Eight drowned bells hang in the channels; ringing them raises the water
// further. After dark the salt wraiths rise from the unlit dark and hunt
// the courier's lantern — a lantern flare (Q) banishes them, and the
// light of a burning lighthouse is a refuge they cannot cross.

import { TIDE_CHANNELS } from "./world.js";

// Eight drowned bells, moored in the flooded channels. Sail (or walk, or
// fly) close and the current rings them; each one raises the tide.
export const TIDE_BELLS = [
  { name: "Harbour Bell", x: 4300, y: 3060, hue: "#ffd166" },
  { name: "Anchor Bell", x: 3250, y: 3200, hue: "#7fd8c9" },
  { name: "Mirror Bell", x: 2700, y: 2520, hue: "#9fe8e0" },
  { name: "Psalm Bell", x: 2280, y: 1900, hue: "#8fd0a8" },
  { name: "Piano Bell", x: 1650, y: 2320, hue: "#f4a261" },
  { name: "Last Tide Bell", x: 720, y: 2130, hue: "#c77dbb" },
  { name: "Coral Bell", x: 1040, y: 800, hue: "#ef8fb5" },
  { name: "Singing Bell", x: 3150, y: 1580, hue: "#e9c46a" },
].map((b, i) => ({ id: i, ...b }));

// How high the returning sea stands, 0..1: lamps call it, shrines coax
// it, bells ring it home. Even at the start the channels hold a ribbon of
// water deep enough for the skiff's shallow hull.
export function tideLevel(state) {
  const lamps = state.lit.size / 7;
  const shrines = state.shrinesLit.size / 9;
  const bells = (state.bellsRung ? state.bellsRung.size : 0) / TIDE_BELLS.length;
  return Math.min(1, 0.22 + lamps * 0.42 + shrines * 0.2 + bells * 0.26);
}

// Distance from a point to the nearest flooded channel, and the nearest
// point on it (so the skiff can be called to the water's edge).
export function nearestChannel(x, y) {
  let best = { dist: Infinity, x, y };
  for (const channel of TIDE_CHANNELS) {
    for (let i = 0; i < channel.length - 1; i++) {
      const [ax, ay] = channel[i];
      const [bx, by] = channel[i + 1];
      const dx = bx - ax, dy = by - ay;
      const len2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
      const px = ax + dx * t, py = ay + dy * t;
      const dist = Math.hypot(x - px, y - py);
      if (dist < best.dist) best = { dist, x: px, y: py };
    }
  }
  return best;
}

function traceChannel(g, channel) {
  g.beginPath();
  channel.forEach(([x, y], i) => {
    if (i === 0) g.moveTo(x, y);
    else {
      const [px, py] = channel[i - 1];
      g.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
    }
  });
  const [lx, ly] = channel[channel.length - 1];
  g.lineTo(lx, ly);
}

// The flooded channels: a wide living river with banks of foam, flowing
// current dashes, sun/moon sparkle and drifting wave arcs. Width grows
// with the tide level, so late-game the sea visibly takes the land back.
export function drawFloodWater(g, time, level, night) {
  const width = 74 + level * 190;
  g.lineCap = "round"; g.lineJoin = "round";
  for (const channel of TIDE_CHANNELS) {
    // Wet bank, then deep water, then the bright shallows.
    traceChannel(g, channel);
    g.strokeStyle = "rgba(94,122,96,0.35)";
    g.lineWidth = width + 34;
    g.stroke();
    traceChannel(g, channel);
    g.strokeStyle = `rgba(23,97,110,${0.72 + level * 0.24})`;
    g.lineWidth = width;
    g.stroke();
    traceChannel(g, channel);
    g.strokeStyle = `rgba(47,150,168,${0.55 + level * 0.3})`;
    g.lineWidth = width * 0.72;
    g.stroke();
    traceChannel(g, channel);
    g.strokeStyle = `rgba(127,216,201,${0.34 + night * 0.22})`;
    g.lineWidth = width * 0.4;
    g.stroke();
    // Foam edges breathing against the banks.
    for (const side of [-1, 1]) {
      g.save();
      g.translate(0, side * width * 0.46);
      traceChannel(g, channel);
      g.strokeStyle = `rgba(255,251,235,${0.32 + 0.18 * Math.sin(time * 1.6 + side)})`;
      g.lineWidth = 5;
      g.setLineDash([26, 40]);
      g.lineDashOffset = -time * 46 * side;
      g.stroke();
      g.restore();
    }
    g.setLineDash([]);
    // Current dashes racing toward the lamps.
    traceChannel(g, channel);
    g.strokeStyle = "rgba(255,255,255,0.5)";
    g.lineWidth = 4.6;
    g.setLineDash([34, 52]);
    g.lineDashOffset = -time * 150;
    g.stroke();
    g.setLineDash([]);
  }
  // Sparkle and wave arcs scattered deterministically along the water.
  for (const channel of TIDE_CHANNELS) {
    for (let i = 0; i < channel.length - 1; i++) {
      const [ax, ay] = channel[i];
      const [bx, by] = channel[i + 1];
      for (let k = 0; k < 7; k++) {
        const t = ((k * 0.173 + i * 0.31) % 1);
        const x = ax + (bx - ax) * t + Math.sin(time * 0.9 + k * 2.4 + i) * 18;
        const y = ay + (by - ay) * t + Math.cos(time * 0.7 + k * 1.9) * 12;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * 2.2 + k * 1.7 + i * 3));
        g.strokeStyle = night > 0.4
          ? `rgba(190,230,255,${0.55 * tw})`
          : `rgba(255,246,200,${0.6 * tw})`;
        g.lineWidth = 2.6;
        g.beginPath();
        g.arc(x, y, 9 + 5 * tw, Math.PI * 1.12, Math.PI * 1.88);
        g.stroke();
      }
    }
  }
}

// A drowned bell on its mooring frame, half in the water. Unrung bells
// sway dark; rung bells burn with their colour and throw a ring of light.
export function drawTideBell(g, bell, rung, time, night) {
  const bob = Math.sin(time * 1.4 + bell.id * 1.8) * 4;
  g.save();
  g.translate(bell.x, bell.y + bob);
  // Ripples.
  for (let i = 0; i < 3; i++) {
    const r = 30 + ((time * 26 + i * 22 + bell.id * 9) % 66);
    g.strokeStyle = `rgba(220,245,240,${0.42 * (1 - r / 110)})`;
    g.lineWidth = 2.6;
    g.beginPath();
    g.ellipse(0, 16, r, r * 0.38, 0, 0, Math.PI * 2);
    g.stroke();
  }
  if (rung) {
    const glow = g.createRadialGradient(0, -34, 4, 0, -34, 130);
    glow.addColorStop(0, bell.hue + "cc");
    glow.addColorStop(1, "rgba(255,209,102,0)");
    g.fillStyle = glow;
    g.beginPath(); g.arc(0, -34, 130, 0, Math.PI * 2); g.fill();
  }
  // Mooring posts and crossbeam.
  g.strokeStyle = "#5d4630";
  g.lineWidth = 7; g.lineCap = "round";
  g.beginPath();
  g.moveTo(-34, 22); g.lineTo(-26, -72);
  g.moveTo(34, 22); g.lineTo(26, -72);
  g.moveTo(-38, -72); g.lineTo(38, -72);
  g.stroke();
  // The bell itself, swinging.
  const swing = Math.sin(time * (rung ? 2.4 : 1.1) + bell.id) * (rung ? 0.16 : 0.06);
  g.save();
  g.translate(0, -72);
  g.rotate(swing);
  g.fillStyle = rung ? bell.hue : "#8a7a5c";
  g.beginPath();
  g.moveTo(-7, 0);
  g.quadraticCurveTo(-26, 12, -27, 40);
  g.lineTo(-33, 52); g.lineTo(33, 52); g.lineTo(27, 40);
  g.quadraticCurveTo(26, 12, 7, 0);
  g.closePath(); g.fill();
  g.strokeStyle = "rgba(70,50,25,0.65)"; g.lineWidth = 3; g.stroke();
  g.fillStyle = rung ? "#fff3cf" : "#6d5f45";
  g.beginPath(); g.arc(0, 58, 7, 0, Math.PI * 2); g.fill();
  g.restore();
  // Name plate.
  g.font = "600 13px Georgia, serif";
  g.textAlign = "center";
  g.fillStyle = night > 0.4 ? "rgba(247,234,210,0.92)" : "rgba(38,58,64,0.85)";
  g.fillText(rung ? `♪ ${bell.name}` : bell.name, 0, 46);
  g.restore();
}

// The tide-skiff: a shallow harbour boat with a striped lateen sail, a
// lantern at the prow and a foam wake when she runs.
export function drawTideSkiff(g, skiff, time, sailing) {
  const bob = Math.sin(time * 1.8 + skiff.x * 0.01) * 3;
  g.save();
  g.translate(skiff.x, skiff.y + bob);
  g.rotate(skiff.angle);
  g.scale(1.22, 1.22);
  // Wake.
  if (Math.abs(skiff.speed) > 60) {
    g.strokeStyle = "rgba(240,252,248,0.55)";
    g.lineWidth = 4; g.lineCap = "round";
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(-58, side * 12);
      g.quadraticCurveTo(-118, side * 30, -168 - Math.abs(skiff.speed) * 0.16, side * 44);
      g.stroke();
    }
  }
  // Hull.
  g.fillStyle = "rgba(30,50,58,0.3)";
  g.beginPath(); g.ellipse(0, 16, 78, 20, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#8a5a3b";
  g.beginPath();
  g.moveTo(-72, -6);
  g.quadraticCurveTo(-30, 26, 34, 22);
  g.quadraticCurveTo(74, 16, 86, -8);
  g.quadraticCurveTo(40, -20, -30, -18);
  g.quadraticCurveTo(-62, -16, -72, -6);
  g.closePath(); g.fill();
  g.strokeStyle = "#5d3d24"; g.lineWidth = 3.4; g.stroke();
  g.fillStyle = "#c98d5a";
  g.beginPath();
  g.moveTo(-58, -8);
  g.quadraticCurveTo(0, -18, 66, -10);
  g.quadraticCurveTo(30, 4, -30, 4);
  g.quadraticCurveTo(-52, 2, -58, -8);
  g.closePath(); g.fill();
  // Mast and striped lateen sail, bellied by the wind.
  const belly = 14 + Math.sin(time * 2.1) * 4 + Math.min(18, Math.abs(skiff.speed) * 0.03);
  g.strokeStyle = "#5d4630"; g.lineWidth = 5; g.lineCap = "round";
  g.beginPath(); g.moveTo(-4, -8); g.lineTo(-4, -118); g.stroke();
  const stripes = ["#f7ead2", "#c8553d", "#f7ead2", "#2a9d8f", "#f7ead2"];
  for (let i = 0; i < stripes.length; i++) {
    const t0 = i / stripes.length, t1 = (i + 1) / stripes.length;
    const topX = -4 + 66 * t0, topY = -118 + 16 * t0;
    const topX2 = -4 + 66 * t1, topY2 = -118 + 16 * t1;
    g.fillStyle = stripes[i];
    g.beginPath();
    g.moveTo(topX, topY);
    g.lineTo(topX2, topY2);
    g.quadraticCurveTo(topX2 - 8, -58 + belly * t1, 8 + 44 * t1, -14);
    g.quadraticCurveTo(8 + 44 * t0, -14, topX - 6, -60 + belly * t0);
    g.closePath(); g.fill();
  }
  g.strokeStyle = "rgba(93,70,48,0.7)"; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(-4, -118); g.lineTo(62, -102); g.stroke();
  // Prow lantern.
  const glow = g.createRadialGradient(80, -26, 2, 80, -26, 54);
  glow.addColorStop(0, "rgba(255,209,102,0.85)");
  glow.addColorStop(1, "rgba(255,209,102,0)");
  g.fillStyle = glow;
  g.beginPath(); g.arc(80, -26, 54, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffd166";
  g.beginPath(); g.arc(80, -26, 6.5, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#5d4630"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(72, -12); g.lineTo(80, -20); g.stroke();
  if (sailing) {
    g.fillStyle = "#ffd166";
    g.font = "700 13px Georgia, serif";
    g.textAlign = "center";
    g.fillText("⛵ tide-skiff", 0, 44);
  }
  g.restore();
}

// A salt wraith: a tattered sheet of pale mist with ember eyes, drifting
// toward the courier's lantern. It has no feet and leaves no wake.
export function drawWraith(g, wraith, time) {
  const hover = Math.sin(time * 2.3 + wraith.seed * 7) * 7;
  const sway = Math.sin(time * 1.7 + wraith.seed * 11) * 0.14;
  g.save();
  g.translate(wraith.x, wraith.y + hover);
  g.rotate(sway);
  const hurt = wraith.flash > 0;
  // Mist body.
  const body = g.createRadialGradient(0, -46, 6, 0, -30, 78);
  body.addColorStop(0, hurt ? "rgba(255,240,210,0.95)" : "rgba(196,232,228,0.88)");
  body.addColorStop(0.6, "rgba(120,180,190,0.5)");
  body.addColorStop(1, "rgba(90,140,160,0)");
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(-34, 6);
  g.quadraticCurveTo(-44, -58, -18, -86);
  g.quadraticCurveTo(0, -104, 20, -86);
  g.quadraticCurveTo(44, -56, 34, 8);
  // Tattered hem.
  for (let i = 0; i < 5; i++) {
    const x = 34 - i * 17;
    g.quadraticCurveTo(x - 4, 22 + (i % 2) * 12 + Math.sin(time * 3 + i + wraith.seed) * 5, x - 17, 8);
  }
  g.closePath(); g.fill();
  // Trailing arms.
  g.strokeStyle = "rgba(170,220,218,0.65)";
  g.lineWidth = 7; g.lineCap = "round";
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(side * 26, -52);
    g.quadraticCurveTo(side * 52, -34 + Math.sin(time * 2.6 + side) * 8, side * 58, -8);
    g.stroke();
  }
  // Ember eyes, fixed on the lantern.
  const lookX = Math.cos(wraith.angle) * 4;
  for (const side of [-1, 1]) {
    g.fillStyle = hurt ? "#ffffff" : "#ff9e5e";
    g.shadowColor = "#ff7b3d"; g.shadowBlur = 12;
    g.beginPath(); g.arc(side * 11 + lookX, -66, 4.6, 0, Math.PI * 2); g.fill();
  }
  g.shadowBlur = 0;
  // Hollow mouth.
  g.fillStyle = "rgba(24,44,56,0.75)";
  g.beginPath(); g.ellipse(lookX, -46, 6, 10 + Math.sin(time * 3.1 + wraith.seed) * 2.4, 0, 0, Math.PI * 2); g.fill();
  g.restore();
}

// The lantern flare ring, expanding from the courier.
export function drawFlare(g, x, y, age, radius) {
  if (age < 0 || age > 0.55) return;
  const t = age / 0.55;
  const r = 30 + (radius - 30) * (1 - Math.pow(1 - t, 2));
  g.save();
  g.strokeStyle = `rgba(255,214,120,${0.85 * (1 - t)})`;
  g.lineWidth = 7 * (1 - t) + 2;
  g.beginPath(); g.arc(x, y - 30, r, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = `rgba(255,246,210,${0.5 * (1 - t)})`;
  g.lineWidth = 3;
  g.beginPath(); g.arc(x, y - 30, r * 0.72, 0, Math.PI * 2); g.stroke();
  const glow = g.createRadialGradient(x, y - 30, 4, x, y - 30, r);
  glow.addColorStop(0, `rgba(255,224,150,${0.34 * (1 - t)})`);
  glow.addColorStop(1, "rgba(255,224,150,0)");
  g.fillStyle = glow;
  g.beginPath(); g.arc(x, y - 30, r, 0, Math.PI * 2); g.fill();
  g.restore();
}
