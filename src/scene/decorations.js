// Christmas things around the globe. They are gathered into a few loose groups, each arranged by
// hand, with quiet stretches of bare table between them.
import { C, hypot, PI, r, reseed, S, T } from "../core/math.js";
import { ball, blob, bulb, gold, paint, place, tri, tube } from "./geometry.js";
import { candles, onTable, tableTop } from "./layout.js";
import {
  bauble,
  bough,
  candle,
  candyCane,
  cinnamon,
  gingerbreadMan,
  hazelnut,
  holly,
  jingleBell,
  mug,
  orangeSlice,
  parcel,
  pinecone,
  starAnise,
  woodSlice,
} from "./trimmings.js";

const crimson = 0xa5101f, wine = 0x6d0d1c, champagne = 0xe2b777, forest = 0x1c4a36, ivory = 0xefe3d0;

// Runs `build` with a helper that stands things at x (right), z (towards the viewer) around a spot.
// Angles are in degrees, anticlockwise from above.
function group(degrees, distance, seed, build) {
  reseed(seed);
  const spot = onTable(degrees, distance), facing = Math.atan2(spot.x, spot.z);
  build((x, z, turn = 0, y = 0) => {
    const c = C(facing), s = S(facing);
    place(spot.x + x * c + z * s, tableTop + y, spot.z + z * c - x * s, facing + turn * PI / 180);
  });
}

// Fir, baubles and a cone: the largest group, at the front left.
function evergreens(at) {
  at(95, 75, 158);
  bough(330, .5, 12);
  at(70, 20, 205);
  bough(300, -.45, 16);
  at(40, 60, 110);
  bough(210, .3, 10);
  at(20, 45, -28);
  bough(215, -.5, 8);
  at(-12, 40, 70);
  bauble(66, crimson, { lean: 1.05 });
  at(-124, 74, 150);
  bauble(47, champagne, {
    lean: 1.2,
    pattern: (v) => Math.abs(v) < .10 || Math.abs(Math.abs(v) - .24) < .035 ? 0xfff0d2 : champagne,
  });
  at(-78, -42, -20);
  bauble(53, forest, { matte: true, lean: .7 });
  at(66, 98, -70);
  bauble(34, ivory, { matte: true, lean: 1.4 });
  at(-26, 134, 24);
  pinecone(112, 35, 1.5);
  at(-190, 20);
  holly(52, 4);
  at(86, 30, 10);
  holly(44);
}

// Three candles on a slice of trunk.
function candlelight(at) {
  at(4, 6, 20);
  woodSlice(172, 20);
  candles.forEach(({ x, z, height, radius }, i) => {
    place(x, tableTop, z, i * 2);
    candle(height - 20, radius, [0xf1e4cd, 0x9c1420, 0xf1e4cd][i], 20);
  });
  at(120, 60, -32);
  bough(210, .6, 8);
  at(-105, 105, 200);
  bough(180, -.6, 8);
  at(62, 118, 160);
  pinecone(92, 31, 1.48, .5);
  at(-92, 26, 0, 20);
  holly(36);
  at(-60, 152, 30);
  hazelnut(16);
  at(-28, 170, 80);
  hazelnut(15);
}

function presents(at) {
  at(10, -10, 24);
  parcel([232, 104, 168], 0xb28b5e, 0x9e1622, { tied: false });
  at(26, -6, 51, 104);
  parcel([124, 66, 96], 0x24503d, 0xd8b06a);
  at(-168, 66, -18);
  parcel([112, 78, 112], ivory, 0x8d5a2e, { twine: true });
  at(-160, 62, 40, 80);
  holly(34);
  at(-60, 150, 120);
  jingleBell(24);
  at(-14, 168, 20);
  jingleBell(19);
  at(150, 118, 170);
  bough(190, .4, 6);
}

function cocoa(at) {
  at(0, -10, 28);
  mug(82, 158);
  // One cane hooked over the rim, one left on the table.
  at(0, -10, 200);
  candyCane(212, 9, (x, y) => [40 + .30 * y - x * .9, 52 + y * .93, 24 + x * .35], [.3, 0, .95]);
  at(-168, 86, -34);
  candyCane(200, 9.5, (x, y) => [y - 90, 9.5, x], [0, 1, 0]);
  // Leaning against the mug.
  at(104, 82, 26);
  gingerbreadMan((x, y, z) => [x, 5 + y * .93 + z * .36, z * .93 - y * .36]);
  at(-92, 128, 15);
  gingerbreadMan((x, y, z) => [x, 7 + z, 50 - y]);
  at(150, -40, 60);
  pinecone(104, 34, 1.46);
}

function spices(at) {
  for (const [x, z, turn, y] of [[-14, 0, 12, 0], [-6, 34, 7, 0], [-10, 17, 17, 28]]) {
    at(x, z, turn, y);
    cinnamon(228 + 14 * S(x), 17);
  }
  at(-8, 17, 12);
  tube(40, 6, (v) => [4, 24 + 25 * S(v * T), 37 * C(v * T)], 2.4, 0xb59468, 0, [1, 0, 0]);
  at(118, 78);
  orangeSlice(60, 0);
  at(76, 122);
  orangeSlice(56, 5, .12, 2.4);
  at(-116, 96);
  orangeSlice(58, 0);
  at(26, 112, 30);
  starAnise(30);
  at(-44, 104, 10);
  starAnise(26);
  at(-168, 40, 55);
  starAnise(28);
  at(150, -46, 200);
  bough(230, .5, 10);
  for (const [x, z] of [[-70, 146], [-38, 158], [-62, 176], [160, 24]]) {
    at(x, z);
    hazelnut(16 + r() * 2);
  }
}

function keepsakes(at) {
  at(80, -10, 190);
  bough(320, .4, 14);
  at(30, 30, 140);
  bough(240, -.5, 10);
  at(-50, 60, 100);
  bauble(58, champagne, { lean: .9 });
  at(56, 84, -30);
  bauble(50, crimson, {
    matte: true,
    lean: .55,
    pattern: (v, a) => Math.abs(v - .16 * S(a * 7)) < .07 || Math.abs(Math.abs(v) - .46) < .04 ? ivory : crimson,
  });
  at(-136, 10, 170);
  bauble(39, wine, { lean: 1.3 });
  at(-6, 128, 60);
  jingleBell(27);
  at(120, 60, 36);
  pinecone(120, 38, 1.5, .35);
}

function stray(at) {
  at(0, 0, 30);
  bauble(44, wine, { matte: true, lean: 1.2 });
  at(70, 34, 130);
  pinecone(88, 29, 1.46);
  at(-40, 40, 200);
  bough(170, .5, 6);
}

// A string of lights wandering between the groups.
function fairyLights() {
  reseed(90210);
  const stops = [
    [-78, 470], [-66, 730], [-38, 740], [-20, 590], [-6, 560], [6, 640], [17, 590], [24, 460], [58, 450],
    [78, 610], [70, 830], [92, 960], [116, 850], [118, 610], [140, 520], [166, 560], [176, 700], [196, 900],
    [214, 850], [217, 640], [236, 520], [254, 560],
  ].map(([degrees, distance]) => onTable(degrees, distance));
  const path = (v) => {
    const s = v * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(s)), f = s - i;
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => stops[Math.max(0, Math.min(stops.length - 1, i + k))]);
    const curve = (k) =>
      .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3);
    return [curve("x") + 7 * S(s * 9), 2.4 + 5 * S(s * 5.3) ** 2, curve("z") + 7 * C(s * 7.7)];
  };
  place(0, tableTop, 0);
  tube(720, 5, path, 1.25, 0xa8713f, 2);
  const count = 74;
  for (let i = 0; i < count; i++) {
    const [x, y, z] = path((i + .3 + .5 * r()) / count);
    bulb(x + r() * 8 - 4, y + 4, z + r() * 8 - 4, 3.6, 0);
  }
}

// Needles, berries and gold stars that have fallen near the groups.
function scatter(centers) {
  reseed(55512);
  for (let i = 0; i < 330; i++) {
    const [degrees, distance, spread] = centers[Math.floor(r() * centers.length)];
    const { x, z } = onTable(degrees, distance), a = r() * T, d = spread * (.5 + .9 * r() ** 1.6);
    const X = x + d * C(a), Z = z + d * S(a), from = hypot(X, Z);
    if (from < 392 || from > 1085) continue;
    place(X, tableTop, Z, r() * T);
    if (i % 9 === 0) ball(0, 6.5, 0, 6.8, 6.6, 6.8, 0xb0101c, -2, 12);
    else if (i % 5 === 0) {
      const size = 6 + 5 * r();
      paint(gold, 2);
      for (let j = 0; j < 10; j++) {
        const p = (k) => [S(k * PI / 5) * size * (k % 2 ? .42 : 1), .9, C(k * PI / 5) * size * (k % 2 ? .42 : 1)];
        tri(p(j), p(j + 1), [0, 2.2, 0]);
      }
    } else {
      const l = 11 + 6 * r();
      blob([0, 1.3, 0], [[l, 0, 0], [0, 1.1, 0], [0, 0, 1.3]], i % 2 ? 0x2b5a36 : 0x4a6636, 8, 5);
    }
  }
}

export function buildDecorations() {
  group(-38, 640, 1101, evergreens);
  group(40, 585, 1102, candlelight);
  group(99, 800, 1103, presents);
  group(-101, 760, 1104, cocoa);
  group(148, 740, 1105, spices);
  group(-143, 720, 1106, keepsakes);
  group(186, 640, 1107, stray);
  fairyLights();
  scatter([[-38, 640, 210], [40, 595, 190], [99, 800, 190], [-101, 760, 170], [148, 740, 200], [-143, 720, 200], [4, 640, 170]]);
}
