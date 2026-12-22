import { C, S, unit } from "../core/math.js";
import { grid, ground, lathe, paint, place, snow } from "./geometry.js";

// A continuous drift with a rolled edge, sitting just inside the globe.
export function drift(a, u) {
  const fade = u ** 3 * (1 - u ** 15);
  return -12 * u * u + fade * (6 * S(a * 9 + u * 5) + 3 * C(a * 19 - u * 8) + 4 * S(a * 6)) -
    43 * u ** 20;
}

export function buildTerrain() {
  place(0, ground, 0);
  paint(snow, -1);
  grid(42, 180, (a, u) => {
    const d = 306 * u, slope = (drift(a, u + .001) - drift(a, u - .001)) / .612;
    const side = (drift(a + .002, u) - drift(a - .002, u)) / (.004 * d + .001);
    return [
      [d * S(a), drift(a, u), d * C(a)],
      unit([-slope * S(a) - side * C(a), 1, -slope * C(a) + side * S(a)]),
    ];
  });
  lathe([[284, -74], [298, -66], [306, -55]], snow, 1);
}
