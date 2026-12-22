import { reseed } from "../core/math.js";
import { ball, brown, ground, place, rod, snow } from "./geometry.js";
import { buildHat, buildScarf } from "./knitwear.js";
import { snowman } from "./layout.js";

export function buildSnowman() {
  reseed(310033856);
  place(snowman.x, ground - 6, snowman.z, snowman.angle);
  ball(0, 46, 0, 48, 52, 47, snow, 1, 52);
  ball(0, 114, 0, 36, 34, 36, snow, 1, 48);
  for (let s of [-1, 1]) {
    ball(s * 12, 118, 33.5, 4, 4.5, 3, 0x181114, 2, 20);
    ball(s * 11, 119, 36, 1.1, 1.1, 1, 0xffffff, 3);
    ball(s * 19, 110, 30, 5, 3, 1.5, 0xe98e79, 0, 16);
    rod([s * 35, 62, 0], [s * 73, 98, 3], 3.8, 1.5, brown);
    rod([s * 58, 84, 1], [s * 61, 105, 0], 2, 1, brown);
    rod([s * 62, 88, 1], [s * 80, 87, 3], 2, 1, brown);
  }
  rod([0, 110, 34], [0, 107, 58], 5.6, .8, 0xfb790c, 0, 24);
  for (let i = -3; i <= 3; i++) {
    ball(i * 4.3, 101 + i * i * .55, 33.5 - i * i * .21, 1.4, 1.4, 1.4, 0x462621, 0, 10);
  }
  for (let i of [-1, 0, 1]) ball(0, 44 + i * 17, 47 - i * i * 3, 4, 4, 4, 0x251a15, 2, 16);
  buildScarf();
  buildHat();
}
