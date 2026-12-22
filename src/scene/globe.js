import { C, max, mul, S, sqrt } from "../core/math.js";
import { grid, paint, place } from "./geometry.js";

export function buildGlobe() {
  place(0, 0, 0);
  paint(0xffffff);
  grid(96, 176, (a, b) => {
    // Even steps in angle keep the outline round at the top.
    let y = C((1 - b) * Math.acos(-.692)), l = sqrt(max(0, 1 - y * y)), v = [l * S(a), y, l * C(a)];
    return [mul(v, 409), v];
  });
}
