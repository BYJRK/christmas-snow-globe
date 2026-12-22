import { startYaw } from "../core/state.js";

// Where the main objects stand. The scene builders and the shaders both read these, so contact
// shadows and warm light follow when an object moves.
export const chalet = { x: -104, z: -17, angle: -.21 };
export const tree = { seed: 2425820611, x: 151, z: 10, height: 455, width: 126, festive: true };
export const snowman = { x: 22, z: 167, angle: -.22 };

export const frontFir = { seed: 2907622047, x: -248, z: 68, height: 181, width: 45 };
export const firs = [
  { seed: 143, x: -244, z: -95, height: 316, width: 62 },
  { seed: 1280234163, x: -84, z: -228, height: 254, width: 72 },
  { seed: 312143127, x: 116, z: -213, height: 261, width: 62 },
  { seed: 1637626811, x: 241, z: -86, height: 224, width: 58 },
  frontFir,
];

export const gifts = [
  { x: 157, z: 152, size: 58, angle: .16, color: 0xb41318 },
  { x: 104, z: 207, size: 33, angle: -.27, color: 0xc82820 },
  { x: 211, z: 119, size: 41, angle: .62, color: 0x26543e },
];
export const giftPile = {
  x: gifts.reduce((sum, gift) => sum + gift.x, 0) / gifts.length,
  z: gifts.reduce((sum, gift) => sum + gift.z, 0) / gifts.length,
};

// Items on the table: degrees clockwise from the front of the opening view, and distance from the
// middle of the globe.
export function onTable(degrees, distance) {
  const a = degrees * Math.PI / 180 - startYaw;
  return { x: distance * Math.sin(a), z: distance * Math.cos(a) };
}
export const tableTop = -500, tableRadius = 1120, boardAngle = .12;
export const candles = [
  { ...onTable(35, 590), height: 196, radius: 37 },
  { ...onTable(44, 632), height: 128, radius: 42 },
  { ...onTable(41, 520), height: 84, radius: 35 },
];

export const lanterns = [{ x: -224, z: 146 }, { x: 179, z: -167 }];
