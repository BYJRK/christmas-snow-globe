place(0, 0, 0);
const baseStart = ic;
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
place(0, 0, 0);
const tableStart = ic;
box(0, -524, 0, 8200, 48, 8200, 0x60301e, 6);
for (let i = 0; i < 5; i++) {
  let a = i * T / 5 + .44, d = 632 + r() * 115;
  place(S(a) * d, -500, C(a) * d, a);
  for (let j = 0; j < 3; j++) {
    let x = j * 47 - 35, z = r() * 54 - 20, l = 17 + r() * 28;
    ball(x, l, z, l, l, l, j === 1 ? gold : 0xa0061b, 2, 26);
    rod([x, l * 1.91, z], [x, l * 2.12, z], l * .23, l * .23, gold, 2, 16);
    ball(x, l * 2.12, z, l * .23, 1.5, l * .23, gold, 2, 12);
    for (let m = 0; m < 12; m++) {
      let u = m * T / 12;
      rod(
        [x + S(u) * 5, l * 2.21 + C(u) * 5, z],
        [x + S(u + T / 12) * 5, l * 2.21 + C(u + T / 12) * 5, z],
        1,
        1,
        gold,
        2,
        5,
      );
    }
  }
  for (let j = 0; j < 6; j++) {
    let b = j * .78 + .15;
    let q = (t, k, h) => [S(b) * t + C(b) * k - 35, 6 + h, C(b) * t - S(b) * k];
    rod(q(0, 0, 0), q(177, 0, 18), 5, 1, brown);
    for (let k = 0; k < 112; k++) {
      let l = r() * 155, v = r() * T;
      rod(
        q(l, 0, l * .1),
        q(l + 25 + r() * 17, S(v) * 29, l * .1 + max(-4, C(v) * 26)),
        2.8,
        0,
        k % 2 ? 0x1b5841 : 0x103f31,
        0,
        3,
      );
    }
  }
  for (let j = 0; j < 43; j++) {
    ball(r() * 250 - 130, 1, r() * 160 - 80, 1 + r() * 3, 1, 2, snow, 1, 6);
  }
}
place(0, 0, 0);
const propsEnd = ic;
let glassStart = ic;
paint(0xffffff);
grid(96, 176, (a, b) => {
  let y = -.692 + 1.692 * b, l = sqrt(max(0, 1 - y * y)), v = [l * S(a), y, l * C(a)];
  return [mul(v, 409), v];
});
