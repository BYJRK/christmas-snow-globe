// Walls, floor, windows with the garden behind them, and the door.
import { abs, add, C, max, min, PI, r, reseed, S, T } from "../../core/math.js";
import { ball, blob, box, frame, grid, molding, paint, pillow, quad, rod, sheet, transform, tri, tube } from "../geometry.js";
import {
  against, brass, chimneyBreast, cloth, door, fairyLight, floorboards, garden, gardenFir, half, height, roomLights,
  rug, satin, sky, stand, timber, wallpaper, windows,
} from "./space.js";

const white = 0xe4dfd2, linen = 0xd9cbb0, rail = 92;

export function twinkle(x, y, z, size = 1, strength = 1) {
  ball(x, y, z, .55 * size, .7 * size, .55 * size, 0xffd58a, fairyLight, 6);
  roomLights.push([...transform([x, y, z]), size, strength]);
}

// A flat area cut into tiles, because light is also stored at the corners. From `o`, along a and b.
function tiles(o, a, b, n, size, col, k) {
  paint(col, k);
  const count = (v) => max(1, Math.round(Math.hypot(...v) / size));
  grid(count(b), count(a), (t, v) => [o.map((x, i) => x + a[i] * t / T + b[i] * v), n]);
}

const skirting = [[2, 0], [2, 11], [1.5, 13], [.9, 14.5], [.6, 16], [0, 16]];
const chairRail = [[0, 0], [1, .8], [1.4, 2], [2.6, 3], [2.8, 4.4], [2, 5.2], [0, 5.2]];
const crown = [[0, 0], [1, 0], [1.4, 1.6], [2.6, 3.2], [4.6, 5], [7, 7.4], [8, 9.4], [9.4, 10], [9.4, 12]];
const raised = [[-3.2, .2], [-2.6, 1.5], [-1.4, 1.9], [-.6, 1.2], [0, .3]];

function wall(side, { along, width, bottom, top }) {
  against(side, 0);
  const l = along - width / 2, m = along + width / 2;
  const piece = (x0, x1, y0, y1) =>
    y1 > y0 && x1 > x0 && tiles([x0, y0, 0], [x1 - x0, 0, 0], [0, y1 - y0, 0], [0, 0, 1], 8, 0x7f9a8c, wallpaper);
  piece(-half, l, 0, height);
  piece(m, half, 0, height);
  piece(l, m, 0, bottom);
  piece(l, m, top, height);
  for (const [x0, x1] of [[-half, l - 11], [m + 11, half]]) {
    const w = x1 - x0, x = (x0 + x1) / 2;
    molding(skirting, w, white, 0, [x, 0, 0]);
    molding(chairRail, w, white, 0, [x, rail - 5, 0]);
    // Raised panels between the skirting and the rail.
    const count = max(1, Math.round(w / 56)), step = w / count;
    for (let i = 0; i < count; i++) {
      frame(step - 14, rail - 36, raised, white, 0, [x0 + (i + .5) * step, 51, 0]);
    }
  }
  molding(crown, 2 * half, white, 0, [0, height - 12, 0]);
  molding([[0, 0], [1.6, .6], [2, 2], [1.2, 3], [0, 3.2]], 2 * half, white, 0, [0, height - 26, 0]);
}

const casing = [[0, 0], [0, 2.4], [1.4, 3], [3, 2.4], [6.4, 2.6], [7.6, 3.8], [9.4, 4], [10, 3], [10, 0]];

function window(opening, seed) {
  const { wall: side, along, width: w, bottom, top } = opening, h = top - bottom, middle = (bottom + top) / 2;
  reseed(seed);
  against(side, along);
  frame(w, h, casing, white, 0, [0, middle, 0]);
  // Deep reveal, then two sashes with glazing bars.
  frame(w - .1, h - .1, [[0, -20], [0, 0]], white, 0, [0, middle, 0]);
  paint(white, 0);
  for (const s of [-1, 1]) {
    quad([s * w / 2, bottom, -20], [s * w / 2, bottom, 0], [s * w / 2, top, 0], [s * w / 2, top, -20], [-s, 0, 0]);
    const x = s * w / 4;
    frame(w / 2 - 11, h - 12, [[0, -16], [0, -13], [1, -12.2], [5.6, -12.2], [5.6, -16]], white, 0, [x, middle, 0]);
    box(x, middle, -14, 2.2, h - 12, 2.6, white);
    for (const v of [-.25, 0, .25]) box(x, middle + v * (h - 12), -14, w / 2 - 11, 2.2, 2.6, white);
    box(s * 2.6, middle, -11, 1.6, 9, 2, 0xc79a4a, brass);
  }
  quad([-w / 2, top, -20], [w / 2, top, -20], [w / 2, top, 0], [-w / 2, top, 0], [0, -1, 0]);
  // Sill, with things on it.
  molding([[0, 0], [6, 0], [9, 1], [10, 2.4], [9, 4], [-20, 4]], w + 26, white, 0, [0, bottom - 4, 0]);
  molding([[0, 0], [2, .6], [2.6, 4], [1.6, 6], [0, 6]], w + 20, white, 0, [0, bottom - 10, 0]);
  candleArch(-w * .23, bottom, -2);
  poinsettia(w * .30, bottom, -3, .9);
  for (const [x, size, color] of [[6, 4.4, 0xa31422], [14.5, 3.4, 0xd9ab5e]]) ball(x, bottom + size, 1, size, size, size, color, brass, 20);

  // Curtains, held back by a cord.
  const rodY = top + 15;
  rod([-w / 2 - 38, rodY, 11], [w / 2 + 38, rodY, 11], 1.3, 1.3, 0xb88a42, brass, 14);
  for (const s of [-1, 1]) {
    ball(s * (w / 2 + 40), rodY, 11, 3, 3, 3, 0xb88a42, brass, 16);
    rod([s * (w / 2 + 30), rodY, 0], [s * (w / 2 + 30), rodY, 11], .8, .8, 0xb88a42, brass, 8);
    const inner = (v) => {
      const tie = Math.exp(-(((v - .56) / .17) ** 2));
      return 33 - 14 * tie + (v > .56 ? 3 : 8 * (1 - v / .56));
    };
    sheet(64, 150, (u, v) => {
      const pleat = u * 9 * T + .7 * S(v * 3 + u * 11), wide = inner(v);
      const tie = Math.exp(-(((v - .56) / .10) ** 2));
      return [
        s * (w / 2 + 38 - u * wide - 1.1 * C(pleat) * (1 - .6 * tie)),
        rodY - 1 - v * (rodY - 2.5 - .5 * S(pleat)),
        11 + (3.8 - 2.4 * tie) * S(pleat) + 1.2 * S(v * 5 + u * 6),
      ];
    }, linen, cloth, s);
    tube(40, 8, (v) => {
      const a = v * T, wide = inner(.56);
      return [s * (w / 2 + 38 - wide * (.5 - .53 * C(a))), rodY - .56 * rodY - 2.5 * C(a), 11 + 6.4 * S(a)];
    }, 1, 0xa3782f, satin);
    for (let i = 0; i < 8; i++) {
      const x = s * (w / 2 + 36 - i * 5.1);
      tube(14, 5, (v) => [x, rodY + 2.1 * C(v * T), 11 + 2.1 * S(v * T)], .32, 0xb88a42, brass, [1, 0, 0]);
    }
  }
  // A fir garland over the rod.
  garland([[-w / 2 - 34, rodY + 2, 13], [-w / 4 - 2, rodY - 8, 15], [0, rodY + 1, 14], [w / 4 + 2, rodY - 8, 15], [w / 2 + 34, rodY + 2, 13]], 5.6, 34);
}

// Fir garland through some points, with lights, berries and small baubles.
export function garland(points, thick, count) {
  const path = (v) => {
    const s = v * (points.length - 1), i = min(points.length - 2, Math.floor(s)), f = s - i;
    const a = points[i], b = points[i + 1], sag = thick * .55 * 4 * f * (1 - f) * (a[1] === b[1] ? 1 : .35);
    return a.map((x, j) => x + (b[j] - x) * (j === 1 ? f * f * (3 - 2 * f) : f) - (j === 1 ? sag : 0));
  };
  tube(60, 8, path, thick * .42, 0x17301f, 8, [0, .3, 1]);
  const needleCount = count * 62;
  for (let i = 0; i < needleCount; i++) {
    const v = (i + r()) / needleCount, [x, y, z] = path(v), a = r() * T, l = thick * (.75 + .55 * r());
    const dir = [(r() - .5) * 1.5, C(a), S(a)], n = l / Math.hypot(...dir);
    leaf([x, y, z], add([x, y, z], dir.map((d) => d * n)), .34, i % 3 ? 0x2a5a38 : 0x3f7046);
  }
  for (let i = 0; i < count; i++) {
    const v = (i + .3 + .4 * r()) / count, p = path(v), a = r() * T, d = thick * .8;
    const q = [p[0], p[1] + d * C(a) * .8, p[2] + d * (.35 + .6 * abs(S(a)))];
    if (i % 5 === 2) ball(...q, 2.6, 2.6, 2.6, i % 2 ? 0xa81623 : 0xd9ab5e, brass, 16);
    else if (i % 5 === 4) for (const o of [-1, 0, 1]) ball(q[0] + o * 1.1, q[1] + (o ? 0 : 1.1), q[2], .85, .85, .85, 0xb0141f, satin, 8);
    else twinkle(...q, .8, .75);
  }
}
export function leaf(from, to, wide, color, k = 8) {
  paint(color, k);
  const d = to.map((v, i) => v - from[i]), side = [d[2] + .01, .2 * wide, -d[0]], l = Math.hypot(...side) || 1;
  const s = side.map((v) => v / l * wide), up = [d[0] * .35, abs(d[1]) * .3 + 1, d[2] * .35 + .3];
  const n = Math.hypot(...up);
  // A needle is a single thin triangle.
  tri(add(from, s), add(from, s.map((v) => -v)), to, up.map((v) => v / n));
}

// A wooden arch of candle lights, as stands in windows at Advent.
function candleArch(x, y, z) {
  const wood = 0xb98650;
  box(x, y + 1.6, z, 40, 3.2, 6, wood, timber);
  for (const w of [18, 12.5]) {
    tube(30, 8, (v) => [x - w * C(v * PI), y + 3 + w * 1.05 * S(v * PI), z], 1, wood, timber, [0, 0, 1]);
  }
  for (let i = 0; i < 7; i++) {
    const a = PI * (.08 + .84 * i / 6), X = x - 18 * C(a), Y = y + 4 + 18.9 * S(a);
    rod([X, Y, z], [X, Y + 3.6, z], .65, .6, 0xf2e8d4, 0, 8);
    twinkle(X, Y + 4.8, z, 1.15, 1);
  }
  // A little village inside.
  for (const [o, w, h] of [[-6.5, 5, 6], [0, 4, 9.5], [6, 5.4, 5]]) {
    box(x + o, y + 3.2 + h / 2, z, w, h, 2.4, wood, timber);
    quad([x + o - w * .62, y + 3.2 + h, z + 1.3], [x + o + w * .62, y + 3.2 + h, z + 1.3], [x + o, y + 6.6 + h, z + 1.3], [x + o, y + 6.6 + h, z + 1.3], [0, 0, 1]);
  }
}
export function poinsettia(x, y, z, size) {
  const at = (p) => p.map((v, i) => v * size + [x, y, z][i]);
  paint(0xb9764c, 0);
  grid(5, 24, (a, v) => {
    const w = [5.6, 6.6, 7.4, 8.4, 8.6, 7.4][Math.round(v * 5)], h = [0, 5, 9, 9.2, 12, 12][Math.round(v * 5)];
    return [at([w * C(a), h, w * S(a)]), [C(a), .1, S(a)]];
  });
  for (let i = 0; i < 46; i++) {
    const v = i / 46, a = i * 2.4, up = 14 + 13 * (1 - v) ** .6 + 2 * r(), l = 9 + 7 * v, out = 1 + 9 * v;
    const red = v < .62, tone = red ? (i % 3 ? 0xb5131f : 0xcf2430) : 0x2b5b34;
    sheet(5, 2, (u, t) => {
      const w = l * .30 * S(PI * min(.98, t * .9 + .08)) * (u * 2 - 1), d = out + l * t;
      return at([C(a) * d - S(a) * w, up + 3.5 * S(t * 2.4) - 4 * t * t - abs(w) * .3, S(a) * d + C(a) * w]);
    }, tone, 0, -1);
  }
  for (let i = 0; i < 6; i++) ball(...at([1.6 * C(i), 28, 1.6 * S(i)]), .8, .8, .8, 0xe2b93f, 0, 6);
}

// Snowy garden behind a window: ground, firs, a fence and the sky.
function view({ wall: side, along }, seed) {
  reseed(seed);
  against(side, along);
  const drift = (x, z) => 20 + 10 * S(x * .013 + seed) + 7 * S(z * .017 + x * .008) - z * .05;
  sheet(26, 40, (u, v) => {
    const x = (u - .5) * (420 + 1700 * v), z = -30 - 900 * v * v;
    return [x, drift(x, z), z];
  }, 0xe9f0fb, garden, -1);
  paint(0xffffff, sky);
  quad([-1600, -100, -1000], [1600, -100, -1000], [1600, 1100, -1000], [-1600, 1100, -1000], [0, 0, 1]);
  const firs = [[-150, -240, 230], [-62, -420, 300], [40, -330, 250], [118, -210, 200], [205, -390, 330], [-270, -380, 290], [-10, -640, 330], [90, -700, 360], [-160, -720, 350], [300, -660, 380], [-380, -650, 360]];
  for (const [x, z, h] of firs) {
    const y = drift(x, z) - 4, phase = r() * T, tiers = 11;
    rod([x, y, z], [x, y + h * .3, z], h * .025, h * .02, 0x3a2a20, gardenFir, 8);
    for (let j = 0; j < tiers; j++) {
      const q = j / tiers, w = h * .27 * (1 - q) ** .9 + 3, low = y + h * (.10 + .84 * q), tall = h * .20;
      paint(0x24473a, gardenFir);
      grid(5, 54, (a, v) => {
        const lobes = 1 + .16 * S(a * 9 + phase + j * 2.3) + .10 * S(a * 17 + j * 5.1);
        const d = w * (1 - v) ** 1.25 * (1 + (lobes - 1) * (1 - v)), droop = -h * .035 * (1 - v) ** 3 * lobes;
        return [[x + d * C(a), low + tall * v + droop, z + d * S(a)], [C(a) * .7, .7, S(a) * .7]];
      });
    }
  }
  for (let i = -16; i <= 16; i++) {
    const x = i * 13, z = -150 - 12 * S(i * .2), y = drift(x, z);
    box(x, y + 15, z, 6, 40, 2, 0x8d7d6b, gardenFir);
    blob([x, y + 36, z], [[4, 0, 0], [0, 2.6, 0], [0, 0, 2.6]], 0xffffff, garden, 8);
  }
  for (const h of [8, 25]) box(0, drift(0, -150) + h, -152, 430, 3.6, 2, 0x8d7d6b, gardenFir);
}

function entrance({ wall: side, along, width: w, top }) {
  against(side, along);
  const wood = 0xe0dacb;
  frame(w, 2 * top, casing, white, 0, [0, 0, 0]);
  box(0, top / 2, -2, w, top, 3, wood, 0);
  for (const [y, h] of [[162, 62], [96, 50], [38, 46]]) {
    for (const s of [-1, 1]) frame(w * .34, h, [[-3.4, -.3], [-2.4, 1.2], [-1, 1.6], [0, .6], [1.2, -.5]], wood, 0, [s * w * .225, y, 0]);
  }
  ball(w * .42, 98, 4.6, 2.8, 2.8, 2.4, 0xc79a4a, brass, 18);
  pillow([w * .42, 98, .4], [[2.6, 0, 0], [0, 6, 0], [0, 0, .8]], .4, 0xc79a4a, brass, 14);
  // Wreath on the door.
  reseed(8123);
  wreath(0, 150, 5, 21, 6.2);
}
export function wreath(x, y, z, size, thick) {
  tube(48, 8, (v) => [x + size * S(v * T), y + size * C(v * T), z], thick * .5, 0x17301f, 8, [0, 0, 1]);
  for (let i = 0; i < 2600; i++) {
    const a = r() * T, b = r() * T, w = size + thick * .3 * C(b), from = [x + w * S(a), y + w * C(a), z + thick * .3 * S(b)];
    const l = thick * (.7 + .6 * r()), turn = a + PI / 2 + (r() - .5) * 1.2, out = C(b) * .9;
    leaf(from, add(from, [(S(a) * out + S(turn) * .9) * l, (C(a) * out + C(turn) * .9) * l, S(b) * l * .8]), .34, i % 3 ? 0x2a5a38 : 0x457a4b);
  }
  for (let i = 0; i < 16; i++) {
    const a = i * T / 16 + .2 * r(), w = size + (r() - .5) * thick, p = [x + w * S(a), y + w * C(a), z + thick * .7];
    if (i % 4 === 0) ball(...p, 2.7, 2.7, 2.7, 0xd9ab5e, brass, 16);
    else if (i % 4 === 2) for (const o of [0, 1, 2]) ball(p[0] + C(o * 2.1), p[1] + S(o * 2.1), p[2], .95, .95, .95, 0xb0141f, satin, 8);
    else twinkle(...p, .8, .7);
  }
  // Velvet bow at the foot.
  const foot = [x, y - size, z + thick * .9], velvet = 0xa31422;
  for (const s of [-1, 1]) {
    sheet(16, 4, (u, v) => {
      const a = v * T;
      return add(foot, [s * 6 * (1 - C(a)), 3.4 * S(a) + 1.6 * (1 - C(a)) * .5, (u - .5) * 4.6]);
    }, velvet, satin, s);
    sheet(10, 4, (u, v) => add(foot, [s * (1 + 6 * v) + (u - .5) * 5, -17 * v, 1.6 * S(v * 5)]), velvet, satin, -1);
  }
  ball(...foot, 2.2, 2.4, 2.8, velvet, satin, 12);
}

export function buildShell() {
  stand(0, 0);
  const across = [2 * half, 0, 0], along = [0, 0, 2 * half];
  tiles([-half, 0, -half], across, along, [0, 1, 0], 5, 0x8a5a36, floorboards);
  tiles([-half, height, -half], across, along, [0, -1, 0], 10, 0xe6e2d8, 0);
  const none = { along: 0, width: 0, bottom: 0, top: 0 };
  wall("north", windows[0]);
  wall("south", windows[1]);
  wall("east", { ...none, along: chimneyBreast.along, width: chimneyBreast.width - 22 });
  wall("west", { along: door.along, width: door.width, bottom: 0, top: door.top });
  windows.forEach((opening, i) => view(opening, 311 + i * 40));
}
export function buildFittings() {
  windows.forEach((opening, i) => window(opening, 5100 + i * 77));
  entrance(door);
  // Rug, with a fringe at both ends.
  stand(0, 0);
  box(0, .5, 0, 330, 1, 410, 0x8c1f22, rug);
  tiles([-165, 1.2, -205], [330, 0, 0], [0, 0, 410], [0, 1, 0], 2, 0x8c1f22, rug);
  // Too steep below the globe for the pictures in room.js, so this part relies on the corners alone.
  tiles([-44, 1.3, -44], [88, 0, 0], [0, 0, 88], [0, 1, 0], .55, 0x8c1f22, rug);
  for (let i = 0; i < 150; i++) {
    for (const s of [-1, 1]) {
      const x = -164 + 328 * i / 149;
      rod([x, .9, s * 205], [x + S(i * 7) * 1.2, .5, s * (211 + S(i * 3))], .45, .2, 0xe0d2b4, cloth, 4);
    }
  }
}
