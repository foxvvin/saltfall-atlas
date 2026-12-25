// expansion.js — the Tide Returns update: Ember Port town life (houses,
// stalls, boats, bunting, townsfolk), Brine the giant rideable salt crab,
// the Dust Leviathan that swims the sandstorm sky, lost atlas relics,
// sail-cart race gates and the living tide channels.

import { shadow, drawPerson, roundRect } from "./actors.js";
import { TIDE_CHANNELS } from "./world.js";

export function drawHouse(g, house, time, night) {
  const s = house.scale;
  g.save(); g.translate(house.x, house.y); g.scale(s, s);
  shadow(g, 10, 6, 74, 18, 0.28);
  // Whitewashed walls with a timber frame.
  g.fillStyle = "#f4ead2"; g.fillRect(-56, -86, 112, 86);
  g.fillStyle = "rgba(190,150,100,0.35)"; g.fillRect(18, -86, 38, 86);
  g.strokeStyle = "#7f5539"; g.lineWidth = 5;
  g.strokeRect(-56, -86, 112, 86);
  g.beginPath(); g.moveTo(-56, -44); g.lineTo(56, -44); g.stroke();
  // Pitched roof in the house colour, with a chimney and smoke curls.
  g.fillStyle = house.roof;
  g.beginPath(); g.moveTo(-70, -84); g.lineTo(0, -138); g.lineTo(70, -84); g.closePath(); g.fill();
  g.fillStyle = "rgba(0,0,0,0.2)";
  g.beginPath(); g.moveTo(0, -138); g.lineTo(70, -84); g.lineTo(18, -84); g.closePath(); g.fill();
  g.fillStyle = "#8a6d4f"; g.fillRect(30, -128, 16, 30);
  for (let i = 0; i < 3; i++) {
    const puff = (time * 0.35 + i / 3 + house.id * 0.21) % 1;
    g.fillStyle = `rgba(247,240,224,${0.5 * (1 - puff)})`;
    g.beginPath();
    g.arc(38 + puff * 26, -134 - puff * 44, 7 + puff * 13, 0, Math.PI * 2);
    g.fill();
  }
  // Door and windows; windows glow amber after dark.
  g.fillStyle = "#4a3428";
  g.beginPath();
  g.moveTo(-13, 0); g.lineTo(-13, -40);
  g.quadraticCurveTo(0, -52, 13, -40); g.lineTo(13, 0);
  g.closePath(); g.fill();
  g.fillStyle = "#ffd166"; g.beginPath(); g.arc(7, -22, 3, 0, Math.PI * 2); g.fill();
  for (const wx of [-38, 30]) {
    g.fillStyle = night > 0.25 ? "#ffd98a" : "#9db4bd";
    g.fillRect(wx - 11, -72, 22, 26);
    g.strokeStyle = "#7f5539"; g.lineWidth = 3.4; g.strokeRect(wx - 11, -72, 22, 26);
    g.beginPath();
    g.moveTo(wx, -72); g.lineTo(wx, -46);
    g.moveTo(wx - 11, -59); g.lineTo(wx + 11, -59);
    g.stroke();
    if (night > 0.25) {
      g.save(); g.globalCompositeOperation = "lighter";
      const glow = g.createRadialGradient(wx, -59, 0, wx, -59, 46);
      glow.addColorStop(0, `rgba(255,205,110,${0.4 * night})`);
      glow.addColorStop(1, "rgba(255,205,110,0)");
      g.fillStyle = glow;
      g.beginPath(); g.arc(wx, -59, 46, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }
  // Flower boxes under the windows.
  for (const wx of [-38, 30]) {
    g.fillStyle = "#7f5539"; g.fillRect(wx - 14, -46, 28, 8);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = ["#ef6f9c", "#ffd166", "#ff8fa3", "#c77dbb"][(i + house.id) % 4];
      g.beginPath(); g.arc(wx - 10 + i * 7, -48, 4.4, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}

export function drawStall(g, stall, time) {
  g.save(); g.translate(stall.x, stall.y);
  shadow(g, 8, 5, 62, 15, 0.28);
  // Counter piled with harbour goods: shells, fruit, glass, cloth.
  g.fillStyle = "#8a5a44"; g.fillRect(-48, -34, 96, 34);
  g.fillStyle = "#a98467"; g.fillRect(-52, -42, 104, 10);
  const goods = ["#ffb3a7", "#ffd166", "#9fe8e0", "#ef6f9c", "#f4845f", "#8fd0a8"];
  for (let i = 0; i < 6; i++) {
    g.fillStyle = goods[(i + stall.id) % goods.length];
    g.beginPath(); g.arc(-38 + i * 15.5, -46 - (i % 2) * 6, 8.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,0.45)";
    g.beginPath(); g.arc(-41 + i * 15.5, -49 - (i % 2) * 6, 3, 0, Math.PI * 2); g.fill();
  }
  // Posts and a striped awning that ripples in the wind.
  g.strokeStyle = "#5e3a24"; g.lineWidth = 6; g.lineCap = "round";
  g.beginPath(); g.moveTo(-50, 0); g.lineTo(-50, -96); g.stroke();
  g.beginPath(); g.moveTo(50, 0); g.lineTo(50, -96); g.stroke();
  const ripple = Math.sin(time * 3 + stall.id * 2) * 4;
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i % 2 === 0 ? stall.awning : "#fff7e0";
    const x0 = -62 + i * 20.7;
    g.beginPath();
    g.moveTo(x0, -96);
    g.lineTo(x0 + 20.7, -96);
    g.lineTo(x0 + 17, -68 + ripple + (i % 2) * 4);
    g.lineTo(x0 - 3, -68 - ripple + (i % 2) * 4);
    g.closePath(); g.fill();
  }
  g.restore();
}

export function drawBoat(g, boat, time) {
  g.save(); g.translate(boat.x, boat.y); g.scale(boat.flip, 1);
  g.rotate(Math.sin(time * 0.8 + boat.id) * 0.02);
  shadow(g, 10, 8, 96, 20, 0.3);
  // Beached hull, painted bright, waiting for the tide to float her.
  g.fillStyle = boat.hull;
  g.beginPath();
  g.moveTo(-96, -44); g.lineTo(78, -44);
  g.quadraticCurveTo(104, -58, 112, -84);
  g.lineTo(84, -70); g.quadraticCurveTo(60, -6, 0, 2);
  g.quadraticCurveTo(-70, -4, -96, -44);
  g.closePath(); g.fill();
  g.fillStyle = "#f4ead2"; g.fillRect(-96, -50, 190, 9);
  g.strokeStyle = "rgba(40,26,16,0.5)"; g.lineWidth = 4;
  for (let i = 1; i <= 2; i++) {
    g.beginPath();
    g.moveTo(-88, -44 + i * 15);
    g.quadraticCurveTo(0, -30 + i * 15, 76, -44 + i * 13);
    g.stroke();
  }
  // Mast with a furled sail and a harbour pennant.
  g.strokeStyle = "#5e3a24"; g.lineWidth = 7; g.lineCap = "round";
  g.beginPath(); g.moveTo(-6, -44); g.lineTo(-6, -188); g.stroke();
  g.fillStyle = "#fff7e0";
  g.beginPath();
  g.moveTo(-2, -182); g.quadraticCurveTo(38, -130, 30, -62); g.lineTo(-2, -58);
  g.closePath(); g.fill();
  g.strokeStyle = "rgba(160,110,60,0.6)"; g.lineWidth = 2.6; g.stroke();
  g.fillStyle = boat.hull;
  const wave = Math.sin(time * 5 + boat.id * 2) * 5;
  g.beginPath();
  g.moveTo(-6, -188);
  g.quadraticCurveTo(22, -196 + wave, 44, -184 + wave);
  g.quadraticCurveTo(20, -176, -6, -176);
  g.closePath(); g.fill();
  // Crates and a coiled rope on deck.
  g.fillStyle = "#b08968"; g.fillRect(-62, -66, 30, 24);
  g.strokeStyle = "#7f5539"; g.lineWidth = 3; g.strokeRect(-62, -66, 30, 24);
  g.strokeStyle = "#c9a86a"; g.lineWidth = 4;
  g.beginPath(); g.ellipse(48, -48, 16, 7, 0, 0, Math.PI * 2); g.stroke();
  g.restore();
}

export function drawBunting(g, lines, time) {
  const flagHues = ["#c8553d", "#e9c46a", "#2a9d8f", "#ef6f9c", "#577590"];
  for (const [[ax, ay], [bx, by]] of lines) {
    const sag = 54;
    g.strokeStyle = "rgba(90,60,40,0.75)"; g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(ax, ay - 120);
    g.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 - 120 + sag * 2, bx, by - 120);
    g.stroke();
    const flags = Math.max(6, Math.floor(Math.hypot(bx - ax, by - ay) / 46));
    for (let i = 1; i < flags; i++) {
      const t = i / flags;
      const x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * ((ax + bx) / 2) + t * t * bx;
      const y = (1 - t) * (1 - t) * (ay - 120) +
        2 * (1 - t) * t * ((ay + by) / 2 - 120 + sag * 2) + t * t * (by - 120);
      const flutter = Math.sin(time * 4 + i * 1.7 + ax) * 4;
      g.fillStyle = flagHues[i % flagHues.length];
      g.beginPath();
      g.moveTo(x - 11, y);
      g.lineTo(x + 11, y);
      g.lineTo(x + flutter, y + 26);
      g.closePath(); g.fill();
    }
  }
}

export function drawTownsfolk(g, folk, time) {
  const x = folk.x + Math.sin(time * 0.24 + folk.phase) * folk.range;
  const y = folk.y + Math.cos(time * 0.19 + folk.phase * 1.3) * folk.range * 0.45;
  const heading = Math.cos(time * 0.24 + folk.phase) > 0 ? 0.4 : Math.PI - 0.4;
  g.save();
  g.translate(x, y);
  g.scale(0.82, 0.82);
  drawPerson(g, 0, 0, {
    coat: folk.coat, hat: folk.hat, angle: heading,
    walk: time * 7 + folk.phase * 9, moving: true, time,
  });
  g.restore();
}

// Brine, the giant salt crab: a rideable mount with a saddle, banner and
// a shell-patterned carapace. She outruns the cart off-road.
export function drawGiantCrab(g, mount, time, riding) {
  const { x, y, angle } = mount;
  const speed = Math.abs(mount.speed || 0);
  const bob = Math.abs(Math.sin(time * (4 + speed * 0.02))) * (3 + speed * 0.012);
  shadow(g, x + 14, y + 16, 118, 30, 0.34);
  g.save();
  g.translate(x, y - bob);
  g.scale(Math.cos(angle) < 0 ? -1 : 1, 1);
  // Eight walking legs, stepping in a travelling wave.
  g.strokeStyle = "#b23a2a"; g.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const step = Math.sin(time * 8 + i * 1.9) * (8 + speed * 0.05);
    const hipX = -52 + i * 34;
    g.lineWidth = 13 - i;
    g.beginPath();
    g.moveTo(hipX, -18 + i * 8);
    g.quadraticCurveTo(hipX - 34, 22 + i * 7, hipX - 58, 44 + i * 9 + step);
    g.stroke();
    g.beginPath();
    g.moveTo(hipX + 16, -14 + i * 8);
    g.quadraticCurveTo(hipX + 44, 26 + i * 7, hipX + 62, 48 + i * 9 - step);
    g.stroke();
  }
  // Carapace: a great domed shell with painted tide rings.
  const shellGrad = g.createLinearGradient(0, -110, 0, 10);
  shellGrad.addColorStop(0, "#f4845f");
  shellGrad.addColorStop(0.55, "#e76f51");
  shellGrad.addColorStop(1, "#c1442e");
  g.fillStyle = shellGrad;
  g.beginPath(); g.ellipse(0, -34, 104, 68, 0, Math.PI, 0); g.fill();
  g.beginPath(); g.ellipse(0, -34, 104, 30, 0, 0, Math.PI); g.fill();
  g.strokeStyle = "rgba(255,220,180,0.75)"; g.lineWidth = 5;
  for (const r of [78, 54, 30]) {
    g.beginPath(); g.ellipse(0, -40, r, r * 0.62, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  }
  g.fillStyle = "rgba(255,255,255,0.4)";
  g.beginPath(); g.ellipse(-38, -78, 34, 16, -0.5, 0, Math.PI * 2); g.fill();
  // Barnacle lanterns along the shell rim, lit for night crossings.
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    const lx = Math.cos(a) * 96, ly = -34 + Math.sin(a) * 58;
    g.fillStyle = "#ffd166";
    g.beginPath(); g.arc(lx, ly, 6.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#8a4a1f"; g.lineWidth = 2.4; g.stroke();
  }
  // Great claws, raised like harbour cranes.
  for (const side of [-1, 1]) {
    const lift = Math.sin(time * 2.2 + side) * 7;
    g.strokeStyle = "#c1442e"; g.lineWidth = 17;
    g.beginPath();
    g.moveTo(side * 82, -40);
    g.quadraticCurveTo(side * 128, -64 + lift, side * 138, -104 + lift);
    g.stroke();
    g.fillStyle = "#e76f51";
    g.beginPath(); g.ellipse(side * 140, -116 + lift, 26, 34, side * 0.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#f4ead2";
    g.beginPath();
    g.moveTo(side * 140, -146 + lift);
    g.lineTo(side * 162, -118 + lift);
    g.lineTo(side * 138, -104 + lift);
    g.closePath(); g.fill();
  }
  // Eyes on stalks, and a friendly face under the shell brow.
  for (const side of [-1, 1]) {
    g.strokeStyle = "#8a2d1d"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(side * 22, -88); g.lineTo(side * 30, -122); g.stroke();
    g.fillStyle = "#fff7e0";
    g.beginPath(); g.arc(side * 31, -128, 12, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#2b2118";
    g.beginPath(); g.arc(side * 34, -128, 5.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#ffffff";
    g.beginPath(); g.arc(side * 36, -131, 2, 0, Math.PI * 2); g.fill();
  }
  // Saddle, rolled chart and the courier's banner.
  g.fillStyle = "#5e3a24";
  roundRect(g, -42, -116, 84, 24, 11); g.fill();
  g.fillStyle = "#c8553d";
  roundRect(g, -48, -106, 96, 16, 8); g.fill();
  g.strokeStyle = "#f4ead2"; g.lineWidth = 9; g.lineCap = "round";
  g.beginPath(); g.moveTo(-58, -96); g.lineTo(-30, -108); g.stroke();
  g.strokeStyle = "#5e3a24"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-52, -104); g.lineTo(-52, -196); g.stroke();
  const flutter = Math.sin(time * 6) * 7;
  g.fillStyle = "#17616e";
  g.beginPath();
  g.moveTo(-52, -196);
  g.quadraticCurveTo(-16, -204 + flutter, 22, -188 + flutter);
  g.quadraticCurveTo(-14, -176, -52, -172);
  g.closePath(); g.fill();
  g.fillStyle = "#ffd166";
  g.beginPath(); g.arc(-24, -188 + flutter * 0.5, 8, 0, Math.PI * 2); g.fill();
  g.restore();
  if (!riding) {
    g.font = "700 16px Georgia, serif";
    g.textAlign = "center";
    const label = "Brine";
    const w = g.measureText(label).width + 22;
    g.fillStyle = "rgba(23,42,48,0.78)";
    roundRect(g, x - w / 2, y - 238 - bob, w, 26, 13); g.fill();
    g.fillStyle = "#f7ead2";
    g.fillText(label, x, y - 220 - bob);
  }
}

// The Dust Leviathan: a sky-whale of salt and storm that circles the
// flats. Riding its slipstream fills the sail; its shadow cools the road.
export function drawLeviathan(g, lev, time) {
  const { x, y, angle } = lev;
  const swim = Math.sin(time * 1.15) * 16;
  // Its shadow first, huge and soft on the salt below.
  g.fillStyle = "rgba(70,60,80,0.2)";
  g.beginPath(); g.ellipse(x + 90, y + 330, 330, 74, angle * 0.2, 0, Math.PI * 2); g.fill();
  g.save();
  g.translate(x, y + swim);
  g.scale(Math.cos(angle) < 0 ? -1 : 1, 1);
  g.rotate(Math.sin(angle) * 0.16);
  // Dust streaming off the body.
  for (let i = 0; i < 16; i++) {
    const t = i / 16;
    const dx = -260 - t * 340 + Math.sin(time * 2 + i * 2.4) * 26;
    const dy = Math.sin(time * 1.6 + i * 1.8) * 44 + t * 60;
    g.fillStyle = `rgba(226,192,140,${0.34 * (1 - t)})`;
    g.beginPath(); g.arc(dx, dy, 26 + t * 62, 0, Math.PI * 2); g.fill();
  }
  // Tail flukes beating slow as a harbour bell.
  const beat = Math.sin(time * 1.15 + 0.7) * 0.34;
  g.save(); g.translate(-252, 0); g.rotate(beat);
  g.fillStyle = "#6d7f96";
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(-96, -78, -158, -66);
  g.quadraticCurveTo(-104, -8, -150, 58);
  g.quadraticCurveTo(-78, 62, 0, 22);
  g.closePath(); g.fill();
  g.restore();
  // Body: a slate-blue whale with a pale belly and salt-crusted back.
  const bodyGrad = g.createLinearGradient(0, -120, 0, 110);
  bodyGrad.addColorStop(0, "#8fa6bd");
  bodyGrad.addColorStop(0.5, "#647d99");
  bodyGrad.addColorStop(1, "#d9e2e8");
  g.fillStyle = bodyGrad;
  g.beginPath();
  g.moveTo(-262, 6);
  g.quadraticCurveTo(-170, -104, 30, -112);
  g.quadraticCurveTo(236, -104, 292, -18);
  g.quadraticCurveTo(300, 42, 196, 82);
  g.quadraticCurveTo(20, 122, -150, 76);
  g.quadraticCurveTo(-238, 48, -262, 6);
  g.closePath(); g.fill();
  // Belly pleats.
  g.strokeStyle = "rgba(90,110,135,0.5)"; g.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.moveTo(-120 + i * 52, 84 - Math.abs(i - 2.5) * 9);
    g.quadraticCurveTo(-96 + i * 52, 40, -70 + i * 52, 6);
    g.stroke();
  }
  // Salt crystals growing along the spine, catching the light.
  for (let i = 0; i < 9; i++) {
    const cx = -190 + i * 52;
    const cy = -96 + Math.abs(i - 4) * 7;
    g.fillStyle = i % 2 ? "#ffffff" : "#b8f1e4";
    g.beginPath();
    g.moveTo(cx - 15, cy + 12); g.lineTo(cx, cy - 30 - (i % 3) * 9); g.lineTo(cx + 15, cy + 12);
    g.closePath(); g.fill();
  }
  // Pectoral fin, slow and enormous.
  g.save(); g.translate(92, 58); g.rotate(0.5 + Math.sin(time * 1.15) * 0.22);
  g.fillStyle = "#5b7189";
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(96, 26, 158, 96);
  g.quadraticCurveTo(70, 92, -6, 44);
  g.closePath(); g.fill();
  g.restore();
  // The eye: old, kind, and watching the courier.
  g.fillStyle = "#fff7e0";
  g.beginPath(); g.arc(216, -22, 17, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#22303e";
  g.beginPath(); g.arc(222, -22, 8.6, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffffff";
  g.beginPath(); g.arc(225, -26, 3.2, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(34,48,62,0.75)"; g.lineWidth = 5; g.lineCap = "round";
  g.beginPath(); g.arc(252, 26, 44, 0.25, 1.5); g.stroke();
  // Blowhole mist: a fountain of salt sparkles.
  for (let i = 0; i < 10; i++) {
    const t = ((time * 0.7 + i / 10) % 1);
    g.fillStyle = `rgba(255,250,235,${0.75 * (1 - t)})`;
    g.beginPath();
    g.arc(178 + Math.sin(i * 2.7) * 30 * t, -104 - t * 92, 4 + t * 9, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

export function drawRelic(g, relic, time, night) {
  const bob = Math.sin(time * 2 + relic.id * 1.9) * 5;
  g.save(); g.translate(relic.x, relic.y + bob);
  g.globalCompositeOperation = "lighter";
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, 58 + night * 36);
  glow.addColorStop(0, `rgba(159,232,224,${0.45 + night * 0.3})`);
  glow.addColorStop(1, "rgba(159,232,224,0)");
  g.fillStyle = glow;
  g.beginPath(); g.arc(0, 0, 58 + night * 36, 0, Math.PI * 2); g.fill();
  g.globalCompositeOperation = "source-over";
  // A floating atlas page, turning slowly, map-side out.
  g.rotate(Math.sin(time * 1.4 + relic.id) * 0.24);
  g.fillStyle = "#f6e7c3";
  roundRect(g, -17, -24, 34, 48, 4); g.fill();
  g.strokeStyle = "#8a6d3b"; g.lineWidth = 2.6;
  roundRect(g, -17, -24, 34, 48, 4); g.stroke();
  g.strokeStyle = "#2a9d8f"; g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(-11, 12);
  g.quadraticCurveTo(-4, -6, 4, 2);
  g.quadraticCurveTo(9, 7, 11, -12);
  g.stroke();
  g.fillStyle = "#c0392b";
  g.beginPath(); g.arc(11, -14, 3.6, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(122,84,44,0.7)"; g.lineWidth = 1.8;
  for (const ly of [-16, -9, 17]) {
    g.beginPath(); g.moveTo(-11, ly); g.lineTo(8, ly); g.stroke();
  }
  g.restore();
}

export function drawRaceGate(g, x, y, time, active, done, label) {
  const pulse = 1 + Math.sin(time * 4) * 0.06;
  g.save(); g.translate(x, y);
  shadow(g, 6, 8, 62, 16, 0.24);
  // Two striped pylons and a banner arch between them.
  for (const side of [-1, 1]) {
    g.fillStyle = "#31424e";
    g.fillRect(side * 66 - 6, -118, 12, 118);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? "#ffd166" : "#c8553d";
      g.fillRect(side * 66 - 6, -118 + i * 30, 12, 15);
    }
    g.fillStyle = "#ffd166";
    g.beginPath(); g.arc(side * 66, -126, 10, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = done ? "rgba(143,208,168,0.92)" : active ? "#ffd166" : "rgba(247,234,210,0.85)";
  roundRect(g, -66, -142, 132, 30, 9); g.fill();
  g.fillStyle = "#4a3428";
  g.font = "700 17px Georgia, serif";
  g.textAlign = "center";
  g.fillText(label, 0, -121);
  // The glowing ring to drive through.
  g.strokeStyle = done ? "rgba(143,208,168,0.85)" : active ? "rgba(255,209,102,0.95)" : "rgba(255,247,224,0.55)";
  g.lineWidth = active ? 7 : 4.4;
  g.setLineDash([16, 12]);
  g.lineDashOffset = -time * 60;
  g.beginPath(); g.ellipse(0, 0, 66 * pulse, 27 * pulse, 0, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  if (active) {
    g.save(); g.globalCompositeOperation = "lighter";
    const glow = g.createRadialGradient(0, -40, 0, 0, -40, 130);
    glow.addColorStop(0, "rgba(255,209,102,0.4)");
    glow.addColorStop(1, "rgba(255,209,102,0)");
    g.fillStyle = glow;
    g.beginPath(); g.arc(0, -40, 130, 0, Math.PI * 2); g.fill();
    g.restore();
    const my = -178 + Math.sin(time * 3.4) * 8;
    g.fillStyle = "#ffd166";
    g.beginPath();
    g.moveTo(0, my + 20); g.lineTo(15, my); g.lineTo(0, my - 20); g.lineTo(-15, my);
    g.closePath(); g.fill();
  }
  g.restore();
}

// Living tide channels: ribbons of returning water along the old river
// beds. They widen and brighten with every lamp lit, and sparkle at dusk.
export function drawTideChannels(g, time, tideLevel, night) {
  const width = 18 + tideLevel * 48;
  for (const channel of TIDE_CHANNELS) {
    const trace = () => {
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
    };
    g.lineCap = "round"; g.lineJoin = "round";
    trace();
    g.strokeStyle = `rgba(47,130,150,${0.34 + tideLevel * 0.4})`;
    g.lineWidth = width;
    g.stroke();
    trace();
    g.strokeStyle = `rgba(127,216,201,${0.3 + tideLevel * 0.42})`;
    g.lineWidth = width * 0.55;
    g.stroke();
    // Foam dashes flowing toward the lamps.
    trace();
    g.strokeStyle = `rgba(255,255,255,${0.35 + night * 0.3})`;
    g.lineWidth = 4.4;
    g.setLineDash([30, 46]);
    g.lineDashOffset = -time * 90;
    g.stroke();
    g.setLineDash([]);
  }
}
