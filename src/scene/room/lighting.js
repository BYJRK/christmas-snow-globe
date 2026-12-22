// What lights the living room, by day and by night. Large sources are split into several points, each
// with its own shadow map, which is what makes the shadows soft. Lengths are in centimetres, with
// y measured from the floor.
import { add, C, mul, S, sub, T, unit } from "../../core/math.js";
import { chimneyBreast, floorLamp, half, tableLamp, treeSpot, windows } from "./space.js";

// `spread` is the tangent of the half angle that the shadow map covers. A `flat` source, like a
// window, shines forwards rather than all around.
const light = (at, toward, color, { spread = 2.4, flat = 0, sun = 0 } = {}) => ({
  at,
  aim: unit(sub(toward, at)),
  color,
  spread,
  flat,
  sun,
});

function windowLight({ wall, along, width, bottom, top }, color) {
  const side = wall === "north" ? -1 : 1, lights = [], columns = 4, rows = 3;
  for (let i = 0; i < columns; i++) {
    for (let j = 0; j < rows; j++) {
      const x = -side * (along + width * ((i + .5 + .25 * (j % 2 - .5)) / columns - .5));
      const at = [x, bottom + (top - bottom) * (j + .5) / rows, side * (half - 1)];
      const inwards = add(at, [0, -.25, -side]);
      lights.push(light(at, inwards, mul(color, 1 / (columns * rows)), { spread: 2.6, flat: 1 }));
    }
  }
  return lights;
}
// Points around a centre, for lamps, flames and the lit tree.
function cluster(center, toward, color, count, radius, height) {
  return Array.from({ length: count }, (_, i) => {
    const a = i * 2.4 + .5, at = add(center, [radius * C(a), height * ((i + .5) / count - .5), radius * S(a)]);
    return light(at, toward, mul(color, 1 / count));
  });
}

// Light thrown back by the ceiling and walls. It also darkens corners and the space under things.
const bounce = (color) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = i * T / 9, d = i === 9 ? 0 : 175, at = [d * S(a), 232, d * C(a)];
    return light(at, [at[0] * .75, 0, at[2] * .75], mul(color, 1 / 10), { spread: 3.2 });
  });

const south = windows[1], glass = [-south.along, (south.bottom + south.top) / 2, half];
const sunwards = unit([-.42, .52, .74]);

const tree = [treeSpot.x - 62, 95, treeSpot.z + 62];
const lampOnTable = [-half + 23, 124, -tableLamp.along], lampOnFloor = [floorLamp.x, 155, floorLamp.z];

// The fire is two lights that flicker separately, which makes the shadows sway.
const blaze = (side) =>
  [6, 14, 22].map((out, i) => {
    const at = [half - chimneyBreast.depth - 6, [38, 27, 20][i], chimneyBreast.along + side * out];
    return light(at, [-60, 30, -10], [.46, .235, .105]);
  });
export const firelight = [blaze(-1), blaze(1)];

export const daylight = [
  ...windowLight(windows[0], [8.6, 9.2, 10]),
  ...windowLight(south, [10, 10.2, 10.4]),
  light(add(glass, mul(sunwards, 640)), glass, [1.9, 1.62, 1.18], { spread: .19, sun: 1 }),
  ...bounce([3.1, 3.05, 2.95]),
];
export const lamplight = [
  ...cluster(lampOnTable, [40, 40, 0], [1.3, .82, .46], 5, 9, 12),
  ...cluster(lampOnFloor, [0, 20, 20], [1.35, .84, .47], 5, 10, 14),
  ...cluster(tree, [0, 40, 0], [.95, .62, .34], 6, 34, 110),
  ...bounce([.62, .50, .42]),
];
