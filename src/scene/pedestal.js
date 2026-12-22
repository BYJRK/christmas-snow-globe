import { C, PI, S, T } from "../core/math.js";
import { ball, gold, lathe, place, ring, rod } from "./geometry.js";

export function buildPedestal() {
  place(0, 0, 0);
  lathe(
    [
      [0, -500],
      [352, -500],
      [363, -492],
      [363, -481],
      [356, -472],
      [344, -465],
      [335, -450],
      [330, -425],
      [321, -351],
      [315, -336],
      [326, -330],
      [328, -320],
      [319, -313],
      [307, -306],
      [306, -292],
      [314, -286],
      [314, -279],
      [296, -275],
      [0, -275],
    ],
    0x71091e,
    5,
    192,
  );
  for (
    let [y, w, d] of [
      [-491, 362, 2],
      [-474, 355, 5],
      [-464, 345, 3],
      [-450, 336, 4],
      [-441, 334, 1.6],
      [-351, 322, 2],
      [-341, 320, 3],
      [-327, 327, 4],
      [-319, 326, 2],
      [-299, 307, 2],
      [-283, 313, 6],
      [-277, 308, 2],
    ]
  ) ring(y, w, d, gold, 2, 176);
  for (let i = 0; i < 20; i++) {
    let a = i * T / 20;
    place(S(a) * 330, -395, C(a) * 330, a);
    function ornament(x, y) {
      return [x, y, 1 - y * .122 - x * x / 665];
    }
    let l = i % 2 ? 22 : 32;
    for (let j = 0; j < 6; j++) {
      let b = j * PI / 3;
      let p = (u, v) => ornament(S(b) * u + C(b) * v, C(b) * u - S(b) * v);
      rod(p(0, 0), p(l, 0), 2, 1.25, gold, 2, 6);
      ball(...p(l, 0), 2.3, 2.3, 2.3, gold, 2, 6);
      for (let h of [-1, 1]) {
        for (let k of [.4, .65]) {
          rod(p(l * k, 0), p(l * (k + .23), h * l * .21), 1.35, 1, gold, 2, 5);
        }
      }
    }
    ball(0, 0, 3, 6, 6, 4, i % 2 ? gold : 0xe52a0e, 2, 12);
    for (let j of [-1, 1]) {
      let last;
      for (let k = 0; k <= 24; k++) {
        let b = k / 24 * PI * 2.4,
          l = 22 - k * .78,
          q = ornament(j * (39 + l * S(b)), j * (12 + l * C(b)));
        if (last) rod(last, q, 1.7, 1.7, gold, 2, 5);
        last = q;
      }
    }
  }
}
