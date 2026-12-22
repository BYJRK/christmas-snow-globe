// The fireplace on the east wall, dressed for Christmas.
import { abs, C, hypot, max, PI, r, reseed, S, sqrt, T } from "../../core/math.js";
import { ball, box, frame, molding, paint, pillow, rod, surface, tube } from "../geometry.js";
import { garland, twinkle, wreath } from "./shell.js";
import { against, brass, brick, chimneyBreast, cloth, fire, mirror, satin, timber, wallpaper, wool } from "./space.js";

const { wall, along, width, depth: front } = chimneyBreast;
const white = 0xe6e0d3, stone = 0xb9b2a4, iron = 0x26231f, brassy = 0xb88a42, wax = -3;
const open = 43, top = 74, facing = [0, 0, 1];

function block(x0, x1, y0, y1, z0, z1, col, k = 0) {
  box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, col, k);
}

export function buildHearth() {
  reseed(6400);
  against(wall, along);
  breast();
  surround();
  burningLogs();
  mantelpiece();
  [-54, -27, 0, 27, 54].forEach((x, i) => stocking(x, 121, front + 23, i));
  basket();
  tools();
}

function breast() {
  const w = width / 2, paper = 0x7f9a8c, clay = 0x9a5a42;
  block(-w, -open, 0, 240, 0, front, paper, wallpaper);
  block(open, w, 0, 240, 0, front, paper, wallpaper);
  block(-open, open, top, 240, 0, front, paper, wallpaper);
  // The brick-lined firebox.
  block(-open, open, 0, top, 0, 1.5, clay, brick);
  block(-open - .2, -open + 1, 0, top, 1, front, clay, brick);
  block(open - 1, open + .2, 0, top, 1, front, clay, brick);
  block(-open, open, 0, 1, 0, front, 0x7a4a38, brick);
  molding(
    [[0, 0], [1, 0], [1.4, 1.6], [2.6, 3.2], [4.6, 5], [7, 7.4], [8, 9.4], [9.4, 10], [9.4, 12]],
    width + 8,
    white,
    0,
    [0, 228, front],
  );
  // Raised hearth stone.
  block(-88, 88, 0, 5, front - 2, front + 44, stone);
  molding([[0, 0], [1.2, .6], [1.6, 2], [0, 3]], 178, stone, 0, [0, 1.5, front + 44]);
}

function surround() {
  // Marble slips inside a carved frame.
  frame(2 * open - 4, 2 * top - 4, [[0, -4], [0, 2.4], [11, 2.4], [11, 0]], 0x4d5a52, satin, [0, 0, front]);
  for (const s of [-1, 1]) {
    const x = s * 65;
    block(x - 12, x + 12, 5, 96, front, front + 7, white);
    block(x - 13.6, x + 13.6, 5, 17, front, front + 9, white);
    block(x - 13.6, x + 13.6, 90, 96, front, front + 9, white);
    for (let i = -2; i <= 2; i++) {
      tube(10, 6, (v) => [x + i * 3.9, 21 + 65 * v, front + 7], 1.15, white, 0, facing);
    }
    frame(13, 13, [[-3, 0], [-2, 1.4], [0, 1.8], [1.4, 0]], white, 0, [x, 107, front + 7]);
    for (let i = 0; i < 8; i++) {
      const a = i * T / 8;
      pillow(
        [x + 3 * C(a), 107 + 3 * S(a), front + 7.6],
        [[2.4 * C(a), 2.4 * S(a), 0], [-1.1 * S(a), 1.1 * C(a), 0], [0, 0, .9]],
        1,
        white,
        0,
        8,
      );
    }
  }
  block(-77, 77, 96, 118, front, front + 7, white);
  frame(92, 11, [[-2.6, .2], [-1.8, 1.4], [0, 1.8], [1.6, 0]], white, 0, [0, 107, front + 7]);
  for (const s of [-1, 0, 1]) {
    const swag = (v) => [s * 27 + (v - .5) * 25, 110 - 5 * S(v * PI), front + 7.4];
    tube(24, 7, swag, (v) => .6 + 1.3 * S(v * PI), white, 0, facing);
  }
  for (let i = -21; i <= 21; i++) box(i * 3.5, 120, front + 9.4, 2, 3.4, 4, white);
  molding(
    [[7, 0], [9, 0], [9, 4], [13, 5], [16, 8], [20, 9], [21, 10.5], [21, 14], [20, 14.6], [0, 14.6]],
    178,
    white,
    0,
    [0, 118, front],
  );
}

function burningLogs() {
  const z = front - 14;
  for (let i = -5; i <= 5; i++) rod([i * 5, 9, z + 8], [i * 5, 19, z + 11], .7, .7, iron, 0, 6);
  for (const [y, o] of [[9, 8], [19, 11]]) rod([-28, y, z + o], [28, y, z + o], .9, .9, iron, 0, 6);
  for (const s of [-1, 1]) {
    rod([s * 29, 1, z + 10], [s * 29, 30, z + 10], 1.2, 1.1, brassy, brass, 10);
    ball(s * 29, 32, z + 10, 2.8, 3, 2.8, brassy, brass, 16);
  }
  const stack = [
    [-3, 13, 0, 46, .06, 5.4],
    [4, 14, -9, 44, -.1, 5],
    [0, 22, -4, 38, .22, 4.6],
    [-8, 28, -6, 26, -.5, 3.6],
  ];
  for (const [x, y, o, l, a, w] of stack) {
    const X = C(a) * l / 2, Y = S(a) * l / 2;
    firewood([x - X, y - Y, z + o], [x + X, y + Y, z + o - 2], w);
  }
  for (let i = 0; i < 70; i++) {
    const ember = i % 3 > 0;
    ball(
      (r() - .5) * 50,
      6 + 5 * r(),
      z + (r() - .6) * 18,
      1.7,
      1.3,
      1.7,
      ember ? 0xff7a1e : 0x5a2010,
      ember ? fire : 0,
      6,
    );
  }
  for (let i = 0; i < 26; i++) {
    const x = (r() - .5) * 40, h = (20 + 24 * r()) * (1 - abs(x) / 38);
    const base = 13 + 7 * r(), o = z + (r() - .5) * 13, turn = r() * T;
    paint(0xffa030, fire);
    surface(14, 10, (q, v) => {
      const a = q * T, wide = 4.6 * S(PI * v ** .55) ** .9 * (1 - .4 * v);
      return [x + wide * C(a) + 3.2 * v * S(v * 5 + turn), base + h * v, o + wide * .45 * S(a)];
    });
  }
}

function mantelpiece() {
  const shelf = 132.6, z = front + 9;
  garland(
    [
      [-86, shelf + 1, z + 10],
      [-46, shelf - 4, z + 13],
      [0, shelf + 1, z + 12],
      [46, shelf - 4, z + 13],
      [86, shelf + 1, z + 10],
    ],
    6.6,
    44,
  );
  for (const [x, h, w] of [[-70, 25, 3.2], [-61, 18, 3.4], [-52, 13, 3.2], [70, 22, 3.2], [60, 15, 3.4]]) {
    taper(x, shelf, z - 1, h, w);
  }
  clock(-28, shelf, z - 2);
  nutcracker(41, shelf, z - 1);
  ball(20, shelf + 4.4, z, 4.4, 4.4, 4.4, 0x24503d, brass, 20);
  ball(27.5, shelf + 3.3, z, 3.3, 3.3, 3.3, 0xd9ab5e, brass, 20);
  // Gilt mirror with a wreath.
  const gilt = [[0, 1], [1.2, 2.6], [2.4, 2], [5, 4.6], [7, 5], [8.6, 3.4], [9, 0]];
  frame(76, 62, gilt, brassy, brass, [0, 187, front]);
  box(0, 187, front + .5, 76, 62, .6, 0x9fb4b0, mirror);
  wreath(0, 189, front + 5, 17, 5.4);
}

function firewood(a, b, w) {
  tube(
    12,
    14,
    (v) => a.map((x, i) => x + (b[i] - x) * v),
    (v) => w * (1 + .06 * S(v * 23) + .04 * S(v * 51)),
    0,
    0,
    [.02, 1, .03],
    (t, v) => S(t * 9 + S(v * 17)) > .2 ? 0x4a3527 : 0x6e523d,
  );
  for (const [p, q] of [[a, b], [b, a]]) {
    const d = p.map((x, i) => x - q[i]), l = hypot(...d), n = d.map((x) => x / l);
    const flat = hypot(n[0], n[2]), side = [-n[2] / flat, 0, n[0] / flat];
    const up = [-n[1] * side[2], n[0] * side[2] - n[2] * side[0], n[1] * side[0]];
    for (let i = 0; i < 4; i++) {
      const s = w * (1 - i * .24);
      pillow(
        p.map((x, j) => x + n[j] * (.1 + i * .12)),
        [side.map((v) => v * s), up.map((v) => v * s), n.map((v) => v * .1)],
        1,
        i % 2 ? 0xb98a58 : 0xcfa673,
        0,
        14,
      );
    }
  }
}

// A lathe that need not stand at the origin.
export function turned(x, y, z, profile, col, k = 0, n = 28) {
  for (let i = 1; i < profile.length; i++) {
    const [w, h] = profile[i - 1], [W, H] = profile[i];
    rod([x, y + h, z], [x, y + H + 1e-3, z], max(w, .01), max(W, .01), col, k, n);
  }
}

// A candle in a brass stick.
export function taper(x, y, z, h, w) {
  const stick = [[1.5, 0], [1.6, 1], [.7, 1.8], [.55, 3.6], [.9, 4.4], [.9, 5.4], [0, 5.4]];
  turned(x, y, z, stick.map(([a, b]) => [a * w, b]), brassy, brass);
  turned(x, y + 5, z, [[w * .62, 0], [w * .58, h], [w * .3, h + .5], [0, h + .1]], 0xf1e6d2, wax);
  flame(x, y + 5.6 + h, z);
}
export function flame(x, y, z, size = 1) {
  paint(0xffd890, fire);
  surface(12, 10, (q, v) => {
    const s = 1.25 * size * S(PI * v ** .6) ** .9;
    return [x + s * C(q * T), y + 6.4 * size * v, z + s * S(q * T)];
  });
  twinkle(x, y + 3 * size, z, 1.4 * size, .9);
}

function clock(x, y, z) {
  const wood = 0x5c3620, ink = 0x2b221a, dial = y + 17;
  box(x, y + 2, z, 32, 4, 12, wood, timber);
  box(x, y + 14, z, 22, 22, 9, wood, timber);
  tube(20, 4, (v) => [x - 7 * C(v * PI), y + 25 + 5 * S(v * PI), z], 4.5, wood, timber, facing);
  for (const s of [-1, 1]) {
    turned(x + s * 12.6, y + 4, z + 2, [[2, 0], [2, 2], [1.3, 3], [1.3, 17], [2, 18], [2, 20]], brassy, brass, 14);
  }
  tube(30, 8, (v) => [x + 7.6 * S(v * T), dial + 7.6 * C(v * T), z + 4.8], .8, brassy, brass, facing);
  pillow([x, dial, z + 4.6], [[7.3, 0, 0], [0, 7.3, 0], [0, 0, .5]], 1, 0xf4ecd9, 0, 28);
  for (let i = 0; i < 12; i++) {
    box(x + 5.9 * S(i * T / 12), dial + 5.9 * C(i * T / 12), z + 5.3, .7, .7, .3, ink);
  }
  rod([x, dial, z + 5.5], [x - 2.2, dial + 3.6, z + 5.5], .4, .3, ink, 0, 5);
  rod([x, dial, z + 5.6], [x + 3.6, dial + 4.4, z + 5.6], .3, .2, ink, 0, 5);
}

function nutcracker(x, y, z) {
  const coat = 0xa81a22, skin = 0xe8c09c, gilt = 0xd9ab5e, black = 0x1d1b1f;
  box(x, y + 1.5, z, 11, 3, 8, 0x2b5136);
  for (const s of [-1, 1]) {
    turned(x + s * 2.3, y + 3, z, [[2, 0], [2, 5], [1.7, 6], [1.7, 12]], black, satin, 12);
    turned(x + s * 5.4, y + 14, z, [[1.3, 0], [1.4, 9], [1.9, 11], [0, 12]], coat, satin, 12);
    ball(x + s * 5.4, y + 13.4, z, 1.4, 1.4, 1.4, skin, 0, 10);
    ball(x + s * 1.4, y + 30.5, z + 3, .5, .6, .4, 0x201810, 0, 8);
    ball(x + s * 4.6, y + 25.4, z, 2.4, 1, 2.4, gilt, brass, 12);
  }
  turned(x, y + 14.6, z, [[3.7, 0], [3.5, 5], [4.4, 11], [2, 12]], coat, satin, 18);
  for (const h of [17, 19.4, 21.8, 24]) ball(x, y + h, z + 4, .55, .55, .55, gilt, brass, 8);
  turned(x, y + 26, z, [[2.6, 0], [3.2, 2], [3.2, 7]], skin, 0, 18);
  // Beard, then a tall hat.
  pillow([x, y + 27.4, z + 2.4], [[2.2, 0, 0], [0, 2.6, 0], [0, 0, 1.4]], 1, 0xf4efe6, 0, 12);
  turned(x, y + 33, z, [[3.9, 0], [3.7, 1.2], [3.7, 9], [4.1, 10], [0, 10.4]], black, satin, 18);
  turned(x, y + 34, z, [[3.95, 0], [3.95, 1.2]], gilt, brass, 18);
}

function stocking(x, y, z, i) {
  const main = [0xa31a24, 0xe7dcc6, 0x2c5540, 0xe7dcc6, 0xa31a24][i], lean = [.05, -.04, .06, -.05, .03][i];
  const trim = main === 0xe7dcc6 ? 0xa31a24 : 0xf0e8d8;
  const path = (v) => {
    if (v < .62) return [x + lean * v * 40, y - 40 * v, z + 1.2 * S(v * 3)];
    const a = (v - .62) / .38;
    return [x + lean * 25 + 13 * a ** 1.2, y - 24.8 - 6.8 * S(a * PI * .62), z + 1.15];
  };
  const size = (v) => {
    if (v < .5) return 5.4 + .4 * S(v * 9);
    return v < .72 ? 5.8 : 5.8 * sqrt(max(.02, 1 - ((v - .72) / .285) ** 3));
  };
  tube(44, 20, path, size, main, wool, facing, (a, v) => {
    const heel = v > .55 && v < .66 && S(a) < -.1, band = v > .2 && v < .42 && abs(S(v * 58)) > .8;
    return v > .86 || heel || band ? trim : main;
  });
  // Fluffy cuff and a loop.
  for (let j = 0; j < 90; j++) {
    const a = r() * T;
    ball(x + 6.2 * C(a), y - 4.5 + 6 * r(), z + 6.2 * S(a), 1.7, 1.6, 1.7, 0xf4eee2, wool, 6);
  }
  tube(12, 5, (v) => [x - 4 + 1.8 * S(v * T), y + 5.5 - 2.6 * C(v * T), z], .4, trim, wool, facing);
}

function basket() {
  against(wall, along + 112, 34);
  const weave = 0x9a7446;
  for (let j = 0; j < 11; j++) {
    const y = 2 + j * 3, w = 20 + j * .45;
    const hoop = (v) => [w * 1.2 * C(v * T), y + .8 * S(v * T * 15 + j * PI), w * S(v * T)];
    tube(60, 6, hoop, 1.75, j % 2 ? weave : 0xb08a58, cloth);
  }
  for (const s of [-1, 1]) {
    tube(16, 6, (v) => [s * 29, 33 + 9 * S(v * PI), 7 * C(v * PI)], 1.4, weave, cloth, [1, 0, 0]);
  }
  const pile = [
    [-10, 24, .1, 5.6],
    [3, 25, -.1, 6],
    [13, 24, .2, 5.4],
    [-4, 33, .1, 5.4],
    [8, 34, -.15, 5.6],
    [0, 41, .05, 5],
  ];
  for (const [x, y, a, w] of pile) firewood([x - 3 + a * 10, y, -21], [x + 3 - a * 10, y + 2, 21], w);
}

function tools() {
  against(wall, along - 101, 44);
  const metal = 0x3a332c;
  turned(0, 0, 0, [[11, 0], [11, 1.4], [3, 3], [1, 4], [1, 66], [2.6, 69], [0, 72]], brassy, brass, 20);
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2 + .5, x = 8 * C(a), z = 8 * S(a);
    rod([0, 60, 0], [x, 60, z], .6, .6, brassy, brass, 6);
    rod([x, 60, z], [x, 14, z], .6, .6, metal, brass, 6);
    ball(x, 62, z, 1.6, 2.4, 1.6, brassy, brass, 10);
    if (i === 0) box(x, 10, z, 9, 10, 1.4, metal, brass);
    if (i === 1) {
      for (let j = 0; j < 40; j++) {
        rod([x, 16, z], [x + (r() - .5) * 7, 4, z + (r() - .5) * 7], .35, .3, 0x7c5a34, 0, 4);
      }
    }
    if (i === 2) rod([x, 14, z], [x + 4, 9, z], .6, .3, metal, brass, 6);
  }
}
