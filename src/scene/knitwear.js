import { abs, add, C, cross, max, mul, PI, r, S, sqrt, sub, T, unit } from "../core/math.js";
import { ball, paint, rod, surface } from "./geometry.js";

const wool = 0xb80c22, darkWool = 0x9c0a1c, cream = 0xf4dcb4, knit = 7;
// A band's cross-section: an ellipse with squared shoulders.
const squared = (v) => Math.sign(v) * abs(v) ** .7;

// The hat sits askew: everything above the brim leans about this point.
const pivot = [0, 134, 0], lean = -.13, nod = -.07;
function askew([x, y, z]) {
  const h = y - pivot[1];
  const X = x * C(lean) - h * S(lean), H = h * C(lean) + x * S(lean);
  return [X, pivot[1] + H * C(nod) - z * S(nod), z * C(nod) + H * S(nod)];
}
// Soft crown: gathers towards the top, slumps sideways and creases on the way.
function crown(a, v) {
  const gather = C(v * PI / 2) ** .66;
  const crease = 1 + .05 * S(2 * a + 1) * v + .045 * S(3 * a + 5 * v + 2) + .035 * v * S(7 * a - 4 * v);
  const w = 34 * gather * crease, slump = v * v;
  return askew([
    w * S(a) + 13 * slump,
    138 + 38 * S(v * PI / 2) - 5 * slump * S(a + .4) * gather + 1.6 * S(2 * a + 6 * v) * v,
    w * C(a) - 5 * slump,
  ]);
}
// Yarn stripe lying on the crown.
function stripe(height, size) {
  paint(cream, knit);
  surface(120, 8, (q, u) => {
    const a = u * T, v = height + .012 * S(3 * a + 1), p = crown(a, v);
    const out = unit(sub(p, crown(a, v + .5)));
    return add(p, [out[0] * C(q * T) * size, S(q * T) * size, out[2] * C(q * T) * size]);
  }, true);
}

export function buildHat() {
  paint(wool, knit);
  surface(40, 96, (q, v) => crown(q * T, v));
  stripe(.27, 1.5);
  stripe(.36, 1.5);

  // Turned-up brim: ribbed, and uneven in height and thickness.
  paint(darkWool, knit);
  surface(480, 16, (q, u) => {
    const a = u * T, b = q * T;
    const rib = 1 + .13 * abs(S(a * 30)) - .06;
    const tall = 8.2 + .9 * S(2 * a + 2.2) + .5 * S(5 * a);
    const thick = (4.6 + .6 * S(3 * a + .7)) * rib;
    const w = 32.6 + .9 * S(2 * a + .4) - .8 * S(b) + thick * squared(C(b));
    return askew([w * S(a), 136 + 1.1 * S(2 * a + 1.1) + .7 * S(3 * a) + tall * squared(S(b)), w * C(a)]);
  }, true);

  // Fluffy pompom.
  const [x, y, z] = add(crown(0, 1), [0, 5, 0]);
  ball(x, y, z, 9, 8.6, 9, cream, knit, 16);
  for (let i = 0; i < 210; i++) {
    const a = r() * T, h = 2 * r() - 1, w = sqrt(1 - h * h), l = 7.4 + r() * 2.4, size = 1.7 + r() * 1.3;
    ball(
      x + w * C(a) * l,
      y + h * l * .96,
      z + w * S(a) * l,
      size,
      size,
      size,
      i % 3 ? 0xfff4e2 : 0xf0dfc4,
      knit,
      7,
    );
  }
}

// One turn of the scarf around the neck. The front hangs lower and folds run along the wool.
function wrap(height, radius, phase, col) {
  paint(col, knit);
  surface(150, 22, (q, u) => {
    const a = u * T, b = q * T, front = max(0, C(a + .25)) ** 2;
    const fold = 1 + .07 * S(4 * b + 2 * S(2 * a + phase)) + .05 * S(7 * b - 3 * a);
    const tall = (6.6 + 1.1 * S(2 * a + phase) + .7 * S(5 * a + phase)) * fold;
    const thick = (5.6 + .8 * S(3 * a - phase)) * fold;
    const w = radius + 1.1 * S(2 * a - phase) + 2 * front, roll = .35 * S(a + phase);
    const out = thick * C(b), up = tall * S(b);
    const wide = w + out * C(roll) - up * S(roll);
    return [
      wide * S(a),
      height + 2.4 * S(a + phase) + 1.1 * S(3 * a + phase) - 3 * front + up * C(roll) + out * S(roll),
      wide * C(a),
    ];
  }, true);
}

// The belly is an ellipsoid; hanging cloth rests on it.
function belly(x, y) {
  const z = 47 * sqrt(max(.05, 1 - (x / 48) ** 2 - ((y - 46) / 52) ** 2));
  return [[x, y, z], unit([x / 48 ** 2, (y - 46) / 52 ** 2, z / 47 ** 2])];
}
function tail(from, to, width, bow) {
  const middle = (t) => {
    const x = from[0] + (to[0] - from[0]) * t + bow * S(t * PI), y = from[1] + (to[1] - from[1]) * t;
    const [p, n] = belly(x, y);
    return [add(p, mul(n, 2.2 + 7 * (1 - t) ** 3 + .9 * S(t * 7 + bow))), n];
  };
  const frame = (t) => {
    const [p, n] = middle(t), along = unit(sub(middle(t + .02)[0], middle(t - .02)[0]));
    return [p, n, unit(cross(along, n))];
  };
  const point = (t, b) => {
    const [p, n, side] = frame(t), w = width * (.78 + .3 * t + .05 * S(t * 11));
    const ripple = .9 * S(3 * C(b) + 5 * t);
    return add(p, add(mul(side, w * squared(C(b))), mul(n, 2.1 * squared(S(b)) + ripple)));
  };
  // Stripes near the end are part of the cloth.
  for (const [start, end, col] of [
    [0, .68, wool],
    [.68, .75, cream],
    [.75, .83, wool],
    [.83, .90, cream],
    [.90, 1, wool],
  ]) {
    paint(col, knit);
    surface(Math.ceil(40 * (end - start)), 20, (q, u) => point(start + (end - start) * u, q * T));
  }
  for (let i = 0; i < 9; i++) {
    const [p, n, side] = frame(1), k = (i / 4 - 1) * width * .98, drop = 7 + r() * 3.5;
    const root = add(p, mul(side, k));
    const tip = add(root, [r() * 3 - 1.5 + k * .12, -drop, 1.5 * r() - n[1] * 4]);
    rod(root, tip, 1.25, .7, i % 3 ? wool : darkWool, knit, 6);
  }
}

export function buildScarf() {
  wrap(83, 35, .6, darkWool);
  wrap(91.5, 32.5, 3.5, wool);
  tail([-21, 80], [-34, 45], 7.2, -1.5);
  tail([-14, 81], [-17, 31], 8, 2);

  // Knot: a soft lump with one loop of wool pulled across it.
  paint(wool, knit);
  surface(20, 28, (q, v) => {
    const a = q * T, t = v * PI, w = S(t) * (1 + .09 * S(3 * a + 2) + .06 * S(5 * a + 4 * v));
    return [-17 + 9.5 * w * C(a), 84.5 + 8.2 * w * S(a) - .5 * C(a), 38 - 7.5 * C(t)];
  });
  paint(darkWool, knit);
  surface(36, 12, (q, u) => {
    const a = (u - .5) * PI * 1.25, b = q * T, w = 8 + 2.2 * C(b);
    return [-17 + 4.4 * S(b) + 1.6 * S(a * 2), 84.5 + w * 1.12 * S(a), 37.5 + w * C(a)];
  });
}
