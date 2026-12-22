// The living room is modelled in centimetres: x and z from the middle of the table, y from the floor.
import { PI } from "../../core/math.js";
import { place } from "../geometry.js";

export const cm = 27, half = 260, height = 240, floor = -74;

// Materials, on top of those shared with the rest of the scene (see render/room.glsl).
export const paint = 0, satin = -2, brass = 2, timber = 4, needles = 8;
export const cloth = 12, floorboards = 20, rug = 21, brick = 22, wallpaper = 23, picture = 40;
export const sky = 25, garden = 26, gardenFir = 27, lampshade = 30, fire = 31, fairyLight = 32, glowing = 33, wool = 13, mirror = 34;

export function stand(x, z, turn = 0, y = 0, size = 1) {
  place(x * cm, (y + floor) * cm, z * cm, turn * PI / 180, cm * size);
}
// Stands against a wall, facing the room: `along` runs to the right as you face the wall.
export function against(wall, along, out = 0, y = 0, size = 1) {
  const [x, z, turn] = {
    north: [along, out - half, 0],
    east: [half - out, along, -90],
    south: [-along, half - out, 180],
    west: [out - half, -along, 90],
  }[wall];
  stand(x, z, turn, y, size);
}

// The windows, by wall: middle and size of the opening.
export const windows = [
  { wall: "north", along: 33, width: 132, bottom: 48, top: 206 },
  { wall: "south", along: -63, width: 132, bottom: 48, top: 206 },
];
export const chimneyBreast = { wall: "east", along: -20, width: 172, depth: 34 };
export const door = { wall: "west", along: 172, width: 86, top: 204 };
export const treeSpot = { x: 178, z: -184, height: 208 };
export const tableLamp = { along: 68, y: 82 }, floorLamp = { x: -214, z: -226 };

// Fairy lights, in scene units, for the glow drawn on top of the picture.
export const roomLights = [];
