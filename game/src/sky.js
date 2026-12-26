// sky.js — The Sky Returns: the third crossing of Saltfall Atlas.
// Nine constellation shrines wake across the dried sea, a striped
// tide-balloon gives the courier a fourth way to travel (foot, sail-cart,
// giant crab, and now the wind itself), Pell the lantern spirit drifts at
// the courier's shoulder, three rival sail-carts race the lamp road, and
// when the lamps or the shrines are complete the port answers with
// fireworks, rising sky lanterns and a meteor shower over the aurora.

import { shadow, drawPerson, roundRect } from "./actors.js";
import { ROAD } from "./world.js";

// The nine sky shrines form the constellation of the Returning Tide.
// Lighting one (walk or fly close) pays shells and brightens the aurora;
// all nine loose a festival over Ember Port.
export const SKY_SHRINES = [
  { name: "Shrine of First Light", x: 4680, y: 2620, hue: "#ffd166" },
  { name: "Shrine of Glass Rain", x: 4420, y: 940, hue: "#7fd8c9" },
  { name: "Shrine of the High Wind", x: 3520, y: 420, hue: "#8ecae6" },
  { name: "Shrine of Coral Stars", x: 760, y: 430, hue: "#ff8fa3" },
  { name: "Shrine of the Salt Psalm", x: 2180, y: 2050, hue: "#c77dbb" },
  { name: "Shrine of Wreck Lanterns", x: 1120, y: 3320, hue: "#f4a261" },
  { name: "Shrine of the Mirror Sky", x: 2960, y: 2380, hue: "#9fe8e0" },
  { name: "Shrine of Anchor Weather", x: 3280, y: 3220, hue: "#e9c46a" },
  { name: "Shrine of the Last Tide", x: 430, y: 1780, hue: "#b388ff" },
].map((s, i) => ({ id: i, ...s }));

// Three rival couriers race the lamp road forever, sails coloured like
// harbour flags. They are company on the road, not enemies: pass them,
// race them, or follow their dust to the next lamp.
export const RIVAL_CARAVAN = [
  { name: "Vela of the Red Sail", sail: "#e63946", hull: "#7f1d2d", speed: 0.011, offset: 0.05 },
  { name: "Ondine of the Teal Sail", sail: "#2a9d8f", hull: "#14532d", speed: 0.013, offset: 0.42 },
  { name: "Casimir of the Violet Sail", sail: "#7b2cbf", hull: "#3c096c", speed: 0.010, offset: 0.74 },
];

const ROAD_SEGMENTS = (() => {
  const segs = [];
  let total = 0;
  for (let i = 0; i < ROAD.length - 1; i++) {
    const [ax, ay] = ROAD[i], [bx, by] = ROAD[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    segs.push({ ax, ay, bx, by, len, start: total });
    total += len;
  }
  return { segs, total };
})();

// A rival's place on the lamp road at a given time: a ping-pong run from
// Ember Port to the Last Tide Light and back, so the road is never empty.
export function rivalCartAt(rival, time) {
  const { segs, total } = ROAD_SEGMENTS;
  const cycle = (rival.offset + time * rival.speed) % 2;
  const forward = cycle < 1;
  let dist = (forward ? cycle : 2 - cycle) * total;
  for (const seg of segs) {
    if (dist <= seg.len || seg === segs[segs.length - 1]) {
      const t = seg.len ? Math.max(0, Math.min(1, dist / seg.len)) : 0;
      const x = seg.ax + (seg.bx - seg.ax) * t;
      const y = seg.ay + (seg.by - seg.ay) * t;
      const angle = Math.atan2(seg.by - seg.ay, seg.bx - seg.ax) + (forward ? 0 : Math.PI);
      return { x, y, angle, speed: 360 };
    }
    dist -= seg.len;
  }
  return { x: ROAD[0][0], y: ROAD[0][1], angle: 0, speed: 0 };
}

export function drawRivalCart(g, rival, pos, time) {
  shadow(g, pos.x, pos.y + 26, 62, 17, 0.24);
  g.save();
  g.translate(pos.x, pos.y);
  const flip = Math.cos(pos.angle) < 0 ? -1 : 1;
  g.scale(flip, 1);
  // Dust wake.
  g.fillStyle = "rgba(240,216,170,0.35)";
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.ellipse(-58 - i * 26, 22 + Math.sin(time * 6 + i) * 4, 16 + i * 6, 7 + i * 2, 0, 0, Math.PI * 2);
    g.fill();
  }
  // Hull and wheels.
  g.fillStyle = rival.hull;
  roundRect(g, -52, -6, 104, 30, 10); g.fill();
  g.fillStyle = "#5b3a1e";
  for (const wx of [-34, 34]) {
    g.beginPath(); g.arc(wx, 30, 17, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#e8cf9f"; g.lineWidth = 3;
    const spin = time * 7 + wx;
    g.beginPath();
    g.moveTo(wx + Math.cos(spin) * 13, 30 + Math.sin(spin) * 13);
    g.lineTo(wx - Math.cos(spin) * 13, 30 - Math.sin(spin) * 13);
    g.stroke();
  }
  // Mast, billowing coloured sail, harbour pennant.
  g.strokeStyle = "#5b3a1e"; g.lineWidth = 6; g.lineCap = "round";
  g.beginPath(); g.moveTo(-6, -4); g.lineTo(-6, -128); g.stroke();
  const billow = Math.sin(time * 2.4 + rival.offset * 9) * 9;
  g.fillStyle = rival.sail;
  g.beginPath();
  g.moveTo(-2, -126);
  g.quadraticCurveTo(58 + billow, -84, 44, -18);
  g.quadraticCurveTo(16, -34, -2, -30);
  g.closePath(); g.fill();
  g.fillStyle = "rgba(255,247,224,0.85)";
  g.beginPath();
  g.moveTo(-2, -126);
  g.quadraticCurveTo(30 + billow * 0.6, -88, 22, -40);
  g.quadraticCurveTo(8, -52, -2, -54);
  g.closePath(); g.fill();
  g.fillStyle = rival.sail;
  g.beginPath();
  g.moveTo(-6, -128); g.lineTo(30, -118 + Math.sin(time * 7) * 4); g.lineTo(-6, -108);
  g.closePath(); g.fill();
  g.restore();
  // The rival courier, small in the stern.
  g.save();
  g.translate(pos.x - 30 * flip, pos.y - 34);
  g.scale(0.8, 0.8);
  drawPerson(g, 0, 0, {
    coat: rival.hull, hat: "#f7ead2", angle: pos.angle, time: time + rival.offset * 20,
  });
  g.restore();
}

// One sky shrine: a crystal obelisk in a ring of standing stones, with a
// slowly turning halo. Unlit shrines are pale; lit ones burn in colour
// and throw a beam into the sky that can be seen across a biome.
export function drawSkyShrine(g, shrine, lit, time, night) {
  const { x, y, hue } = shrine;
  shadow(g, x, y + 34, 92, 24, 0.22);
  // Carved ring on the salt.
  g.save();
  g.strokeStyle = lit ? hue : "rgba(122,84,44,0.55)";
  g.globalAlpha = lit ? 0.85 : 0.6;
  g.lineWidth = 4;
  g.setLineDash([14, 10]);
  g.lineDashOffset = -time * 12;
  g.beginPath(); g.ellipse(x, y + 26, 104, 40, 0, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.restore();
  // Standing stones.
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    const sx = x + Math.cos(a) * 88, sy = y + 26 + Math.sin(a) * 34;
    const h = 34 + (i % 3) * 14;
    g.fillStyle = i % 2 ? "#8d7d68" : "#a08b6d";
    g.beginPath();
    g.moveTo(sx - 13, sy); g.lineTo(sx - 7, sy - h); g.lineTo(sx + 8, sy - h - 6);
    g.lineTo(sx + 14, sy); g.closePath(); g.fill();
    if (lit) {
      g.fillStyle = hue;
      g.beginPath(); g.arc(sx, sy - h + 8, 3.4, 0, Math.PI * 2); g.fill();
    }
  }
  // The crystal itself.
  const bob = Math.sin(time * 1.6 + shrine.id * 1.3) * 6;
  const cy = y - 92 + bob;
  if (lit) {
    g.save();
    g.globalCompositeOperation = "lighter";
    const beam = g.createLinearGradient(x, cy - 320, x, cy + 40);
    beam.addColorStop(0, "rgba(255,255,255,0)");
    beam.addColorStop(1, hexGlow(hue, 0.34 + 0.3 * night));
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(x - 13, cy + 30); g.lineTo(x - 44, cy - 320);
    g.lineTo(x + 44, cy - 320); g.lineTo(x + 13, cy + 30);
    g.closePath(); g.fill();
    const halo = g.createRadialGradient(x, cy, 0, x, cy, 120);
    halo.addColorStop(0, hexGlow(hue, 0.5));
    halo.addColorStop(1, hexGlow(hue, 0));
    g.fillStyle = halo;
    g.beginPath(); g.arc(x, cy, 120, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  g.fillStyle = lit ? hue : "#cfd8dc";
  g.beginPath();
  g.moveTo(x, cy - 78); g.lineTo(x + 30, cy - 8); g.lineTo(x + 16, cy + 66);
  g.lineTo(x - 16, cy + 66); g.lineTo(x - 30, cy - 8);
  g.closePath(); g.fill();
  g.fillStyle = "rgba(255,255,255,0.75)";
  g.beginPath();
  g.moveTo(x, cy - 78); g.lineTo(x + 14, cy - 10); g.lineTo(x, cy + 40); g.lineTo(x - 12, cy - 16);
  g.closePath(); g.fill();
  // Orbiting shards and the turning halo ring.
  g.save();
  g.translate(x, cy - 6);
  g.rotate(Math.sin(time * 0.7 + shrine.id) * 0.22);
  g.strokeStyle = lit ? hue : "rgba(160,170,180,0.7)";
  g.lineWidth = 5;
  g.beginPath(); g.ellipse(0, 0, 62, 17, 0, 0, Math.PI * 2); g.stroke();
  g.restore();
  for (let i = 0; i < 3; i++) {
    const a = time * 1.1 + shrine.id + (i / 3) * Math.PI * 2;
    const sx = x + Math.cos(a) * 58, sy = cy - 6 + Math.sin(a) * 18;
    g.fillStyle = lit ? hue : "#b0bec5";
    g.save(); g.translate(sx, sy); g.rotate(a);
    g.beginPath();
    g.moveTo(0, -13); g.lineTo(7, 0); g.lineTo(0, 13); g.lineTo(-7, 0);
    g.closePath(); g.fill();
    g.restore();
  }
  // Name plate once lit, so the constellation reads on the ground too.
  if (lit) {
    g.font = "italic 700 16px Georgia, serif";
    g.textAlign = "center";
    const w = g.measureText(shrine.name).width + 24;
    g.fillStyle = "rgba(20,40,48,0.68)";
    roundRect(g, x - w / 2, y + 52, w, 28, 14); g.fill();
    g.fillStyle = "#f7ead2";
    g.fillText(shrine.name, x, y + 71);
  }
}

// The tide-balloon: Mira's striped envelope over a wicker basket, hung
// with harbour lanterns. It drifts with the wind and answers the keys
// like a slow, joyful airship. B boards and lands it.
export function drawBalloonShadow(g, balloon, time) {
  const lift = balloon.alt || 0;
  const sx = balloon.x + 90 * lift, sy = balloon.y + 150 * lift;
  g.fillStyle = `rgba(60,50,40,${0.26 - lift * 0.1})`;
  g.beginPath();
  g.ellipse(sx, sy + 30, 92 - lift * 18, 30 - lift * 6, 0, 0, Math.PI * 2);
  g.fill();
  void time;
}

export function drawTideBalloon(g, balloon, time, aboard) {
  const lift = balloon.alt || 0;
  const bob = Math.sin(time * 1.15) * 7;
  const x = balloon.x, y = balloon.y - lift * 120 + bob;
  const sway = Math.sin(time * 0.9) * 0.035 + (balloon.vx || 0) * 0.00012;
  g.save();
  g.translate(x, y);
  g.rotate(sway);
  // Envelope: harbour stripes over a sunrise gradient.
  const stripes = ["#c8553d", "#f2cc8f", "#2a9d8f", "#f7ead2", "#e76f51", "#577590", "#e9c46a", "#c8553d"];
  g.save();
  g.beginPath();
  g.moveTo(0, -238);
  g.bezierCurveTo(112, -238, 142, -150, 104, -72);
  g.bezierCurveTo(82, -28, 40, -8, 0, -8);
  g.bezierCurveTo(-40, -8, -82, -28, -104, -72);
  g.bezierCurveTo(-142, -150, -112, -238, 0, -238);
  g.clip();
  const grad = g.createLinearGradient(-130, -240, 130, 0);
  grad.addColorStop(0, "#f4a261");
  grad.addColorStop(0.5, "#f7ead2");
  grad.addColorStop(1, "#bc6c25");
  g.fillStyle = grad;
  g.fillRect(-150, -250, 300, 260);
  stripes.forEach((hue, i) => {
    g.fillStyle = hue;
    g.globalAlpha = 0.88;
    const sx = -140 + i * 36;
    g.beginPath();
    g.moveTo(sx, -250);
    g.quadraticCurveTo(sx + 26, -130, sx + 12, 10);
    g.lineTo(sx + 34, 10);
    g.quadraticCurveTo(sx + 44, -130, sx + 36, -250);
    g.closePath(); g.fill();
  });
  g.globalAlpha = 1;
  // Painted sun-and-waves crest, the courier's mark.
  g.fillStyle = "#ffd166";
  g.beginPath(); g.arc(0, -158, 30, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#17616e"; g.lineWidth = 6; g.lineCap = "round";
  for (const wy of [-112, -94]) {
    g.beginPath();
    g.moveTo(-44, wy);
    g.quadraticCurveTo(-22, wy - 14, 0, wy);
    g.quadraticCurveTo(22, wy + 14, 44, wy);
    g.stroke();
  }
  // Light on the envelope's shoulder.
  g.fillStyle = "rgba(255,255,255,0.28)";
  g.beginPath(); g.ellipse(-52, -176, 34, 62, 0.5, 0, Math.PI * 2); g.fill();
  g.restore();
  g.strokeStyle = "rgba(91,58,30,0.55)"; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(0, -238);
  g.bezierCurveTo(112, -238, 142, -150, 104, -72);
  g.bezierCurveTo(82, -28, 40, -8, 0, -8);
  g.bezierCurveTo(-40, -8, -82, -28, -104, -72);
  g.bezierCurveTo(-142, -150, -112, -238, 0, -238);
  g.stroke();
  // Crown pennant.
  g.strokeStyle = "#5b3a1e"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(0, -238); g.lineTo(0, -268); g.stroke();
  g.fillStyle = "#e63946";
  g.beginPath();
  g.moveTo(0, -268); g.lineTo(44, -258 + Math.sin(time * 6) * 4); g.lineTo(0, -248);
  g.closePath(); g.fill();
  // Ropes to the basket, with hanging lanterns.
  g.strokeStyle = "rgba(91,58,30,0.9)"; g.lineWidth = 3.4;
  for (const [rx, bx] of [[-78, -40], [-30, -16], [30, 16], [78, 40]]) {
    g.beginPath(); g.moveTo(rx, -44); g.lineTo(bx, 34); g.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const lx = -64 + i * 32;
    const ly = 6 + Math.abs(i - 2) * -7 + Math.sin(time * 2.2 + i * 1.4) * 3;
    g.save();
    g.globalCompositeOperation = "lighter";
    const glow = g.createRadialGradient(lx, ly, 0, lx, ly, 26);
    glow.addColorStop(0, "rgba(255,196,100,0.55)");
    glow.addColorStop(1, "rgba(255,196,100,0)");
    g.fillStyle = glow;
    g.beginPath(); g.arc(lx, ly, 26, 0, Math.PI * 2); g.fill();
    g.restore();
    g.fillStyle = ["#ffd166", "#ef476f", "#8fd0a8", "#7fd8c9", "#f4a261"][i];
    g.beginPath(); g.ellipse(lx, ly, 9, 12, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff7e0";
    g.beginPath(); g.ellipse(lx, ly, 4, 6, 0, 0, Math.PI * 2); g.fill();
  }
  // Burner flame while climbing.
  if (aboard && lift > 0.05) {
    const flame = 16 + Math.sin(time * 17) * 6;
    g.fillStyle = "#ff9f1c";
    g.beginPath();
    g.moveTo(-11, 30); g.quadraticCurveTo(0, 30 - flame, 11, 30);
    g.closePath(); g.fill();
    g.fillStyle = "#ffe8a3";
    g.beginPath();
    g.moveTo(-5, 30); g.quadraticCurveTo(0, 34 - flame * 0.7, 5, 30);
    g.closePath(); g.fill();
  }
  // The courier stands in the basket, wicker hiding the legs.
  if (aboard) {
    g.save();
    g.translate(0, 62);
    g.scale(0.94, 0.94);
    drawPerson(g, 0, 0, {
      coat: "#17616e", hat: "#e9c46a", angle: balloon.angle || 0, time,
    });
    g.restore();
  }
  // Wicker basket with sandbags and a coiled rope.
  g.fillStyle = "#9a6b3f";
  roundRect(g, -46, 34, 92, 52, 12); g.fill();
  g.strokeStyle = "rgba(91,58,30,0.65)"; g.lineWidth = 3;
  for (const wy of [48, 62, 76]) {
    g.beginPath(); g.moveTo(-46, wy); g.lineTo(46, wy); g.stroke();
  }
  for (const wx of [-30, -10, 10, 30]) {
    g.beginPath(); g.moveTo(wx, 34); g.lineTo(wx, 86); g.stroke();
  }
  g.fillStyle = "#c9a86a";
  for (const bx of [-58, 58]) {
    g.beginPath(); g.ellipse(bx, 66, 13, 19, 0, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

// Pell, the lantern spirit: a small round light with a face, drifting at
// the courier's shoulder and trailing sparks. It brightens near shrines.
export function drawLanternSpirit(g, spirit, time, night) {
  const bob = Math.sin(time * 2.6) * 6;
  const x = spirit.x, y = spirit.y + bob;
  g.save();
  g.globalCompositeOperation = "lighter";
  const glow = g.createRadialGradient(x, y, 0, x, y, 74);
  glow.addColorStop(0, `rgba(255,214,120,${0.55 + night * 0.3})`);
  glow.addColorStop(1, "rgba(255,214,120,0)");
  g.fillStyle = glow;
  g.beginPath(); g.arc(x, y, 74, 0, Math.PI * 2); g.fill();
  g.restore();
  // Spark trail.
  for (let i = 0; i < 6; i++) {
    const a = time * 3 + i * 1.05;
    g.fillStyle = `rgba(255,224,140,${0.75 - i * 0.1})`;
    g.beginPath();
    g.arc(x + Math.cos(a) * (22 + i * 5), y + 16 + i * 7 + Math.sin(a) * 5, 3.4 - i * 0.3, 0, Math.PI * 2);
    g.fill();
  }
  // Paper-lantern body.
  const grad = g.createRadialGradient(x - 7, y - 9, 2, x, y, 30);
  grad.addColorStop(0, "#fff7e0");
  grad.addColorStop(0.55, "#ffd166");
  grad.addColorStop(1, "#f4845f");
  g.fillStyle = grad;
  g.beginPath(); g.ellipse(x, y, 23, 27, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(188,108,37,0.7)"; g.lineWidth = 2;
  for (const rib of [-14, 0, 14]) {
    g.beginPath(); g.ellipse(x, y, Math.abs(rib) + 6, 27, 0, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = "#7a4a12";
  roundRect(g, x - 9, y - 32, 18, 8, 3); g.fill();
  // Face: two bright eyes and a small brave smile.
  g.fillStyle = "#17303a";
  const blink = Math.sin(time * 0.9) > 0.96 ? 0.6 : 3.2;
  g.beginPath(); g.ellipse(x - 8, y - 3, 3.2, blink, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(x + 8, y - 3, 3.2, blink, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#17303a"; g.lineWidth = 2.4; g.lineCap = "round";
  g.beginPath(); g.arc(x, y + 5, 7, 0.25, Math.PI - 0.25); g.stroke();
  g.fillStyle = "rgba(239,71,111,0.55)";
  g.beginPath(); g.arc(x - 14, y + 6, 4.4, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(x + 14, y + 6, 4.4, 0, Math.PI * 2); g.fill();
  // Tassel.
  g.strokeStyle = "#e63946"; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x, y + 27);
  g.quadraticCurveTo(x + Math.sin(time * 3.4) * 7, y + 42, x + Math.sin(time * 3.4 + 1) * 9, y + 54);
  g.stroke();
}

// Fireworks over the port: shells that rise, burst into coloured stars
// with gravity and trails, and fade. The festival of the returning tide.
export function createFirework(x, y, hue) {
  const stars = [];
  const count = 64 + Math.floor(Math.random() * 34);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.16;
    const v = 150 + Math.random() * 230;
    stars.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
      life: 0, maxLife: 1.1 + Math.random() * 0.9,
    });
  }
  return { x, y, hue, stars, age: 0 };
}

export function updateFireworks(fireworks, dt) {
  for (const fw of fireworks) {
    fw.age += dt;
    for (const s of fw.stars) {
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 128 * dt;
      s.vx *= Math.pow(0.35, dt);
    }
  }
  return fireworks.filter((fw) => fw.stars.some((s) => s.life < s.maxLife));
}

export function drawFireworks(g, fireworks) {
  g.save();
  g.globalCompositeOperation = "lighter";
  g.lineCap = "round";
  for (const fw of fireworks) {
    for (const s of fw.stars) {
      const alpha = Math.max(0, 1 - s.life / s.maxLife);
      g.strokeStyle = hexGlow(fw.hue, alpha * 0.9);
      g.lineWidth = 4.6;
      g.beginPath();
      g.moveTo(s.x - s.vx * 0.13, s.y - s.vy * 0.13);
      g.lineTo(s.x, s.y);
      g.stroke();
      g.fillStyle = `rgba(255,250,230,${alpha})`;
      g.beginPath(); g.arc(s.x, s.y, 3.6, 0, Math.PI * 2); g.fill();
    }
    const core = Math.max(0, 1 - fw.age * 2.4);
    if (core > 0) {
      const glow = g.createRadialGradient(fw.x, fw.y, 0, fw.x, fw.y, 90);
      glow.addColorStop(0, hexGlow(fw.hue, core * 0.7));
      glow.addColorStop(1, hexGlow(fw.hue, 0));
      g.fillStyle = glow;
      g.beginPath(); g.arc(fw.x, fw.y, 90, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}

// Sky lanterns rising from Ember Port on festival nights, deterministic
// so a screenshot and a visit agree about where they drift.
export function drawSkyLanterns(g, time, night, camX, camY, viewW, viewH) {
  if (night < 0.25) return;
  g.save();
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 34; i++) {
    const cycle = ((time * (9 + (i % 5) * 2.2) + i * 173) % 560);
    const x = 3980 + ((i * 211) % 980) + Math.sin(time * 0.4 + i * 2.1) * 42;
    const y = 3560 - cycle;
    if (Math.abs(x - camX) > viewW / 2 + 120 || Math.abs(y - camY) > viewH / 2 + 160) continue;
    const fade = Math.min(1, cycle / 70) * Math.max(0, 1 - cycle / 560);
    const r = 10 + (i % 4) * 3;
    const glow = g.createRadialGradient(x, y, 0, x, y, r * 3.2);
    glow.addColorStop(0, `rgba(255,196,100,${0.5 * night * fade})`);
    glow.addColorStop(1, "rgba(255,196,100,0)");
    g.fillStyle = glow;
    g.beginPath(); g.arc(x, y, r * 3.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = `rgba(255,214,140,${0.92 * night * fade})`;
    g.beginPath(); g.ellipse(x, y, r * 0.72, r, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = `rgba(255,247,224,${0.95 * night * fade})`;
    g.beginPath(); g.ellipse(x, y + r * 0.25, r * 0.34, r * 0.44, 0, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

// A meteor shower in screen space, strongest once the shrines wake.
export function drawMeteorShower(g, view, time, night, strength) {
  if (night < 0.3 || strength <= 0) return;
  g.save();
  g.globalCompositeOperation = "lighter";
  g.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const period = 4.6 + i * 1.37;
    const phase = ((time + i * 2.39) % period) / period;
    if (phase > 0.22) continue;
    const t = phase / 0.22;
    const sx = ((i * 331) % 1000) / 1000 * view.w + t * 340;
    const sy = 40 + ((i * 197) % 260) + t * 190;
    const alpha = Math.sin(t * Math.PI) * night * strength;
    const grad = g.createLinearGradient(sx - 130, sy - 74, sx, sy);
    grad.addColorStop(0, "rgba(160,220,255,0)");
    grad.addColorStop(1, `rgba(230,248,255,${0.9 * alpha})`);
    g.strokeStyle = grad;
    g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(sx - 130, sy - 74); g.lineTo(sx, sy); g.stroke();
    g.fillStyle = `rgba(255,255,255,${alpha})`;
    g.beginPath(); g.arc(sx, sy, 3.4, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function hexGlow(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, alpha))})`;
}
