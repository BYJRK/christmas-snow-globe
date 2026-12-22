import { C, reseed, S } from "../core/math.js";
import { ball, box, brown, bulb, ground, place, rod, snow } from "./geometry.js";

export function buildFence() {
  reseed(1059323712);
  for (let i = 0; i < 18; i++) {
    let a = 1.5 + i * .213;
    place(269 * S(a), ground - 17, 269 * C(a), a);
    box(0, 31, 0, 10, 63, 10, brown, 4);
    ball(0, 64, 0, 9, 6, 9, snow, 1, 8);
    if (i < 17) {
      for (let h of [23, 46]) rod([0, h, 0], [57, h, -6], 4, 4, 0x8c4924);
      rod([0, 51, 0], [57, 51, -6], 3, 3, snow, 1);
      bulb(0, 58, 6, 2.8);
    }
  }
}
