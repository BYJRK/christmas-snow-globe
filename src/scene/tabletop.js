import { C, max, min, PI, S, sqrt, T } from "../core/math.js";
import { ball, box, lathe, paint, place, surface } from "./geometry.js";
import { tableRadius as r, tableTop as y } from "./layout.js";
import { cm, floor } from "./room/space.js";

const legs = -4, rugTop = (floor + 1.2) * cm;

// A round table with a softly rounded rim.
export function buildTabletop() {
  place(0, 0, 0);
  lathe(
    [
      [0, y],
      [r - 26, y],
      [r - 12, y - 3],
      [r - 3, y - 11],
      [r, y - 24],
      [r - 3, y - 40],
      [r - 14, y - 52],
      [r - 34, y - 58],
      [0, y - 58],
    ],
    0x60301e,
    6,
    256,
  );
}

// Under the top: an apron, a turned column and four curved feet standing on the rug.
export function buildTableBase() {
  const under = y - 58;
  place(0, 0, 0, .35);
  lathe([[996, under], [996, under - 74], [1002, under - 80], [1002, under - 90], [990, under - 97], [964, under - 97], [964, under]], 0, legs, 192);
  box(0, under - 32, 0, 1900, 64, 120, 0, legs);
  box(0, under - 32, 0, 120, 64, 1900, 0, legs);

  // Radius and depth below the top.
  const column = [
    [190, 60], [190, 92], [168, 104], [120, 116], [98, 140], [88, 186], [96, 236], [124, 300], [146, 380], [148, 450],
    [126, 540], [98, 620], [86, 700], [86, 742], [104, 758], [116, 776], [116, 792], [102, 808], [90, 826], [98, 862],
    [128, 892], [138, 930], [138, 1090], [126, 1160], [92, 1200], [40, 1224], [1, 1232],
  ];
  paint(0, legs);
  surface(200, 72, (q, v) => {
    const s = v * (column.length - 1), i = min(column.length - 2, Math.floor(s)), f = s - i;
    const [w, d] = column[i].map((from, k) => from + (column[i + 1][k] - from) * f);
    return [w * C(q * T), under - d, w * S(q * T)];
  });

  const top = under - 985, foot = rugTop + 34;
  for (let i = 0; i < 4; i++) {
    place(0, 0, 0, .35 + PI / 4 + i * PI / 2);
    paint(0, legs);
    surface(56, 24, (q, v) => {
      const bend = v * v * (3 - 2 * v), round = sqrt(max(0, 1 - max(0, (v - .9) / .1) ** 2));
      const middle = top + (foot - top) * (.25 * v + .75 * bend) + 74 * S(PI * v) * (1 - v);
      const tall = (92 - 62 * v ** .7) * round, wide = (50 - 20 * v) * round;
      return [80 + 590 * v, middle + tall * S(q * T), wide * C(q * T)];
    });
    ball(650, foot - 2, 0, 46, 32, 38, 0, legs, 24);
  }
}
