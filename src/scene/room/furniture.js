// Seating, bookcase, sideboard, lamps, pictures and plants.
import { abs, C, hypot, max, PI, r, reseed, S, sqrt, T } from "../../core/math.js";
import { ball, box, frame, molding, paint, pillow, quad, rod, sheet, tube } from "../geometry.js";
import { bauble, mug } from "../trimmings.js";
import { flame, taper, turned } from "./hearth.js";
import { garland, poinsettia } from "./shell.js";
import {
  against,
  brass,
  cloth,
  floorLamp,
  lampshade,
  picture,
  satin,
  stand,
  tableLamp,
  timber,
  wool,
} from "./space.js";

const oak = 0x7a4c2c, walnut = 0x59351f, brassy = 0xb88a42, crimson = 0x9c1a24, cream = 0xe6dcc8;
const facing = [0, 0, 1];

// `lean` tips the top backwards when negative.
function cushion(x, y, z, w, h, d, col, e = .42, k = cloth, lean = 0) {
  const up = [0, h / 2 * C(lean), h / 2 * S(lean)], out = [0, -d / 2 * S(lean), d / 2 * C(lean)];
  pillow([x, y, z], [[w / 2, 0, 0], up, out], e, col, k, 36);
}
// A scatter cushion with drawn-out corners.
function scatterCushion(x, y, z, size, col, turn = 0, lean = -.3, shade) {
  // Patterns are stored per vertex, so they need a finer mesh.
  const n = shade ? 72 : 16;
  for (const side of [1, -1]) {
    sheet(
      n,
      n,
      (u, v) => {
        const a = u * 2 - 1, b = v * 2 - 1, puff = ((1 - a ** 4) * (1 - b ** 4)) ** .6;
        const pinch = 1 - .10 * (1 - abs(a * b));
        const X = a * size / 2 * pinch, Y = b * size / 2 * pinch, Z = side * puff * size * .19;
        const h = Y * C(lean) - Z * S(lean), out = Z * C(lean) + Y * S(lean);
        return [x + X * C(turn) + out * S(turn), y + h, z + out * C(turn) - X * S(turn)];
      },
      col,
      cloth,
      side,
      shade,
    );
  }
}

export function buildFurniture() {
  sofa();
  armchair(-132, -160, 38, 0x8a4a2a);
  sideTable(-78, -196);
  // A knitted pouffe near the hearth.
  stand(120, 92);
  pillow([0, 19, 0], [[29, 0, 0], [0, 19, 0], [0, 0, 29]], .78, 0xd6c8ab, wool, 60);
  bookcase();
  sideboard();
  plant();
  woolBasket();
  pictures();
  stand(floorLamp.x, floorLamp.z);
  turned(
    0,
    0,
    0,
    [[16, 0], [16, 1.6], [13, 3], [3, 4.6], [1.3, 7], [1.3, 60], [2.4, 62], [1.3, 64], [1.2, 146]],
    0x9c7638,
    brass,
    26,
  );
}

// Under the south window, facing the table.
function sofa() {
  reseed(711);
  against("south", -63, 62);
  const linen = 0xa9a08f, seat = 0xb1a897, piping = 0x8c8372;
  for (const x of [-94, 94]) {
    for (const z of [-34, 34]) rod([x, 0, z], [x, 13, z], 1.8, 2.8, 0x4a2e1c, timber, 12);
  }
  cushion(0, 24, 0, 204, 22, 88, linen, .22);
  cushion(0, 58, -38, 200, 60, 16, linen, .35);
  for (const s of [-1, 1]) {
    // Rolled arms.
    cushion(s * 97, 36, 2, 18, 44, 88, linen, .3);
    rod([s * 98, 57, -42], [s * 98, 57, 45], 11, 11, linen, cloth, 40);
    pillow([s * 98, 57, 45], [[11, 0, 0], [0, 11, 0], [0, 0, 2.4]], 1, linen, cloth, 40);
    tube(40, 6, (v) => [s * 98 + 11 * C(v * T), 57 + 11 * S(v * T), 45], .6, piping, cloth, facing);
  }
  for (const i of [-1, 0, 1]) {
    cushion(i * 59, 43, 6, 60, 19, 76, seat, .36);
    cushion(i * 59, 70, -24, 59, 46, 22, seat, .5, cloth, -.18);
    const squared = (t) => Math.sign(t) * abs(t) ** .36;
    const edge = (v) => [i * 59 + 29.6 * squared(C(v * T)), 50.4, 6 + 37.6 * squared(S(v * T))];
    tube(60, 5, edge, .55, piping, cloth);
  }
  function tartan(u, v) {
    const near = (t, o, w) => abs((t * 4 + o) % 1 - .5) < w;
    if (near(u, .3, .03) || near(v, .3, .03)) return 0xe0c27a;
    const bands = near(u, 0, .1) + near(v, 0, .1);
    return [crimson, 0x4e1a1c, 0x12291f][bands];
  }
  function snowflake(u, v) {
    const a = Math.atan2(v - .5, u - .5), d = hypot(u - .5, v - .5);
    const arm = Math.round(a / (PI / 3)) * PI / 3, along = d * C(a - arm), off = abs(d * S(a - arm));
    // Six arms, each with two pairs of barbs.
    const barb = [.16, .25].some((o) => along > o && along < o + .075 && abs(off - (along - o) * 1.2) < .014);
    return along < .36 && (off < .015 || barb) ? 0xf1e9da : crimson;
  }
  scatterCushion(-76, 73, -2, 44, crimson, .35, -.32, tartan);
  scatterCushion(-48, 69, 6, 36, 0xe9e0cd, .1, -.4);
  scatterCushion(74, 72, 0, 44, 0x2c5540, -.3, -.3);
  scatterCushion(45, 69, 7, 36, crimson, -.1, -.42, snowflake);
  // A knitted throw over the arm.
  const throwOver = (u, v) => {
    const s = v * 96, z = 2 + (u - .5) * 52 + 2 * S(v * 6), fold = 1.1 * S(u * 26 + v * 3);
    if (s < 30) return [84.5 + fold * .3, 38 + s * .72 + fold * .3, z];
    if (s > 58) return [111.6 + fold, 59 - (s - 58), z];
    const a = (s - 30) / 28 * PI;
    return [98 - 13.5 * C(a), 59.4 + 11 * S(a) + fold * .4, z];
  };
  sheet(44, 40, throwOver, cream, wool, -1, (u, v) => abs(v - .86) < .02 || abs(v - .8) < .012 ? crimson : cream);
  for (let i = 0; i < 30; i++) {
    const z = -23 + i * 1.76;
    rod([112, 21.5, z], [112.4 + S(i), 14, z], .5, .35, cream, wool, 4);
  }
}

function armchair(x, z, turn, leather) {
  stand(x, z, turn);
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) rod([a * 29, 0, b * 28], [a * 27, 16, b * 26], 1.6, 2.8, 0x3f2718, timber, 12);
  }
  cushion(0, 25, 0, 70, 20, 70, leather, .25, satin);
  cushion(0, 40, 4, 52, 16, 60, leather, .42, satin);
  cushion(0, 70, -32, 62, 78, 14, leather, .3, satin, -.13);
  // Buttoned back, between wings.
  sheet(
    48,
    48,
    (u, v) => {
      const dimple = abs(C(u * 5 * PI) * C(v * 6 * PI)) ** .6;
      const round = 6 * sqrt(max(0, 1 - (2 * u - 1) ** 6)) * sqrt(1 - max(0, (v - .8) / .2) ** 3);
      return [(u - .5) * 54, 40 + v * 66, -21 - 10 * v + round + 1.7 * dimple];
    },
    leather,
    satin,
  );
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 6; j++) {
      ball((i / 5 - .4) * 54, 40 + (j + .5) * 11, -14.2 - (j + .5) * 1.67, .9, .9, .7, 0x6a3520, satin, 8);
    }
  }
  for (const s of [-1, 1]) {
    cushion(s * 33, 38, 0, 13, 40, 68, leather, .3, satin);
    pillow([s * 34, 58, 1], [[8, 0, 0], [0, 6.4, 0], [0, 0, 34]], .5, leather, satin, 30);
    cushion(s * 32, 85, -22, 7, 46, 30, leather, .4, satin, -.13);
    for (let i = 0; i < 16; i++) {
      const a = i * T / 16;
      ball(s * 34 + 6.4 * C(a), 58 + 5 * S(a), 34.6, .7, .7, .6, brassy, brass, 8);
    }
  }
  const trellis = (u, v) => (abs(u - .5) + abs(v - .5)) * 9 % 1 < .28 ? crimson : cream;
  scatterCushion(0, 65, -3, 36, cream, .1, -.3, trellis);
}

function sideTable(x, z) {
  stand(x, z);
  const leg = [[15, 0], [15, 1.6], [6, 4], [2.6, 7], [2.2, 20], [3.6, 26], [2.2, 32], [2.4, 46], [8, 50]];
  turned(0, 0, 0, [...leg, [22, 51], [23, 52.4], [22.4, 54], [0, 54]], walnut, timber, 40);
  stand(x - 8, z + 7, 40, 54, .058);
  mug(82, 158);
  stand(x + 8, z - 4, 25, 54);
  book(0, 0, 0, 15, 3, 21, 0x7c1a22);
  book(1, 3, 0, 14, 2.4, 19, 0x2b4a50);
}

// Lying flat, spine to the right.
function book(x, y, z, w, h, d, col) {
  box(x, y + .25, z, w, .5, d, col, satin);
  box(x, y + h - .25, z, w, .5, d, col, satin);
  box(x + w / 2 - .3, y + h / 2, z, .6, h, d, col, satin);
  box(x - .4, y + h / 2, z, w - 1.4, h - .9, d - 1, 0xe9dfc8);
}

function bookcase() {
  reseed(9091);
  const w = 178, h = 212, d = 34, bays = 3, bay = w / bays, foot = 12;
  against("west", -128, d / 2 + 1);
  const slab = (x0, x1, y0, y1, z0, z1, col = oak) =>
    box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, col, timber);
  slab(-w / 2, w / 2, 0, h, -d / 2, -d / 2 + 1.5, 0x5f3a22);
  slab(-w / 2 - 1, w / 2 + 1, 0, foot, -d / 2, d / 2 + 1.5);
  const cornice = [[0, 0], [1, .6], [2.4, 3], [4.6, 5], [6, 8], [6, 10], [-34, 10]];
  molding(cornice, w + 6, oak, timber, [0, h - 4, d / 2]);
  for (let i = 0; i <= bays; i++) {
    const x = -w / 2 + i * bay;
    slab(x - 1.8, x + 1.8, foot, h - 4, -d / 2, d / 2);
    for (const o of [-.9, .9]) rod([x + o, foot + 4, d / 2], [x + o, h - 10, d / 2], .45, .45, oak, timber, 6);
  }
  const levels = [59, 92, 124, 155, 184];
  for (let i = 0; i < bays; i++) {
    const x = -w / 2 + (i + .5) * bay;
    for (const s of [-1, 1]) {
      const door = x + s * bay * .235;
      slab(door - bay * .225, door + bay * .225, foot + 1, 58, d / 2 - 3, d / 2 - .6);
      const panel = [[-3, -.4], [-2, .8], [0, 1.2], [1.4, 0]];
      frame(bay * .33, 32, panel, oak, timber, [door, 36, d / 2 - .6]);
      ball(x + s * 3.4, 38, d / 2 + 1, 1.2, 1.2, 1.2, brassy, brass, 12);
    }
    levels.forEach((y, j) => {
      slab(x - bay / 2 + 1.8, x + bay / 2 - 1.8, y, y + 2.4, -d / 2, d / 2 - .8);
      const tall = (levels[j + 1] ?? h - 4) - y - 3.4;
      fillShelf(x - bay / 2 + 2.6, x + bay / 2 - 2.6, y + 2.4, tall, d, i * 5 + j);
    });
  }
  garland(
    [
      [-w / 2 - 4, h + 6, d / 2 + 4],
      [-w / 4, h + 2, d / 2 + 6],
      [0, h + 7, d / 2 + 5],
      [w / 4, h + 2, d / 2 + 6],
      [w / 2 + 4, h + 6, d / 2 + 4],
    ],
    6,
    40,
  );
}

const spines = [
  0x7c1a22,
  0x24434a,
  0x2c5038,
  0xb08a4e,
  0x503020,
  0xc9b894,
  0x33395c,
  0x8a4a2a,
  0x5a2436,
  0xd8cdb4,
  0x1f2f33,
  0x9c6a34,
];
const shelvesWithKeepsakes = [1, 3, 5, 7, 10, 12, 14];
function fillShelf(left, right, y, tall, d, n) {
  const spare = shelvesWithKeepsakes.includes(n), end = spare ? left + (right - left) * .52 : right - 1;
  const anySpine = () => spines[Math.floor(r() * spines.length)];
  let x = left;
  while (x < end - 3) {
    // Either a matching set or a few odd volumes.
    const set = r() < .35, count = set ? 3 + r() * 5 : 1 + r() * 2;
    const shared = { color: anySpine(), h: tall * (.66 + .28 * r()), w: 2.2 + 2.6 * r() };
    for (let i = 0; i < count && x < end - 3; i++) {
      const { color, h, w } = set
        ? shared
        : { color: anySpine(), h: tall * (.62 + .33 * r()), w: 2 + 3 * r() };
      const lean = !set && r() < .1 ? .12 : 0, deep = 17 + 7 * r(), z = d / 2 - 3 - deep / 2 - 2 * r();
      const across = (v) => x + w / 2 + lean * h * v, face = z + deep / 2;
      box(across(.5), y + h / 2, z, w, h, deep, color, satin, -lean);
      // Rounded spine with gilt bands and a label.
      pillow(
        [across(.5), y + h / 2, face],
        [[w / 2 * C(lean), -w / 2 * S(lean), 0], [h / 2 * S(lean), h / 2 * C(lean), 0], [0, 0, .9]],
        .3,
        color,
        satin,
        12,
      );
      for (const v of [.12, .2, .82]) {
        box(across(v), y + h * v, face + .5, w * .92, .5, 1, 0xd9b56a, brass, -lean);
      }
      if (w > 3) {
        const label = r() < .5 ? 0xe6d9b8 : 0x2a1a14;
        box(across(.62), y + h * .62, face + .5, w * .74, h * .15, .9, label, 0, -lean);
      }
      x += w + .15 + lean * h;
    }
  }
  if (spare) keepsake((end + right) / 2, y, n % 5);
}
function keepsake(x, y, kind) {
  const z = 4;
  if (kind === 0) {
    const vase = [[4, 0], [5, 1], [8, 8], [8.4, 12], [5, 18], [3, 21], [3.6, 23], [2.6, 23]];
    turned(x, y, z, vase, 0x3f6a72, satin);
  } else if (kind === 1) {
    // A globe on a stand.
    ball(x, y + 12.5, z, 8, 8, 8, 0x4a7b8c, satin, 24);
    const arc = (v) => [x + 9 * C(v * 3.9 - 1.2), y + 12.5 + 9 * S(v * 3.9 - 1.2), z];
    tube(24, 6, arc, .5, brassy, brass, facing);
    turned(x, y, z, [[5.4, 0], [5, 1], [1, 2.4], [1, 4]], brassy, brass, 20);
  } else if (kind === 2) {
    for (const [o, h] of [[-6, 9], [0, 13], [6, 7]]) taper(x + o, y, z, h, 2.4);
  } else if (kind === 3) {
    frame(12, 15, [[0, 0], [0, 1.2], [2, 1.6], [2.4, 0]], brassy, brass, [x, y + 10, z]);
    paint(0xcbbf9f);
    const [l, m, b, t] = [x - 6, x + 6, y + 2.5, y + 17.5];
    quad([l, b, z + .2], [m, b, z + .2], [m, t, z + .2], [l, t, z + .2], facing);
  } else {
    for (let i = 0; i < 4; i++) book(x, y + i * 3.2, z - 2, 17 - i, 3, 13, spines[(2 + i * 5) % 12]);
    ball(x, y + 16.8, z - 2, 4, 4, 4, 0xa31422, brass, 20);
  }
}

const sideboardSpot = { along: 34, depth: 42 };
function sideboard() {
  reseed(3307);
  const { along, depth: d } = sideboardSpot, w = 132, h = 82;
  against("west", along, d / 2 + 2);
  box(0, 47, 0, w, 62, d, walnut, timber);
  molding([[0, 0], [1.6, 0], [2.4, 1.4], [2.4, 3], [1.4, 4], [-46, 4]], w + 6, walnut, timber, [0, 78, d / 2]);
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      rod([a * (w / 2 - 6), 0, b * 15], [a * (w / 2 - 8), 17, b * 14], 1.5, 3, walnut, timber, 12);
    }
  }
  for (const i of [-1, 0, 1]) {
    const x = i * 43;
    frame(35, 34, [[-3.4, .2], [-2, 1.4], [0, 1.6], [1.6, 0]], walnut, timber, [x, 38, d / 2]);
    frame(38, 9, [[-1, .2], [0, 1.2], [1.2, 0]], walnut, timber, [x, 69, d / 2]);
    ball(x - (i || .3) * 12, 38, d / 2 + 2, 1.3, 1.3, 1.3, brassy, brass, 12);
    ball(x, 69, d / 2 + 2, 1.2, 1.2, 1.2, brassy, brass, 12);
  }
  // Runner, lamp, flowers and a tray of candles.
  const hem = (u, v) => abs(v - .5) > .4 || abs(u - .5) > .47 ? crimson : 0xe9e0cd;
  sheet(20, 60, (u, v) => [(u - .5) * 104, h + .5, (v - .5) * 30], cream, cloth, -1, hem);
  const x = tableLamp.along - along;
  const base = [[8, 0], [8, 1.6], [5, 3], [7, 7], [10, 13], [10.4, 17], [8, 23], [4, 28], [2.4, 30], [1, 31], [1, 37]];
  turned(x, h, 0, base, 0x2f5f63, satin, 36);
  turned(x, h + 1.7, 0, [[8.1, 0], [8.1, 1]], brassy, brass, 30);
  poinsettia(-46, h, 0, 1.15);
  turned(-8, h, 2, [[15, 0], [15.6, 1.6], [14.6, 1], [0, 1]], brassy, brass, 40);
  for (const [a, b, s] of [[-14, 3, 1], [-4, -3, 1.4], [-4, 9, .7]]) {
    turned(a, h + 1, b, [[3.6, 0], [3.6, 9 * s], [3, 9 * s + .4], [0, 9 * s - .6]], 0xf0e4cc, -3, 20);
    flame(a, h + 1.4 + 9 * s, b);
  }
  against("west", along + 14, d / 2 + 10, h + 1, .2);
  bauble(20, 0xa31422);
}

// The shader paints the canvas. The colour says where on it a point lies.
function painting(x, y, w, h, n, col = 0xa67a3a, k = brass) {
  frame(w, h, [[0, .6], [1, 1.6], [2.4, 1.4], [4, 3.2], [6, 3.8], [7.6, 2.8], [8, 0]], col, k, [x, y, 0]);
  const place = (u, v) => Math.round(u * 255) << 16 | Math.round(v * 255) << 8;
  sheet(17, 17, (u, v) => [x + (u - .5) * w, y + (v - .5) * h, .7], 0, picture + n, 1, place);
}
function pictures() {
  const dark = 0x4a2e1c;
  against("west", sideboardSpot.along);
  painting(0, 158, 92, 60, 0);
  against("north", -150);
  painting(0, 160, 62, 46, 1);
  against("south", 128);
  painting(-28, 158, 44, 58, 2);
  painting(26, 174, 36, 26, 1, dark, timber);
  painting(26, 136, 36, 26, 0, dark, timber);
  against("east", 160);
  painting(0, 158, 58, 44, 1);
}

// A rubber plant in the south-east corner.
function plant() {
  reseed(1212);
  stand(214, 210);
  turned(0, 0, 0, [[15, 0], [17, 3], [20, 26], [21, 31], [19, 31], [18.6, 28], [0, 28]], 0xd9d0bf, satin, 36);
  for (let j = 0; j < 4; j++) {
    const a = j * 1.7, lean = 1.3 * (12 + 5 * j), top = 120 + 18 * (j % 3);
    const stem = (v) => [lean * v * C(a), 28 + (top - 28) * v, lean * v * S(a)];
    tube(12, 6, stem, (v) => 1.3 - .7 * v, 0x5f4a30, 0, [1, 0, 0]);
    for (let i = 0; i < 15; i++) {
      const v = .22 + .78 * i / 14, [x, y, z] = stem(v), b = i * 2.4 + j;
      const l = 27 * (1 - .25 * v), lift = .25 + .9 * v;
      for (const side of [1, -1]) {
        sheet(
          9,
          4,
          (u, t) => {
            const w = l * .27 * S(PI * t ** .8) * (u * 2 - 1), o = 2 + l * t;
            const h = l * (lift * t - .7 * t * t) + abs(w) * .3;
            return [x + C(b) * o - S(b) * w, y + h, z + S(b) * o + C(b) * w];
          },
          i % 3 ? 0x2c5a38 : 0x3d6e44,
          satin,
          side,
        );
      }
    }
  }
}

function woolBasket() {
  stand(-66, -142);
  for (let j = 0; j < 7; j++) {
    const w = 15 + j * .6, hoop = (v) => [w * C(v * T), 2 + j * 3, w * S(v * T)];
    tube(48, 6, hoop, 1.8, j % 2 ? 0xa98252 : 0xc09a68, cloth);
  }
  for (const [x, z, y, col] of [[-6, 2, 20, crimson], [6, -4, 21, cream], [2, 8, 21, 0x2c5540]]) {
    ball(x, y, z, 7.6, 7.6, 7.6, col, wool, 22);
    for (let i = 0; i < 5; i++) {
      const b = i * .6;
      const thread = (v) => [x + 7.7 * C(v * T) * C(b), y + 7.7 * S(v * T), z + 7.7 * C(v * T) * S(b)];
      tube(28, 5, thread, .45, col, wool, [S(b), .01, -C(b)]);
    }
  }
}

// Lampshades glow and let light through, so they are kept out of the shadows.
export function buildShades() {
  against("west", tableLamp.along, sideboardSpot.depth / 2 + 2);
  shade(113, 21, 25);
  stand(floorLamp.x, floorLamp.z);
  shade(142, 26, 30);
}
function shade(y, width, height) {
  for (const side of [1, -1]) {
    sheet(
      8,
      220,
      (u, v) => {
        const a = u * T, w = width * (1 - .34 * v) * (1 + .022 * S(a * 55));
        return [w * C(a), y + height * v, w * S(a)];
      },
      0xffe0ae,
      lampshade,
      side,
    );
  }
  for (const [h, w] of [[0, width * 1.02], [height, width * .68]]) {
    tube(40, 6, (v) => [w * C(v * T), y + h, w * S(v * T)], .5, 0xc7a468, satin);
  }
}
