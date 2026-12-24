// actors.js — every drawn thing that stands on the dried sea: props, landmarks,
// the seven lighthouses, travellers, salt crabs, the courier and the sail-cart.
// All vector shapes, y-sorted by the loop so tall things occlude what is behind.

import { hexA } from "./terrain.js";

export function shadow(g, x, y, rx, ry, alpha = 0.22) {
  g.fillStyle = `rgba(74,52,32,${alpha})`;
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
}

const CORAL_HUES = ["#ff8fa3", "#ff6b8a", "#ffb3a7", "#f4845f", "#c77dbb"];
const GLASS_HUES = ["#9fe8e0", "#7fd8c9", "#b8f1e4", "#8ecae6"];

export function drawProp(g, p, time) {
  const s = p.scale;
  g.save();
  g.translate(p.x, p.y);
  g.scale(p.flip * s, s);
  const sway = Math.sin(time * 1.4 + p.sway) * 2;
  switch (p.kind) {
    case "coralTree": {
      shadow(g, 6, 4, 46, 13);
      g.strokeStyle = "#8a5a44"; g.lineCap = "round";
      branch(g, 0, 0, -Math.PI / 2, 74, 13, 3, p.tint);
      const hue = CORAL_HUES[Math.floor(p.tint * CORAL_HUES.length)];
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * 0.42;
        const bx = Math.cos(a) * (58 + (i % 3) * 16) + sway;
        const by = Math.sin(a) * (66 + (i % 3) * 14) - 8;
        coralBlob(g, bx, by, 17 + (i % 3) * 5, hue);
      }
      coralBlob(g, sway, -96, 24, hue);
      break;
    }
    case "coralFan": {
      shadow(g, 4, 3, 34, 10);
      const hue = CORAL_HUES[Math.floor(p.tint * CORAL_HUES.length)];
      g.strokeStyle = hue; g.lineWidth = 4; g.lineCap = "round";
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.24;
        g.beginPath(); g.moveTo(0, 0);
        g.quadraticCurveTo(Math.cos(a) * 30 + sway, Math.sin(a) * 34,
          Math.cos(a) * 52 + sway * 1.6, Math.sin(a) * 58);
        g.stroke();
      }
      break;
    }
    case "kelp": {
      shadow(g, 3, 3, 22, 8, 0.16);
      g.strokeStyle = "#3d7a52"; g.lineWidth = 6; g.lineCap = "round";
      for (let i = -1; i <= 1; i++) {
        g.beginPath(); g.moveTo(i * 12, 0);
        g.quadraticCurveTo(i * 16 + sway * 2, -34, i * 10 + sway * 3, -62 - Math.abs(i) * -12);
        g.stroke();
      }
      break;
    }
    case "saltSpire": case "saltCrystal": {
      shadow(g, 8, 4, 34, 11);
      const h = p.kind === "saltSpire" ? 92 : 46;
      crystal(g, 0, 0, 26, h, "#ffffff", "#d9c9a3");
      crystal(g, -24, 2, 16, h * 0.55, "#fdf6e3", "#cbb489");
      crystal(g, 24, 3, 14, h * 0.42, "#f7ecd2", "#c9b384");
      break;
    }
    case "glassShard": case "glassFlower": {
      shadow(g, 6, 3, 30, 10);
      const hue = GLASS_HUES[Math.floor(p.tint * GLASS_HUES.length)];
      crystal(g, 0, 0, 20, 78, hue, "#4d9aa8");
      crystal(g, -20, 2, 13, 44, hue, "#4d9aa8");
      crystal(g, 20, 3, 11, 34, "#e8fff9", "#6fb7a5");
      if (p.kind === "glassFlower") coralBlob(g, sway, -84, 11, "#ffd166");
      break;
    }
    case "crackedRock": case "duneRock": case "shellRock": {
      shadow(g, 6, 4, 38, 12);
      g.fillStyle = p.kind === "shellRock" ? "#e8dcc8" : "#b08968";
      rockPath(g, 0, 0, 42, 30);
      g.fillStyle = "rgba(255,255,255,0.35)";
      rockPath(g, -8, -14, 26, 16);
      if (p.kind === "shellRock") {
        g.strokeStyle = "#c9a86a"; g.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          g.beginPath(); g.arc(-16 + i * 16, -8, 8, Math.PI, 0); g.stroke();
        }
      }
      break;
    }
    case "deadTree": {
      shadow(g, 10, 4, 40, 11);
      g.strokeStyle = "#6d4c41"; g.lineCap = "round";
      branch(g, 0, 0, -Math.PI / 2, 66, 11, 3, p.tint);
      break;
    }
    case "tuft": {
      g.strokeStyle = "#8a9a5b"; g.lineWidth = 3.4; g.lineCap = "round";
      for (let i = -3; i <= 3; i++) {
        g.beginPath(); g.moveTo(i * 5, 0);
        g.quadraticCurveTo(i * 7 + sway, -16, i * 9 + sway * 1.8, -26 - Math.abs(i) * -3);
        g.stroke();
      }
      break;
    }
    case "mast": {
      shadow(g, 12, 4, 44, 12);
      g.fillStyle = "#7f5539";
      g.fillRect(-5, -150, 10, 150);
      g.fillRect(-42, -118, 84, 7);
      g.fillStyle = "rgba(244,241,222,0.92)";
      g.beginPath();
      g.moveTo(-40, -110); g.lineTo(38, -110); g.lineTo(10 + sway, -52); g.lineTo(-28, -60);
      g.closePath(); g.fill();
      g.strokeStyle = "rgba(90,60,40,0.6)"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, -150); g.lineTo(-46, -6); g.moveTo(0, -150); g.lineTo(48, -4); g.stroke();
      break;
    }
    case "hullPiece": {
      shadow(g, 10, 6, 78, 18);
      hull(g, 0, 0, 150, 62, p.tint);
      break;
    }
    case "barrel": {
      shadow(g, 4, 3, 20, 8);
      g.fillStyle = "#9c6644";
      g.beginPath(); g.ellipse(0, -20, 17, 22, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#5e3a24"; g.lineWidth = 4;
      for (const yy of [-34, -20, -6]) {
        g.beginPath(); g.ellipse(0, yy, 17, 6, 0, 0, Math.PI); g.stroke();
      }
      break;
    }
    case "crate": {
      shadow(g, 5, 3, 26, 9);
      g.fillStyle = "#b08968"; g.fillRect(-22, -42, 44, 42);
      g.strokeStyle = "#7f5539"; g.lineWidth = 4; g.strokeRect(-22, -42, 44, 42);
      g.beginPath(); g.moveTo(-22, -42); g.lineTo(22, 0); g.moveTo(22, -42); g.lineTo(-22, 0); g.stroke();
      break;
    }
    case "anchor": {
      shadow(g, 4, 3, 26, 9);
      g.strokeStyle = "#4a4e57"; g.lineWidth = 8; g.lineCap = "round";
      g.beginPath(); g.moveTo(0, -58); g.lineTo(0, -4); g.stroke();
      g.beginPath(); g.arc(0, -66, 10, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(-30, -28); g.quadraticCurveTo(0, 6, 30, -28); g.stroke();
      break;
    }
    case "tent": {
      shadow(g, 8, 5, 62, 16);
      const hue = ["#c8553d", "#2a9d8f", "#e9c46a", "#577590"][Math.floor(p.tint * 4)];
      g.fillStyle = hue;
      g.beginPath(); g.moveTo(-58, 0); g.lineTo(0, -78); g.lineTo(58, 0); g.closePath(); g.fill();
      g.fillStyle = "rgba(0,0,0,0.22)";
      g.beginPath(); g.moveTo(0, -78); g.lineTo(58, 0); g.lineTo(16, 0); g.closePath(); g.fill();
      g.fillStyle = "#3d2b1f";
      g.beginPath(); g.moveTo(-15, 0); g.lineTo(0, -42); g.lineTo(15, 0); g.closePath(); g.fill();
      g.strokeStyle = "#fff3d6"; g.lineWidth = 4;
      g.beginPath(); g.moveTo(-58, 0); g.lineTo(0, -78); g.lineTo(58, 0); g.stroke();
      break;
    }
    case "lampPost": {
      shadow(g, 4, 3, 18, 7);
      g.fillStyle = "#3d405b"; g.fillRect(-3, -86, 6, 86);
      g.fillStyle = "#ffd166";
      g.beginPath(); g.arc(0, -94, 11, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#3d405b"; g.lineWidth = 3;
      g.beginPath(); g.arc(0, -94, 13, 0, Math.PI * 2); g.stroke();
      break;
    }
    case "palm": {
      shadow(g, 14, 4, 48, 13);
      g.strokeStyle = "#8a5a44"; g.lineWidth = 11; g.lineCap = "round";
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -60, 30, -104); g.stroke();
      g.strokeStyle = "#40916c"; g.lineWidth = 7;
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * 0.95 + i * 0.34;
        g.beginPath(); g.moveTo(30, -104);
        g.quadraticCurveTo(30 + Math.cos(a) * 44, -104 + Math.sin(a) * 30 - 12,
          30 + Math.cos(a) * 72 + sway, -104 + Math.sin(a) * 44 + 20);
        g.stroke();
      }
      break;
    }
    default: break;
  }
  g.restore();
}

function branch(g, x, y, angle, len, width, depth, tint) {
  if (depth === 0 || len < 8) return;
  const nx = x + Math.cos(angle) * len, ny = y + Math.sin(angle) * len;
  g.lineWidth = width;
  g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
  branch(g, nx, ny, angle - 0.42 - tint * 0.2, len * 0.68, width * 0.62, depth - 1, tint);
  branch(g, nx, ny, angle + 0.38 + tint * 0.18, len * 0.64, width * 0.58, depth - 1, tint);
}

function coralBlob(g, x, y, r, hue) {
  g.fillStyle = hue;
  for (const [ox, oy, orr] of [[0, 0, r], [-r * 0.7, r * 0.3, r * 0.66], [r * 0.7, r * 0.28, r * 0.6], [0, -r * 0.55, r * 0.62]]) {
    g.beginPath(); g.arc(x + ox, y + oy, orr, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "rgba(255,255,255,0.5)";
  g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.3, 0, Math.PI * 2); g.fill();
}

function crystal(g, x, y, w, h, light, dark) {
  g.fillStyle = dark;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w * 0.2, y - h); g.closePath(); g.fill();
  g.fillStyle = light;
  g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y); g.lineTo(x + w * 0.2, y - h); g.closePath(); g.fill();
  g.strokeStyle = "rgba(255,255,255,0.65)"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.2, y - h); g.stroke();
}

function rockPath(g, x, y, w, h) {
  g.beginPath();
  g.moveTo(x - w, y);
  g.lineTo(x - w * 0.55, y - h * 0.8);
  g.lineTo(x + w * 0.1, y - h);
  g.lineTo(x + w * 0.8, y - h * 0.55);
  g.lineTo(x + w, y);
  g.closePath(); g.fill();
}

function hull(g, x, y, w, h, tint) {
  g.save(); g.translate(x, y);
  g.fillStyle = tint < 0.5 ? "#7f5539" : "#5e503f";
  g.beginPath();
  g.moveTo(-w / 2, -h); g.lineTo(w / 2, -h * 0.82);
  g.quadraticCurveTo(w * 0.32, 0, 0, 4);
  g.quadraticCurveTo(-w * 0.36, 0, -w / 2, -h);
  g.closePath(); g.fill();
  g.strokeStyle = "rgba(40,26,16,0.55)"; g.lineWidth = 4;
  for (let i = 1; i <= 3; i++) {
    g.beginPath();
    g.moveTo(-w / 2 + 6, -h + i * h * 0.24);
    g.quadraticCurveTo(0, -h + i * h * 0.24 + 14, w / 2 - 8, -h * 0.82 + i * h * 0.2);
    g.stroke();
  }
  g.fillStyle = "#a98467";
  g.fillRect(-w / 2, -h - 8, w, 10);
  g.restore();
}

export function drawLandmark(g, lm, time) {
  g.save(); g.translate(lm.x, lm.y);
  const sway = Math.sin(time * 1.3 + lm.x) * 2;
  switch (lm.kind) {
    case "ribs": {
      shadow(g, 10, 6, 150, 26);
      g.strokeStyle = "#f1e6cf"; g.lineCap = "round";
      for (let i = 0; i < 6; i++) {
        const x = -130 + i * 52, h = 150 - Math.abs(i - 2.5) * 26;
        g.lineWidth = 13 - Math.abs(i - 2.5);
        g.beginPath(); g.moveTo(x, 0);
        g.quadraticCurveTo(x + 8, -h, x + 62, -h * 0.92);
        g.stroke();
      }
      break;
    }
    case "cathedral": {
      shadow(g, 10, 6, 130, 24);
      for (let i = 0; i < 5; i++) {
        const x = -110 + i * 55, h = 190 - Math.abs(i - 2) * 34;
        crystal(g, x, 0, 30, h, CORAL_HUES[i % CORAL_HUES.length], "#b5526e");
        coralBlob(g, x + 6, -h - 6, 20, CORAL_HUES[(i + 2) % CORAL_HUES.length]);
      }
      break;
    }
    case "pool": break; // painted into the terrain; sparkles come from the loop
    case "bell": {
      shadow(g, 8, 5, 70, 16);
      g.fillStyle = "#8a6d3b";
      g.beginPath();
      g.moveTo(-34, 0); g.quadraticCurveTo(-40, -84, 0, -104);
      g.quadraticCurveTo(40, -84, 34, 0); g.closePath(); g.fill();
      g.fillStyle = "#c9a227"; g.fillRect(-42, -12, 84, 14);
      g.fillStyle = "#5e4a1f";
      g.beginPath(); g.arc(0, -112, 12, 0, Math.PI * 2); g.fill();
      break;
    }
    case "hull": {
      shadow(g, 14, 8, 190, 34);
      hull(g, 0, 0, 340, 118, 0.2);
      g.fillStyle = "#7f5539"; g.fillRect(-8, -268, 13, 160);
      g.fillRect(-78, -232, 156, 9);
      g.fillStyle = "rgba(244,241,222,0.9)";
      g.beginPath(); g.moveTo(-74, -222); g.lineTo(74, -222); g.lineTo(26 + sway, -128); g.lineTo(-46, -140);
      g.closePath(); g.fill();
      break;
    }
    case "obelisk": {
      shadow(g, 12, 6, 60, 16);
      crystal(g, 0, 0, 44, 300, "#b8f1e4", "#4d9aa8");
      crystal(g, -52, 4, 24, 150, "#9fe8e0", "#3d7a8a");
      crystal(g, 54, 5, 20, 110, "#e8fff9", "#6fb7a5");
      break;
    }
    case "stones": {
      shadow(g, 8, 5, 120, 22);
      for (let i = 0; i < 5; i++) {
        const x = -100 + i * 50;
        g.fillStyle = ["#a98467", "#8a6d4f", "#b08968"][i % 3];
        rockPath(g, x, 0, 30, 96 + (i % 3) * 34);
      }
      break;
    }
    case "piano": {
      shadow(g, 8, 5, 80, 18);
      g.fillStyle = "#2b2d42";
      g.beginPath();
      g.moveTo(-78, -34); g.lineTo(40, -34);
      g.quadraticCurveTo(96, -30, 78, 0); g.lineTo(-78, 0); g.closePath(); g.fill();
      g.fillStyle = "#f8f4e8"; g.fillRect(-78, -34, 118, 12);
      g.fillStyle = "#2b2d42";
      for (let i = 0; i < 14; i++) g.fillRect(-74 + i * 8.4, -34, 4, 8);
      g.fillRect(-66, 0, 9, 26); g.fillRect(52, 0, 9, 26);
      break;
    }
    case "anchors": {
      for (let i = 0; i < 4; i++) {
        g.save(); g.translate(-90 + i * 60, (i % 2) * 22); g.rotate((i - 1.5) * 0.16);
        drawProp(g, { kind: "anchor", x: 0, y: 0, scale: 1.25, flip: 1, tint: 0, sway: 0 }, time);
        g.restore();
      }
      break;
    }
    case "clock": {
      shadow(g, 8, 5, 66, 16);
      g.fillStyle = "#8a6d3b"; g.fillRect(-10, -150, 20, 150);
      g.fillStyle = "#f4ead2";
      g.beginPath(); g.arc(0, -178, 52, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#5e4a1f"; g.lineWidth = 7;
      g.beginPath(); g.arc(0, -178, 52, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 6; g.lineCap = "round";
      const a = time * 0.12;
      g.beginPath(); g.moveTo(0, -178); g.lineTo(Math.cos(a) * 36, -178 + Math.sin(a) * 36); g.stroke();
      g.beginPath(); g.moveTo(0, -178); g.lineTo(Math.cos(a * 0.2 - 1) * 26, -178 + Math.sin(a * 0.2 - 1) * 26); g.stroke();
      break;
    }
    case "kelp": {
      for (let i = 0; i < 6; i++) {
        drawProp(g, { kind: "kelp", x: -80 + i * 32, y: (i % 2) * 18, scale: 1.7, flip: 1, tint: 0, sway: i }, time);
      }
      break;
    }
    case "market": {
      for (let i = 0; i < 4; i++) {
        drawProp(g, { kind: "tent", x: -150 + i * 100, y: (i % 2) * 46, scale: 1.05, flip: 1, tint: i / 4, sway: i }, time);
      }
      break;
    }
    case "harp": {
      shadow(g, 8, 5, 70, 16);
      g.strokeStyle = "#7f5539"; g.lineWidth = 12; g.lineCap = "round";
      g.beginPath(); g.moveTo(-44, 0); g.lineTo(-44, -190); g.stroke();
      g.beginPath(); g.moveTo(-44, -190); g.quadraticCurveTo(66, -170, 44, 0); g.stroke();
      g.strokeStyle = "rgba(255,240,200,0.85)"; g.lineWidth = 2.4;
      for (let i = 0; i < 8; i++) {
        const x = -34 + i * 11;
        g.beginPath(); g.moveTo(x, -186 + i * 3); g.lineTo(x + 6, -6); g.stroke();
      }
      break;
    }
    case "stone": {
      shadow(g, 8, 5, 64, 16);
      g.fillStyle = "#9a8c7a"; rockPath(g, 0, 0, 62, 118);
      g.strokeStyle = "rgba(255,246,220,0.9)"; g.lineWidth = 3.4;
      g.beginPath(); g.arc(0, -66, 30, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(-30, -66); g.lineTo(30, -66); g.moveTo(0, -96); g.lineTo(0, -36); g.stroke();
      break;
    }
    default: break;
  }
  g.restore();
}

export function drawLighthouse(g, lh, lit, time, night) {
  const { x, y } = lh;
  shadow(g, x + 16, y + 8, 86, 22, 0.26);
  // Stone apron and steps.
  g.fillStyle = "#c9b18c";
  g.beginPath(); g.ellipse(x, y + 4, 92, 30, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#e3d0a8";
  g.beginPath(); g.ellipse(x, y, 74, 24, 0, 0, Math.PI * 2); g.fill();

  const H = 252, baseW = 54, topW = 34;
  // Tapered tower with painted bands in the lamp's colour.
  for (let band = 0; band < 5; band++) {
    const t0 = band / 5, t1 = (band + 1) / 5;
    const w0 = baseW + (topW - baseW) * t0, w1 = baseW + (topW - baseW) * t1;
    const y0 = y - H * t0, y1 = y - H * t1;
    g.fillStyle = band % 2 === 0 ? "#f7f0dd" : lh.hue;
    g.beginPath();
    g.moveTo(x - w0, y0); g.lineTo(x + w0, y0); g.lineTo(x + w1, y1); g.lineTo(x - w1, y1);
    g.closePath(); g.fill();
    g.fillStyle = "rgba(90,60,40,0.16)";
    g.beginPath();
    g.moveTo(x + w0 * 0.35, y0); g.lineTo(x + w0, y0); g.lineTo(x + w1, y1); g.lineTo(x + w1 * 0.35, y1);
    g.closePath(); g.fill();
  }
  // Door and windows.
  g.fillStyle = "#4a3428";
  g.beginPath();
  g.moveTo(x - 13, y); g.lineTo(x - 13, y - 34);
  g.quadraticCurveTo(x, y - 48, x + 13, y - 34); g.lineTo(x + 13, y);
  g.closePath(); g.fill();
  for (const wy of [y - 96, y - 156, y - 208]) {
    g.fillStyle = lit ? "#ffd166" : "#33424e";
    g.fillRect(x - 7, wy, 14, 20);
    g.strokeStyle = "rgba(74,52,40,0.8)"; g.lineWidth = 2.4; g.strokeRect(x - 7, wy, 14, 20);
  }
  // Gallery, lamp room and cap.
  g.fillStyle = "#3d405b";
  g.fillRect(x - 46, y - H - 12, 92, 13);
  for (let i = 0; i < 9; i++) g.fillRect(x - 44 + i * 11, y - H - 30, 3.4, 20);
  g.fillRect(x - 46, y - H - 32, 92, 4);
  const lampY = y - H - 58;
  g.fillStyle = lit ? "#ffe9a8" : "#9db4bd";
  g.fillRect(x - 24, lampY, 48, 42);
  g.strokeStyle = "#3d405b"; g.lineWidth = 4; g.strokeRect(x - 24, lampY, 48, 42);
  g.beginPath(); g.moveTo(x, lampY); g.lineTo(x, lampY + 42); g.stroke();
  g.fillStyle = lh.hue;
  g.beginPath(); g.moveTo(x - 34, lampY - 2); g.lineTo(x, lampY - 40); g.lineTo(x + 34, lampY - 2);
  g.closePath(); g.fill();
  g.fillStyle = "#ffd166";
  g.beginPath(); g.arc(x, lampY - 44, 6, 0, Math.PI * 2); g.fill();

  if (lit) {
    // Rotating twin beams and a warm halo; stronger after dark.
    const beamA = time * 0.55 + x * 0.001;
    const reach = 540, spread = 0.13;
    g.save();
    g.globalCompositeOperation = "lighter";
    for (const dir of [beamA, beamA + Math.PI]) {
      const grad = g.createRadialGradient(x, lampY + 21, 0, x, lampY + 21, reach);
      grad.addColorStop(0, `rgba(255,224,150,${0.2 + night * 0.26})`);
      grad.addColorStop(1, "rgba(255,224,150,0)");
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(x, lampY + 21);
      g.lineTo(x + Math.cos(dir - spread) * reach, lampY + 21 + Math.sin(dir - spread) * reach * 0.55);
      g.lineTo(x + Math.cos(dir + spread) * reach, lampY + 21 + Math.sin(dir + spread) * reach * 0.55);
      g.closePath(); g.fill();
    }
    const halo = g.createRadialGradient(x, lampY + 21, 0, x, lampY + 21, 118);
    halo.addColorStop(0, `rgba(255,214,120,${0.32 + night * 0.28})`);
    halo.addColorStop(1, "rgba(255,214,120,0)");
    g.fillStyle = halo;
    g.beginPath(); g.arc(x, lampY + 21, 118, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  return lampY + 21;
}

export function drawPerson(g, x, y, opts) {
  const { coat, hat, angle = 0, walk = 0, moving = false, lantern = false, name = null, marker = false, time = 0 } = opts;
  shadow(g, x + 4, y + 3, 20, 7, 0.28);
  const bob = moving ? Math.abs(Math.sin(walk)) * 4 : Math.sin(time * 2 + x) * 1.2;
  const lean = moving ? Math.sin(walk) * 0.06 : 0;
  g.save();
  g.translate(x, y - bob);
  g.rotate(lean);
  // Legs in stride.
  g.strokeStyle = "#3d3428"; g.lineWidth = 7; g.lineCap = "round";
  const stride = moving ? Math.sin(walk) * 11 : 5;
  g.beginPath(); g.moveTo(0, -22); g.lineTo(-stride, 0); g.stroke();
  g.beginPath(); g.moveTo(0, -22); g.lineTo(stride, 0); g.stroke();
  // Coat: a bell of cloth with a belt and a fluttering scarf.
  g.fillStyle = coat;
  g.beginPath();
  g.moveTo(-15, -14); g.quadraticCurveTo(-17, -52, -8, -62);
  g.lineTo(8, -62); g.quadraticCurveTo(17, -52, 15, -14);
  g.quadraticCurveTo(0, -7, -15, -14);
  g.closePath(); g.fill();
  g.fillStyle = "rgba(255,255,255,0.22)";
  g.beginPath();
  g.moveTo(-15, -14); g.quadraticCurveTo(-17, -52, -8, -62); g.lineTo(-2, -62);
  g.quadraticCurveTo(-7, -40, -6, -12); g.closePath(); g.fill();
  g.fillStyle = "#5e3a24"; g.fillRect(-13, -34, 26, 6);
  g.fillStyle = "#ffd166"; g.fillRect(-4, -34, 8, 6);
  // Arms; the right one carries the lantern when asked.
  g.strokeStyle = coat; g.lineWidth = 8;
  const swing = moving ? Math.sin(walk) * 8 : 2;
  g.beginPath(); g.moveTo(-11, -56); g.lineTo(-18, -34 + swing); g.stroke();
  g.beginPath(); g.moveTo(11, -56); g.lineTo(19, -36 - swing); g.stroke();
  g.fillStyle = "#e8b48c";
  g.beginPath(); g.arc(-18, -33 + swing, 4.6, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(19, -35 - swing, 4.6, 0, Math.PI * 2); g.fill();
  if (lantern) {
    const lx = 24, ly = -30 - swing;
    g.strokeStyle = "#3d405b"; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(19, -35 - swing); g.lineTo(lx, ly - 12); g.stroke();
    g.fillStyle = "#ffd166";
    g.fillRect(lx - 6, ly - 12, 12, 16);
    g.strokeStyle = "#3d405b"; g.strokeRect(lx - 6, ly - 12, 12, 16);
    g.save(); g.globalCompositeOperation = "lighter";
    const glow = g.createRadialGradient(lx, ly - 4, 0, lx, ly - 4, 64);
    glow.addColorStop(0, "rgba(255,205,110,0.5)");
    glow.addColorStop(1, "rgba(255,205,110,0)");
    g.fillStyle = glow;
    g.beginPath(); g.arc(lx, ly - 4, 64, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  // Head, hair and a wide-brimmed traveller's hat.
  g.fillStyle = "#e8b48c";
  g.beginPath(); g.arc(0, -72, 11.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#4a2f22";
  g.beginPath(); g.arc(0, -76, 11.5, Math.PI * 0.95, Math.PI * 2.05); g.fill();
  g.fillStyle = hat;
  g.beginPath(); g.ellipse(0, -80, 21, 6, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(0, -86, 12, 9, 0, Math.PI, 0); g.fill();
  g.fillRect(-12, -87, 24, 4);
  // Eyes look toward travel.
  g.fillStyle = "#2b2118";
  const ex = Math.cos(angle) * 3.4;
  g.beginPath(); g.arc(-4 + ex, -71, 1.7, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(4.4 + ex, -71, 1.7, 0, Math.PI * 2); g.fill();
  g.restore();

  if (name) {
    g.font = "600 15px Georgia, serif";
    const w = g.measureText(name).width + 18;
    g.fillStyle = "rgba(23,42,48,0.78)";
    roundRect(g, x - w / 2, y - 128, w, 24, 12); g.fill();
    g.fillStyle = "#f7ead2";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(name, x, y - 115);
  }
  if (marker) {
    const my = y - 148 + Math.sin(time * 3.2) * 5;
    g.fillStyle = "#ffd166";
    g.beginPath(); g.arc(x, my, 13, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#7a4a12";
    g.font = "bold 18px Georgia, serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("!", x, my + 1);
  }
}

export function drawSailCart(g, cart, time, windAngle) {
  const { x, y, angle, speed } = cart;
  shadow(g, x + 10, y + 10, 74, 20, 0.3);
  g.save();
  g.translate(x, y);
  g.scale(Math.cos(angle) < 0 ? -1 : 1, 1);
  // Wheels first, spokes turning with distance travelled.
  for (const [wx, wy, r] of [[-42, 16, 21], [44, 16, 21], [0, 24, 15]]) {
    g.save(); g.translate(wx, wy);
    g.strokeStyle = "#5e3a24"; g.lineWidth = 6;
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 3.4;
    for (let i = 0; i < 4; i++) {
      const a = cart.wheel + (i * Math.PI) / 4;
      g.beginPath();
      g.moveTo(Math.cos(a) * -r, Math.sin(a) * -r);
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      g.stroke();
    }
    g.fillStyle = "#ffd166";
    g.beginPath(); g.arc(0, 0, 5, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  // Hull: a little boat on wheels, painted teal with a gold stripe.
  g.fillStyle = "#17616e";
  g.beginPath();
  g.moveTo(-72, -6); g.lineTo(66, -10);
  g.quadraticCurveTo(88, -26, 92, -44);
  g.lineTo(58, -34); g.lineTo(-58, -30);
  g.quadraticCurveTo(-80, -24, -72, -6);
  g.closePath(); g.fill();
  g.fillStyle = "#e9c46a"; g.fillRect(-70, -22, 138, 6);
  g.fillStyle = "#8a5a44"; g.fillRect(-62, -38, 124, 9);
  // Cargo: crates, a barrel and rolled charts.
  g.fillStyle = "#b08968"; g.fillRect(-56, -58, 30, 22);
  g.strokeStyle = "#7f5539"; g.lineWidth = 3; g.strokeRect(-56, -58, 30, 22);
  g.fillStyle = "#9c6644";
  g.beginPath(); g.ellipse(44, -46, 13, 16, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#f4ead2"; g.lineWidth = 6; g.lineCap = "round";
  g.beginPath(); g.moveTo(-16, -44); g.lineTo(18, -52); g.stroke();
  // Mast and the great cream sail, belly filled by the wind.
  const belly = 26 + Math.min(30, Math.abs(speed) * 0.09) + Math.sin(time * 2.2) * 3;
  g.strokeStyle = "#5e3a24"; g.lineWidth = 7;
  g.beginPath(); g.moveTo(2, -34); g.lineTo(2, -196); g.stroke();
  g.lineWidth = 5;
  g.beginPath(); g.moveTo(-58, -44); g.lineTo(66, -52); g.stroke();
  const sailGrad = g.createLinearGradient(-50, -190, 70, -50);
  sailGrad.addColorStop(0, "#fff7e0");
  sailGrad.addColorStop(0.6, "#f6e3ba");
  sailGrad.addColorStop(1, "#e8c98f");
  g.fillStyle = sailGrad;
  g.beginPath();
  g.moveTo(6, -192);
  g.quadraticCurveTo(6 + belly + 34, -128, 62, -54);
  g.lineTo(-52, -46);
  g.quadraticCurveTo(-16, -120, 6, -192);
  g.closePath(); g.fill();
  g.strokeStyle = "rgba(160,110,60,0.55)"; g.lineWidth = 2.6; g.stroke();
  // The atlas emblem: a gold sun over teal waves, stitched on the sail.
  g.save();
  g.translate(10 + belly * 0.32, -122);
  g.fillStyle = "#e9a13b";
  g.beginPath(); g.arc(0, -8, 17, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#e9a13b"; g.lineWidth = 4; g.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + time * 0.15;
    g.beginPath();
    g.moveTo(Math.cos(a) * 22, -8 + Math.sin(a) * 22);
    g.lineTo(Math.cos(a) * 29, -8 + Math.sin(a) * 29);
    g.stroke();
  }
  g.strokeStyle = "#17616e"; g.lineWidth = 4.4;
  for (const wy of [16, 27]) {
    g.beginPath();
    for (let i = 0; i <= 4; i++) {
      const wx = -26 + i * 13, yy = wy + (i % 2 ? -4 : 4);
      i === 0 ? g.moveTo(wx, yy) : g.quadraticCurveTo(wx - 6, yy - 7, wx, yy);
    }
    g.stroke();
  }
  g.restore();
  // Pennant streaming downwind.
  const px = Math.cos(windAngle) * 44, py = Math.sin(windAngle) * 16;
  g.fillStyle = "#c8553d";
  g.beginPath();
  g.moveTo(2, -196);
  g.quadraticCurveTo(2 + px * 0.6, -202 + py * 0.4 + Math.sin(time * 6) * 3, 2 + px, -192 + py);
  g.quadraticCurveTo(2 + px * 0.5, -188 + py * 0.5, 2, -186);
  g.closePath(); g.fill();
  g.restore();
}

export function drawCrab(g, crab, time) {
  const { x, y, angle } = crab;
  shadow(g, x + 2, y + 3, 17, 6, 0.24);
  g.save(); g.translate(x, y); g.rotate(Math.sin(angle) * 0.25);
  g.strokeStyle = crab.hue; g.lineWidth = 3.6; g.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const step = Math.sin(time * 9 + crab.phase + i * 2.1) * 4;
    g.beginPath(); g.moveTo(-10, -2 + i * 5); g.lineTo(-22, 4 + i * 5 + step); g.stroke();
    g.beginPath(); g.moveTo(10, -2 + i * 5); g.lineTo(22, 4 + i * 5 - step); g.stroke();
  }
  g.fillStyle = crab.hue;
  g.beginPath(); g.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(255,255,255,0.35)";
  g.beginPath(); g.ellipse(-5, -4, 8, 5, -0.4, 0, Math.PI * 2); g.fill();
  // Claws up, eyes on stalks.
  for (const side of [-1, 1]) {
    g.fillStyle = crab.hue;
    g.beginPath(); g.arc(side * 19, -12 + Math.sin(time * 5 + crab.phase) * 2, 7.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#7a2d1d"; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(side * 5, -10); g.lineTo(side * 7, -19); g.stroke();
    g.fillStyle = "#2b2118";
    g.beginPath(); g.arc(side * 7, -20, 2.8, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

export function drawShell(g, shell, time, night) {
  const bob = Math.sin(time * 2.4 + shell.id * 1.7) * 3;
  g.save(); g.translate(shell.x, shell.y + bob);
  g.globalCompositeOperation = "lighter";
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, 44 + night * 30);
  glow.addColorStop(0, `rgba(255,209,102,${0.4 + night * 0.35})`);
  glow.addColorStop(1, "rgba(255,209,102,0)");
  g.fillStyle = glow;
  g.beginPath(); g.arc(0, 0, 44 + night * 30, 0, Math.PI * 2); g.fill();
  g.globalCompositeOperation = "source-over";
  g.fillStyle = "#ffb3a7";
  g.beginPath();
  g.moveTo(0, 12);
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    g.lineTo(Math.cos(a) * 17, 10 + Math.sin(a) * 19);
  }
  g.closePath(); g.fill();
  g.strokeStyle = "#e76f8a"; g.lineWidth = 2.6;
  for (let i = 0; i <= 4; i++) {
    const a = Math.PI + (i / 4) * Math.PI;
    g.beginPath(); g.moveTo(0, 11);
    g.lineTo(Math.cos(a) * 16, 10 + Math.sin(a) * 18); g.stroke();
  }
  g.fillStyle = "#fff3f0";
  g.beginPath(); g.arc(0, 2, 5.4, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export { hexA };
