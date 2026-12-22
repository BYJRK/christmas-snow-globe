export const { sin: S, cos: C, PI, sqrt, abs, min, max, hypot, exp } = Math, T = PI * 2;

export const createRandom = (seed) => () =>
  ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
// Shared by the scene builders. Each object reseeds it, so editing one never reshuffles the others.
export let r = createRandom(143);
export function reseed(seed) {
  r = createRandom(seed);
}

export const add = (a, b) => a.map((x, i) => x + b[i]),
  sub = (a, b) => a.map((x, i) => x - b[i]),
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  mul = (a, k) => a.map((x) => x * k),
  unit = (a) => mul(a, 1 / (hypot(...a) || 1)),
  cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];
export const rot = ([x, y, z], a) => [x * C(a) + z * S(a), y, z * C(a) - x * S(a)];
