// shots.js — deterministic scenes for the entry screenshots, reached with
// ?shot=cover|port|night|map. Each places the courier in a real moment of
// play (racing the Leviathan's shadow, market day in Ember Port, the
// aurora finale, the atlas open) so the screenshots are honest renders of
// the game's own code.

import { LIGHTHOUSES, NPCS } from "./world.js";

export function applyShot(state, name) {
  state.screen = "play";
  state.shot = name;
  if (name === "cover") {
    // Golden hour on the Salt Flats: sail-cart at speed, Brine the giant
    // crab racing alongside, the Dust Leviathan swimming overhead and the
    // Salt Psalm Light ahead — vehicle, mount, creature, route, task.
    state.dayT = 0.66;
    state.lit = new Set(["ember", "glassspire", "dunecrown", "coralmother"]);
    state.shells = 14;
    state.shellsFound = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
    state.relicsFound = new Set([0, 1, 2, 3, 4, 5]);
    state.letterStage = 2;
    state.raceBest = { harbour: 49.2 };
    state.upgrades = { sail: 2, wheels: 1, lantern: 1 };
    placeCart(state, 1860, 1880, -0.18, 390);
    state.mount = { x: 1720, y: 1970, angle: -0.12, speed: 430 };
    state.leviathan = { x: 2020, y: 1470, angle: 0.05 };
    state.camera.x = 2100; state.camera.y = 1720;
  } else if (name === "port") {
    // Market day in Ember Port: houses, striped stalls, bunting, boats,
    // townsfolk — and Mira with the next letter, mid-conversation.
    state.dayT = 0.46;
    state.lit = new Set(["ember", "glassspire"]);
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
    state.cart.x = 4520; state.cart.y = 3410; state.cart.speed = 0;
    state.mount = { x: 4040, y: 3360, angle: 0.4, speed: 0 };
    state.leviathan = { x: 3300, y: 2400, angle: 0.3 };
    state.dialogue = { npc: mira, line: 1 };
    state.camera.x = 4360; state.camera.y = 3150;
  } else if (name === "night") {
    // The aurora finale: six lamps lit, riding Brine under the Last Tide
    // Light while the tide channels glow and the Leviathan crosses the moon.
    state.dayT = 0.94;
    state.lit = new Set(["ember", "glassspire", "dunecrown", "coralmother", "saltpsalm", "wrecklantern"]);
    state.shells = 21;
    state.shellsFound = new Set(Array.from({ length: 21 }, (_, i) => i));
    state.relicsFound = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    state.letterStage = 6;
    state.raceBest = { harbour: 49.2, coral: 55.8, salt: 52.4 };
    state.upgrades = { sail: 2, wheels: 2, lantern: 3 };
    const lh = LIGHTHOUSES.find((l) => l.id === "lasttide");
    state.riding = true;
    state.mount = { x: lh.x + 300, y: lh.y + 250, angle: -0.7, speed: 240 };
    state.player.x = state.mount.x;
    state.player.y = state.mount.y - 30;
    state.player.angle = -0.7;
    state.cart.x = lh.x + 520; state.cart.y = lh.y + 330; state.cart.speed = 0;
    state.leviathan = { x: lh.x + 470, y: lh.y - 300, angle: 2.9 };
    state.camera.x = lh.x + 190; state.camera.y = lh.y + 10;
  } else if (name === "map") {
    // The parchment atlas open mid-journey: organic landmasses, town,
    // races, relics, the Leviathan and the gold route to the next lamp.
    state.dayT = 0.5;
    state.lit = new Set(["ember", "glassspire", "dunecrown", "coralmother"]);
    state.shells = 14;
    state.shellsFound = new Set(Array.from({ length: 14 }, (_, i) => i));
    state.relicsFound = new Set([0, 1, 2, 3, 4, 5]);
    state.letterStage = 3;
    state.raceBest = { harbour: 49.2, salt: 52.4 };
    state.upgrades = { sail: 2, wheels: 1, lantern: 1 };
    placeCart(state, 1960, 2020, -0.3, 0);
    state.mount = { x: 1820, y: 2160, angle: -0.2, speed: 0 };
    state.leviathan = { x: 2850, y: 1150, angle: 0.15 };
    state.showMap = true;
    state.camera.x = 2050; state.camera.y = 1900;
  }
  state.hasSave = false;
}

function placeCart(state, x, y, angle, speed) {
  state.driving = true;
  state.cart.x = x; state.cart.y = y;
  state.cart.angle = angle; state.cart.speed = speed;
  state.player.x = x; state.player.y = y; state.player.angle = angle;
}
