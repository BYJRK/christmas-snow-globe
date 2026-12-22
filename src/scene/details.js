import { C, hypot, r, reseed, S, T, unit } from "../core/math.js";
import { ball, box, gold, grid, ground, lathe, lights, paint, pine, place, rod, snow, transform } from "./geometry.js";
import { drift } from "./terrain.js";

export function buildGift({ x, z, size: l, angle: a, color: col }) {
  place(x, ground - 9, z, a);
  box(0, l / 2, 0, l, l, l, col, 0);
  box(0, l * .93, 0, l + 4, l * .21, l + 4, col);
  box(0, l * .54, 0, l + 6, l * 1.09, 8, gold, 2);
  box(0, l * .54, 0, 8, l * 1.09, l + 6, gold, 2);
  for (let s of [-1, 1]) {
    let last;
    for (let i = 0; i <= 18; i++) {
      let a = T * i / 18,
        p = [s * (1 - C(a)) * l * .15, l * (1.11 + .1 * S(a) + .07 * (1 - C(a))), S(a) * 4];
      if (last) rod(last, p, 1.85, 1.85, gold, 2, 6);
      last = p;
    }
  }
  ball(0, l * 1.13, 0, 4, 4, 4, gold, 2);
}

export function buildLantern({ x, z }) {
  place(x, ground - 10, z, .41);
  const iron = 0x4f3423;
  lathe([[11, 0], [10, 15], [5, 21], [3, 77], [11, 79], [10, 84], [0, 84]], iron, 2, 16);
  box(0, 96, 0, 15, 23, 15, 0xffc24e, 3);
  for (let u of [-1, 1]) {
    for (let v of [-1, 1]) rod([u * 8, 82, v * 8], [u * 11, 109, v * 11], 1.5, 1.5, iron, 2);
  }
  lathe([[16, 108], [4, 121], [0, 122]], iron, 2, 8);
  ball(0, 115, 0, 13, 6, 13, snow, 1, 14);
  ball(0, 123, 0, 3, 4, 3, gold, 2);
  lights.push(...transform([0, 98, 0]), 100, 4, 3);
}

export function buildPath() {
  place(0, ground, 0);
  for (let j = 0; j < 10; j++) {
    let z = 112 + j * 15, x = -128 + 22 * S(j * .55) + j * 5;
    let seam = (j % 2 ? 9 : -7) + S(j * 77) * 3;
    for (let side of [-1, 1]) {
      let edge = side * (30 + S(j * 88) * 4), mid = x + (seam + edge) / 2;
      let w = Math.abs(edge - seam) * .475, d = hypot(mid, z);
      const y = drift(Math.atan2(mid, z), d / 306);
      paint(j % 3 === 1 ? 0x715e52 : 0x987f6c, 9);
      grid(4, 12, (a, u) => {
        let size = [.96, 1, .91, .705, 0][Math.round(u * 4)];
        let dx = size * Math.sign(S(a)) * Math.pow(Math.abs(S(a)), .61) * w,
          dz = size * Math.sign(C(a)) * Math.pow(Math.abs(C(a)), .57) * 7.1;
        return [[
          mid + dx,
          y + [-4, .8, 1.5, 2.25, 2.6][Math.round(u * 4)] - .06 * dz + .34 * C(a * 3) * size,
          z + dz,
        ], unit([S(a) * (1 - u), u * 3, C(a) * (1 - u)])];
      });
    }
    let side = j % 2 ? 1 : -1, ex = x + side * 32;
    ball(
      ex,
      drift(Math.atan2(ex, z), hypot(ex, z) / 306) - 2,
      z,
      11 + 4 * S(j * 2),
      5,
      13,
      snow,
      1,
      12,
    );
  }
}

export function buildShrubs() {
  reseed(47195430);
  for (let i = 0; i < 19; i++) {
    let a = r() * T, d = 231 + r() * 60, x = d * S(a), z = d * C(a);
    if (x < -63 && x > -203 && z > 85) continue;
    place(x, ground + drift(a, d / 306), z, a);
    for (let j = 0; j < 9; j++) {
      rod([0, 0, 0], [r() * 27 - 14, 3 + r() * 8, r() * 19 - 10], 3.6, 0, pine, 8, 5);
    }
    for (let j = 0; j < 5; j++) {
      ball(r() * 12 - 6, 6 + r() * 6, r() * 10 - 5, 3, 3, 3, 0xcc1020, 2, 8);
    }
  }
}
