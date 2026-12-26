// shots.js — deterministic scenes for the entry screenshots, reached with
// ?shot=cover|port|night|map. Each places the courier in a real moment of
// play (diving the sunken first Ember Port for tide pearls, market
// day in Ember Port, the fireworks finale under the aurora, the atlas
// open) so the screenshots are honest renders of the game's own code.

import { LIGHTHOUSES, NPCS } from "./world.js";
import { createFirework } from "./sky.js";

function wraith(x, y, seed) {
  return { x, y, angle: 0, hp: 2, seed, flash: 0, speed: 160 };
}

export function applyShot(state, name) {
  state.screen = "play";
  state.shot = name;
  if (name === "cover") {
    // The Sea Below: the courier dives the flooded channel into the
    // sunken first Ember Port — drowned tower with lit windows, a giant
    // clam opening on a tide pearl, coral gardens, fish schools and
    // Mother Tide the great sea turtle crossing the god rays, while the
    // quest card counts lamps, shrines, bells and pearls above.
    state.dayT = 0.5;
    state.lit = new Set(["ember", "glassspire", "dunecrown", "coralmother"]);
    state.shrinesLit = new Set([0, 1, 2, 3, 4]);
    state.bellsRung = new Set([0, 1, 2, 3]);
    state.pearlsFound = new Set([1, 2, 3, 4, 5, 6]);
    state.hearts = 4;
    state.wraithsBanished = 7;
    state.shells = 17;
    state.shellsFound = new Set(Array.from({ length: 14 }, (_, i) => i));
    state.relicsFound = new Set([0, 1, 2, 3, 4, 5]);
    state.letterStage = 2;
    state.raceBest = { harbour: 49.2 };
    state.upgrades = { sail: 2, wheels: 1, lantern: 2 };
    state.diving = true;
    state.oxygen = 78;
    state.sailing = true;
    state.skiff = { x: 4300, y: 3060, angle: -0.7, speed: 0, vx: 0, vy: 0 };
    state.player.x = 3740;
    state.player.y = 2970;
    state.player.angle = -0.18;
    state.player.moving = true;
    state.balloon = { x: 4620, y: 3000, angle: -0.4, vx: 0, vy: 0, alt: 0.55 };
    state.spirit = { x: 4460, y: 2980 };
    state.cart.x = 4520; state.cart.y = 3410; state.cart.speed = 0;
    state.mount = { x: 4040, y: 3360, angle: 0.4, speed: 0 };
    state.leviathan = { x: 3300, y: 2400, angle: 0.3 };
    state.camera.x = 4060; state.camera.y = 2900;
  } else if (name === "port") {
    // Market day in Ember Port: houses, striped stalls, bunting, boats,
    // townsfolk, Pell the lantern spirit — and Mira with the next letter,
    // mid-conversation, while the tide-skiff rides the flooded channel
    // and the tide-balloon waits moored over the roofs.
    state.dayT = 0.46;
    state.lit = new Set(["ember", "glassspire"]);
    state.shrinesLit = new Set([0, 7]);
    state.bellsRung = new Set([0]);
    state.pearlsFound = new Set([0, 8]);
    state.hearts = 5;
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
    state.skiff = { x: 4300, y: 3060, angle: -0.7, speed: 0, vx: 0, vy: 0 };
    state.cart.x = 4520; state.cart.y = 3410; state.cart.speed = 0;
    state.mount = { x: 4040, y: 3360, angle: 0.4, speed: 0 };
    state.leviathan = { x: 3300, y: 2400, angle: 0.3 };
    state.dialogue = { npc: mira, line: 1 };
    state.camera.x = 4360; state.camera.y = 3150;
  } else if (name === "night") {
    // The festival finale: all seven lamps, nine sky shrines and eight
    // drowned bells burn and ring, fireworks and sky lanterns rise over
    // the aurora, and the courier flares the lantern at the last salt
    // wraiths while riding Brine home under the Last Tide Light.
    state.dayT = 0.94;
    state.lit = new Set(["ember", "glassspire", "dunecrown", "coralmother", "saltpsalm", "wrecklantern", "lasttide"]);
    state.shrinesLit = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    state.bellsRung = new Set([0, 1, 2, 3, 4, 5, 6, 7]);
    state.pearlsFound = new Set(Array.from({ length: 12 }, (_, i) => i));
    state.hearts = 5;
    state.wraithsBanished = 23;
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
    state.skiff = { x: lh.x + 90, y: lh.y + 150, angle: -0.4, speed: 0, vx: 0, vy: 0 };
    state.cart.x = lh.x + 520; state.cart.y = lh.y + 380; state.cart.speed = 0;
    state.leviathan = { x: lh.x + 560, y: lh.y - 330, angle: 2.9 };
    state.wraiths = [wraith(lh.x + 90, lh.y + 330, 2.2), wraith(lh.x + 560, lh.y + 90, 5.9)];
    state.flareAge = 0.3;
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
    // Returning Tide constellation of sky shrines, drowned bells on the
    // flooded channels, town, races, relics, the tide-balloon and
    // tide-skiff, the Leviathan and the gold route to the next lamp.
    state.dayT = 0.5;
    state.lit = new Set(["ember", "glassspire", "dunecrown", "coralmother"]);
    state.shrinesLit = new Set([0, 1, 2, 3, 4]);
    state.bellsRung = new Set([0, 1, 2, 3]);
    state.pearlsFound = new Set([0, 1, 2, 3, 4, 5, 6]);
    state.hearts = 5;
    state.shells = 14;
    state.shellsFound = new Set(Array.from({ length: 14 }, (_, i) => i));
    state.relicsFound = new Set([0, 1, 2, 3, 4, 5]);
    state.letterStage = 3;
    state.raceBest = { harbour: 49.2, salt: 52.4 };
    state.upgrades = { sail: 2, wheels: 1, lantern: 1 };
    placeCart(state, 1960, 2020, -0.3, 0);
    state.balloon = { x: 2380, y: 1820, angle: -0.3, vx: 0, vy: 0, alt: 1 };
    state.skiff = { x: 2080, y: 2010, angle: -0.4, speed: 0, vx: 0, vy: 0 };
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
