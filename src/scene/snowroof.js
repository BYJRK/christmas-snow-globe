import { abs, C, exp, hypot, max, min, PI, S, sqrt, unit } from "../core/math.js";
import { paint, snow, surface } from "./geometry.js";

// One blanket of snow over both sides of a pitched roof, so there is no joint at the ridge.
// `crest` is the height of its middle layer at the ridge and `round` the softness of the bend.
export function snowRoof({ half, slope, crest, round, back, front, thickness }) {
  // Cross-section from back to front: [position, height, bulge], each from -1 to 1.
  const section = [], top = 56, cap = 9;
  for (let i = 0; i <= top; i++) section.push([2 * i / top - 1, 1, 0]);
  for (let i = 1; i < cap; i++) section.push([1, C(i * PI / cap), S(i * PI / cap)]);
  for (let i = 0; i <= top; i++) section.push([1 - 2 * i / top, -1, 0]);
  for (let i = 1; i < cap; i++) section.push([-1, -C(i * PI / cap), -S(i * PI / cap)]);

  const rows = 96, middle = (back + front) / 2, reach = (front - back) / 2 - thickness;
  paint(snow, 1);
  surface(rows, section.length, (across, along) => {
    const [side, height, bulge] = section[Math.round(across * section.length)];
    const s = 2 * along - 1, z = middle + side * reach;
    // The eaves sag unevenly.
    const eave = max(0, (abs(s) - .8) / .2) ** 2;
    const sag = S(z * .13 + 3 * s) + .8 * S(z * .071 + 2 * S(z * .045) + s) + .5 * S(z * .31 + 5 * s);
    const x = Math.sign(s) * (half * abs(s) ** 1.2 + .26 * thickness * eave * sag);
    const bend = hypot(x, round), n = unit([slope * x / bend, 1, 0]);
    const edge = exp(-(((1 - abs(side)) * reach / thickness) ** 2));
    const drift = S(x * .047 + 1.7 * S(z * .031)) + S(z * .058 + 1.9 * S(x * .039 + 1)) +
      .5 * S(x * .13 + 2 * S(z * .083 + 3));
    const taper = sqrt(max(0, 1 - max(0, (abs(s) - .93) / .07) ** 2));
    const t = thickness * taper * (1 + .16 * edge + eave * (.22 + .1 * sag) + (height > 0 ? .07 * drift : 0));
    // The underside hangs straight down; following the normal, it would fold over itself at the ridge.
    const [out, up] = height > 0 ? n : [0, 1 / n[1]];
    const ripple = abs(side) * (.10 * S(x * .083 + side * 2) + .07 * S(x * .21 + 2 * S(x * .06)));
    return [
      x + out * height * t,
      crest - slope * (bend - round) + up * height * t,
      z + thickness * (bulge * min(1, taper + .2) + side * ripple),
    ];
  });
}
