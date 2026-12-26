// shots.js — deterministic scenes for the entry screenshots, reached with
// ?shot=cover|port|night|map. Each places the courier in a real moment of
// play (flying the tide-balloon over the Salt Flats, market day in Ember
// Port, the fireworks finale under the aurora, the atlas open) so the
// screenshots are honest renders of the game's own code.

import { LIGHTHOUSES, NPCS } from "./world.js";
import { createFirework } from "./sky.js";

export function applyShot(state, name) {
  state.screen = "play";
  state.shot = name;
  if (name === "cover") {
    // Golden hour over the Salt Flats: the courier flies the striped
    // tide-balloon toward the Salt Psalm Light, Brine the giant crab and
    // the sail-cart race below, a lit sky shrine beams beside the road
    // and the Dust Leviathan crosses the top of the frame — four ways to
    // travel, creature, shrine, route and task in one frame.
    state.dayT = 0.66;
    state.lit = new Set(["ember", "glassspire", "dunecrown", "coralmother"]);
    state.shrinesLit = new Set([0, 1, 2, 3, 4]);
    state.shells = 14;
    state.shellsFound = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
    state.relicsFound = new Set([0, 1, 2, 3, 4, 5]);
    state.letterStage = 2;
    state.raceBest = { harbour: 49.2 };
    state.upgrades = { sail: 2, wheels: 1, lantern: 1 };
    state.flying = true;
    state.balloon = { x: 1980, y: 1760, angle: -0.15, vx: 420, vy: -40, alt: 1 };
    state.player.x = state.balloon.x;
    state.player.y = state.balloon.y;
    state.player.angle = -0.15;
    state.spirit = { x: 2130, y: 1620 };
    state.cart.x = 2380; state.cart.y = 2060; state.cart.angle = -0.5; state.cart.speed = 0;
    state.mount = { x: 1740, y: 2080, angle: -0.1, speed: 430 };
    state.leviathan = { x: 2660, y: 1400, angle: 0.05 };
    state.camera.x = 2140; state.camera.y = 1740;
  } else if (name === "port") {
    // Market day in Ember Port: houses, striped stalls, bunting, boats,
    // townsfolk, Pell the lantern spirit — and Mira with the next letter,
    // mid-conversation, while the tide-balloon waits moored over the roofs.
    state.dayT = 0.46;
    state.lit = new Set(["ember", "glassspire"]);
    state.shrinesLit = new Set([0, 7]);
    state.shells = 9;
    state.shellsFound = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    state.relicsFound = new Set([9, 11]);
    state.letterStage = 5;
    state.raceBest = { harbour: 49.2 };
    state.upgrades = { sail: 1, wheels: 1, lantern: 1 };
    const mira = NPCS.find((n) => n.id === "mira");
    state.player.x = mira.x + 96;
    state.player.y = mira.y + 52;
    state.player.angle = 2.6;
    state.spirit = { x: mira.x + 190, y: mira.y - 60 };
    state.balloon = { x: 4620, y: 3000, angle: -0.4, vx: 0, vy: 0, alt: 0.55 };
    state.cart.x = 4520; state.cart.y = 3410; state.cart.speed = 0;
    state.mount = { x: 4040, y: 3360, angle: 0.4, speed: 0 };
    state.leviathan = { x: 3300, y: 2400, angle: 0.3 };
    state.dialogue = { npc: mira, line: 1 };
    state.camera.x = 4360; state.camera.y = 3150;
  } else if (name === "night") {
    // The festival finale: all seven lamps and all nine sky shrines burn,
    // fireworks and sky lanterns rise over the aurora, and the courier
    // rides Brine home under the Last Tide Light.
    state.dayT = 0.94;
    state.lit = new Set(["ember", "glassspire", "dunecrown", "coralmother", "saltpsalm", "wrecklantern", "lasttide"]);
    state.shrinesLit = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    state.shells = 21;
    state.shellsFound = new Set(Array.from({ length: 21 }, (_, i) => i));
    state.relicsFound = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    state.letterStage = 6;
    state.raceBest = { harbour: 49.2, coral: 55.8, salt: 52.4 };
    state.upgrades = { sail: 2, wheels: 2, lantern: 3 };
    const lh = LIGHTHOUSES.find((l) => l.id === "lasttide");
    state.riding = true;
    state.mount = { x: lh.x + 330, y: lh.y + 260, angle: -0.7, speed: 240 };
    state.player.x = state.mount.x;
    state.player.y = state.mount.y - 30;
    state.player.angle = -0.7;
    state.spirit = { x: lh.x + 470, y: lh.y + 120 };
    state.balloon = { x: lh.x + 640, y: lh.y + 330, angle: -0.7, vx: 0, vy: 0, alt: 0.7 };
    state.cart.x = lh.x + 520; state.cart.y = lh.y + 380; state.cart.speed = 0;
    state.leviathan = { x: lh.x + 560, y: lh.y - 330, angle: 2.9 };
    // Fireworks caught mid-burst, stars pre-aged so the frame is full.
    state.fireworks = [
      agedFirework(lh.x + 180, lh.y - 330, "#ffd166", 0.42),
      agedFirework(lh.x + 620, lh.y - 260, "#ef476f", 0.3),
      agedFirework(lh.x - 160, lh.y - 210, "#7fd8c9", 0.55),
      agedFirework(lh.x + 420, lh.y - 470, "#c77dbb", 0.24),
    ];
    state.camera.x = lh.x + 220; state.camera.y = lh.y + 30;
  } else if (name === "map") {
    // The parchment atlas open mid-journey: organic landmasses, the
    // Returning Tide constellation of sky shrines, town, races, relics,
    // the tide-balloon, the Leviathan and the gold route to the next lamp.
    state.dayT = 0.5;
    state.lit = new Set(["ember", "glassspire", "dunecrown", "coralmother"]);
    state.shrinesLit = new Set([0, 1, 2, 3, 4]);
    state.shells = 14;
    state.shellsFound = new Set(Array.from({ length: 14 }, (_, i) => i));
    state.relicsFound = new Set([0, 1, 2, 3, 4, 5]);
    state.letterStage = 3;
    state.raceBest = { harbour: 49.2, salt: 52.4 };
    state.upgrades = { sail: 2, wheels: 1, lantern: 1 };
    placeCart(state, 1960, 2020, -0.3, 0);
    state.balloon = { x: 2380, y: 1820, angle: -0.3, vx: 0, vy: 0, alt: 1 };
    state.mount = { x: 1820, y: 2160, angle: -0.2, speed: 0 };
    state.leviathan = { x: 2850, y: 1150, angle: 0.15 };
    state.showMap = true;
    state.camera.x = 2050; state.camera.y = 1900;
  }
  state.hasSave = false;
}

function agedFirework(x, y, hue, age) {
  const fw = createFirework(x, y, hue);
  fw.age = age;
  for (const s of fw.stars) {
    s.life = age;
    s.x += s.vx * age;
    s.y += s.vy * age + 64 * age * age;
    s.vy += 128 * age;
  }
  return fw;
}

function placeCart(state, x, y, angle, speed) {
  state.driving = true;
  state.cart.x = x; state.cart.y = y;
  state.cart.angle = angle; state.cart.speed = speed;
  state.player.x = x; state.player.y = y; state.player.angle = angle;
}
