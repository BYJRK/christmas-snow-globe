// A continuous drift with a rolled edge, sitting just inside the globe.
function drift(a, u) {
  const d = u * 306, fade = u ** 3 * (1 - u ** 15);
  return -12 * u * u + fade * (6 * S(a * 9 + u * 5) + 3 * C(a * 19 - u * 8) + 4 * S(a * 6)) -
    43 * u ** 20;
}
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

function fir(x, z, h, w, festive = false) {
  place(x, ground - 9, z);
  rod([0, -7, 0], [0, h, 0], 10, 1, 0x482618);
  const tiers = festive ? 8 : 7;
  for (let j = 0; j < tiers; j++) {
    const q = j / tiers,
      y = h * (.117 + q * .86),
      width = w * (1 - .94 * q),
      step = .86 * h / tiers;
    const count = Math.ceil((festive ? 22 : 15) * (1 - q * .53));
    rod([0, y - 4, 0], [0, min(h, y + step * 1.79), 0], width * .55, 1, 0x11342e, 8, 18);
    for (let i = 0; i < count; i++) {
      const a = (i + r() * .39) * T / count + j * 1.94,
        l = width * (.87 + r() * .19),
        b = l * 3.87 / count;
      const low = y - step * (.02 + r() * .28), high = min(h * .96, y + step * 1.21);
      // Curved bough, drooping outer shoots and a tapered snow cap
      function point(u, side = 0, dy = 0) {
        let d = l * (.11 + .89 * u);
        return [
          d * C(a) - side * S(a),
          high + (low - high) * u ** .84 + dy,
          d * S(a) + side * C(a),
        ];
      }
      const shade = [0x104634, 0x185640, 0x0a3d32, 0x1b5138][i % 4];
      rod(point(0), point(1), b * 1.08, 1, shade, 8, 7);
      for (let k = 0; k < 10; k++) {
        const u = .2 + k * .078, side = k % 2 ? 1 : -1;
        let p = point(u), tip = point(u + .116, side * b * (1.25 - u * .56), -b * .37);
        rod(p, tip, b * .51, .15, shade, 8, 5);
        for (let m = 0; m < 7; m++) {
          let v = r(), base = add(mul(p, 1 - v), mul(tip, v));
          let leaf = point(
            u + .12 * v + .06 + r() * .1,
            side * b * (v + .38 + r() * .55),
            -b * (.19 + r() * .86),
          );
          paint(m % 2 ? 0x287056 : 0x124734, 8);
          tri(add(base, [1.15, 0, .7]), leaf, add(base, [-1.15, 0, -.7]), [
            C(a) * .7,
            .7,
            S(a) * .7,
          ]);
        }
      }
      const end = festive ? .72 + .2 * r() : .87 + .14 * r(), phase = r() * T;
      paint(snow, 1);
      grid(9, 10, (t, v) => {
        let u = .012 + v * end;
        const size = b * (1.06 - .48 * v) * sqrt(max(.002, 1 - v ** 8)) *
          (1 + .075 * C(14 * v + phase) + .058 * S(3 * t + v * 15));
        let p = point(u, size * C(t), size * .64 * S(t) + b * (.89 - .26 * v));
        return [
          p,
          unit([
            -S(a) * C(t) + C(a) * (.65 * S(t) + v ** 9),
            1.46 * S(t),
            C(a) * C(t) + S(a) * (.65 * S(t) + v ** 9),
          ]),
        ];
      });
    }
    if (festive) {
      let prev;
      for (let k = 0; k <= 96; k++) {
        const a = k * T / 96 + j * .81, d = width * .968 + 1.7 * S(a * 6);
        let p = [C(a) * d, y + 5 + step * .191 * C(4 * a + j), S(a) * d];
        if (prev) rod(prev, p, 1.05, 1.05, gold, 2, 5);
        prev = p;
        if (k < 96 && k % 4 === 0) bulb(...p, 3.1, 1);
        if (k % 12 === 6) {
          let [x, y, z] = p, R = (8.8 + r() * 3.5) * (1 - q * .35);
          rod(p, [x, y - 6, z], 1.9, 2.6, gold, 2, 8);
          ball(x, y - 5 - R, z, R, R * 1.04, R, (k / 12 + j) % 3 < 1 ? 0xc00922 : gold, 2, 22);
        }
      }
    }
  }

  // Snow stays on the leader and forms a cap above the last whorl.
  lathe(
    [[0, h * .80], [w * .192, h * .865], [w * .18, h * .89], [w * .126, h * .94], [
      w * .095,
      h * .985,
    ], [0, h * 1.022]],
    snow,
    1,
    15,
  );
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 9; i++) {
      let a = i * T / 9 + j * 1.8, y = h * (.978 - j * .047), d = w * (.132 + .064 * j);
      rod(
        [0, y + 6, 0],
        [d * C(a), y - .064 * h + S(i * 7) * 3, d * S(a)],
        d * .396,
        2.2,
        snow,
        1,
        8,
      );
    }
  }
  if (festive) {
    const y = h + 6;
    const vertex = (j) => {
      let a = j * PI / 5, l = j % 2 ? 16 : 39;
      return [S(a) * l, y + C(a) * l, 0];
    };
    for (let face of [-1, 1]) {
      for (let i = 0; i < 10; i++) {
        paint(i % 2 ? 0xf08010 : 0xffdf62, 3);
        tri(vertex(i), vertex(i + 1), [0, y, face * 12]);
        rod(vertex(i), vertex(i + 1), 1, 1, gold, 2, 5);
      }
    }
    bulb(0, y, 0, 9, 2);
  }
}
fir(-244, -95, 316, 62);
fir(-84, -228, 254, 72);
fir(116, -213, 261, 62);
fir(241, -86, 224, 58);
fir(-248, 68, 181, 45);
fir(151, 10, 455, 126, true);
