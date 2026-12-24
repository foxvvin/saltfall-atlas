// shots.js — deterministic scenes for the entry screenshots, reached with
// ?shot=cover|coral|night|map. Each places the courier in a real moment of
// play (driving the salt, talking in the coral, a lit lamp at night, the
// atlas open) so the screenshots are honest renders of the game's own code.

import { LIGHTHOUSES, NPCS } from "./world.js";

export function applyShot(state, name) {
  state.screen = "play";
  state.shot = name;
  if (name === "cover") {
    // Golden light on the Salt Flats, cart at speed, Salt Psalm Light ahead
    // and the Coral Forest on the horizon: vehicle, route, landmark, task.
    state.dayT = 0.66;
    state.lit = new Set(["ember", "glassspire", "dunecrown", "coralmother"]);
    state.shells = 9;
    state.shellsFound = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    state.upgrades = { sail: 1, wheels: 1, lantern: 1 };
    placeCart(state, 1880, 1820, -0.2, 330);
    state.camera.x = 2120; state.camera.y = 1720;
  } else if (name === "coral") {
    // On foot in the Coral Forest, mid-conversation with Old Fen.
    state.dayT = 0.42;
    state.lit = new Set(["ember", "glassspire", "dunecrown"]);
    state.shells = 6;
    state.shellsFound = new Set([0, 1, 2, 3, 4, 5]);
    const fen = NPCS.find((n) => n.id === "fen");
    state.player.x = fen.x - 92;
    state.player.y = fen.y + 58;
    state.player.angle = -0.5;
    state.cart.x = fen.x - 300; state.cart.y = fen.y + 190; state.cart.speed = 0;
    state.dialogue = { npc: fen, line: 0 };
    state.camera.x = fen.x - 20; state.camera.y = fen.y - 90;
  } else if (name === "night") {
    // Night at the Coral Mother Light, just lit: beams, stars, fireflies,
    // the courier's lantern and the parked cart below.
    state.dayT = 0.93;
    state.lit = new Set(["ember", "glassspire", "dunecrown", "coralmother"]);
    state.shells = 11;
    state.shellsFound = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    state.upgrades = { sail: 1, wheels: 0, lantern: 2 };
    const lh = LIGHTHOUSES.find((l) => l.id === "coralmother");
    state.player.x = lh.x + 40;
    state.player.y = lh.y + 215;
    state.player.angle = 0.6;
    state.cart.x = lh.x + 370; state.cart.y = lh.y + 120; state.cart.speed = 0;
    state.camera.x = lh.x + 60; state.camera.y = lh.y - 90;
  } else if (name === "map") {
    // The parchment atlas open mid-journey, route drawn to the next lamp.
    state.dayT = 0.5;
    state.lit = new Set(["ember", "glassspire", "dunecrown", "coralmother"]);
    state.shells = 9;
    state.shellsFound = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    state.upgrades = { sail: 1, wheels: 1, lantern: 1 };
    placeCart(state, 1750, 2150, -0.32, 0);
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
