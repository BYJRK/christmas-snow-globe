// Things to decorate the table with. Each stands on y = 0 at the origin set by `place`.
import { abs, add, C, cross, max, min, mul, PI, r, S, sub, T, unit } from "../core/math.js";
import { ball, blob, box, gold, grid, lathe, lights, paint, rod, strip, surface, transform, tri, tube } from "./geometry.js";

const metal = 2, foliage = 8, glaze = -2, wax = -3;
const blend = (a, b, k) =>
  [16, 8, 0].reduce((sum, bit) => {
    const from = a >> bit & 255, to = b >> bit & 255;
    return sum | Math.round(from + (to - from) * max(0, min(1, k))) << bit;
  }, 0);
const lerp = (a, b, k) => add(mul(a, 1 - k), mul(b, k));

// A cut fir branch lying along +x, curving sideways by `bend` radians.
export function bough(length, bend = 0, lift = 0) {
  const greens = [0x2b5a36, 0x1f4b30, 0x39693f, 0x24523a];
  const stem = (v) => [
    length * v * C(bend * v * .5),
    8 + lift * S(v * PI * .8) + 5 * S(v * 7),
    length * v * S(bend * v * .5),
  ];
  tube(16, 6, stem, (v) => 5.2 - 4 * v, 0x5a3a22);
  function needles(from, to, size, count) {
    const along = unit(sub(to, from)), side = unit(cross(along, [0, 1, 0])), up = cross(side, along);
    for (let i = 0; i < count; i++) {
      const v = (i + r()) / count, base = lerp(from, to, v), turn = r() * T;
      const lateral = C(turn), rise = S(turn) > 0 ? S(turn) * .8 : S(turn) * .3;
      const radial = unit(add(mul(side, lateral), mul(up, rise + .12)));
      const reach = size * (.72 + .4 * r()) * (1 - .35 * v ** 4);
      const tip = add(base, mul(unit(add(mul(along, .75 + .7 * v ** 3), radial)), reach));
      tip[1] = max(1.5, tip[1]);
      const wide = mul(unit(cross(sub(tip, base), radial)), 1.55), middle = lerp(base, tip, .45);
      paint(greens[Math.floor(r() * 4)], foliage);
      for (const s of [1, -1]) {
        tri(base, add(middle, mul(wide, s)), tip, unit(add(add(radial, [0, .5, 0]), mul(wide, s * .35))));
      }
    }
  }
  const twigs = Math.round(length / 21);
  for (let i = 0; i < twigs; i++) {
    const v = .1 + .84 * i / twigs, from = stem(v), next = sub(stem(v + .03), from);
    const heading = Math.atan2(next[2], next[0]) + (i % 2 ? 1 : -1) * (.62 + .3 * r());
    const reach = length * .40 * (1 - .74 * v) * (.75 + .45 * r());
    const to = add(from, [reach * C(heading), lift * .1 + 7 * r() - 3, reach * S(heading)]);
    to[1] = max(5, to[1]);
    rod(from, to, 2.4, .8, 0x5f4027, 0, 5);
    needles(from, to, 31, Math.round(reach * .72) + 12);
  }
  needles(stem(.03), stem(.5), 31, Math.round(length * .3));
  needles(stem(.5), stem(1), 31, Math.round(length * .36));
}

// Lies on its side when `lean` is near PI / 2; stands on its base at 0.
export function pinecone(length, radius, lean = 1.45, frost = 0) {
  const axis = [S(lean), C(lean), 0], e = [-C(lean), S(lean), 0], f = [0, 0, 1];
  const low = [0, 0, 0].map((_, i) => i === 1 ? S(lean) * radius * .86 + C(lean) * 4 : 0);
  blob(add(low, mul(axis, length * .5)), [mul(axis, length * .46), mul(e, radius * .55), mul(f, radius * .55)], 0x3c2414, 0, 12);
  const scales = 104;
  for (let i = 0; i < scales; i++) {
    const v = (i + .5) / scales, a = i * 2.39996;
    const out = add(mul(e, C(a)), mul(f, S(a))), w = radius * S(PI * (.16 + .79 * v)) ** .75;
    const point = unit(add(mul(out, 1 - .5 * v), mul(axis, .28 + .8 * v)));
    const across = cross(axis, out), flat = cross(point, across), size = radius * (.42 - .18 * v);
    const center = add(add(low, mul(axis, length * (.05 + .9 * v))), mul(out, w * .66));
    const tone = blend(0x6d4529, 0x8a5c37, r());
    blob(center, [mul(point, size), mul(flat, size * .2), mul(across, size * .72)], tone, 0, 8, (u) =>
      u > .55 ? (frost && r() < frost ? 0xeee9df : blend(tone, 0xc79c6b, .75)) : tone);
  }
}

// `lean` tips the cap towards +x. The pattern is a colour by latitude, -1 to 1.
export function bauble(size, color, { matte = false, lean = 1, y = 0, pattern } = {}) {
  const cap = [S(lean), C(lean), 0], e = [C(lean), -S(lean), 0], f = [0, 0, 1], center = [0, size + y, 0];
  blob(center, [mul(e, size), mul(cap, size), mul(f, size)], color, matte ? glaze : metal, pattern ? 72 : 40,
    pattern && ((u, v, w) => pattern(v, Math.atan2(w, u))));
  const on = (d) => add(center, mul(cap, size * d));
  rod(on(.96), on(1.13), size * .20, size * .19, gold, metal, 18);
  rod(on(1.13), on(1.131), size * .19, .1, gold, metal, 18);
  const loop = on(1.24);
  tube(20, 6, (v) => add(loop, add(mul(cap, size * .11 * C(v * T)), mul(f, size * .11 * S(v * T)))), size * .022, gold, metal, e);
}

export function candle(height, radius, color, base = 0) {
  const phase = r() * T;
  // The rim has melted unevenly around a shallow pool.
  const rim = (a) => height + 3.2 * S(2 * a + phase) + 2.1 * S(3 * a + 2 * phase);
  paint(color, wax);
  surface(30, 44, (q, v) => {
    const a = q * T, top = rim(a) + base;
    const [w, y] = v < .8
      ? [1, base + (top - base) * v / .8]
      : [[1, 0], [.97, 3], [.90, 3.6], [.82, 1], [.76, -5], [.4, -8], [0, -8]].map(([w, d]) => [w, top + d])[Math.round((v - .8) * 30)];
    const lump = 1 + .012 * S(3 * a + y * .05) + .008 * S(5 * a - y * .09);
    return [w * radius * lump * C(a), y, w * radius * lump * S(a)];
  });
  for (let i = 0; i < 6; i++) {
    const a = phase + i * 1.15 + r() * .6, drop = height * (.12 + .42 * r()), w = 3 + 2.4 * r();
    const x = C(a) * radius, z = S(a) * radius, top = base + rim(a);
    tube(10, 8, (v) => [x, top - 1 - drop * v, z], (v) => w * (v > .8 ? 1.25 : .62 + .4 * v) * (v > .97 ? .3 : 1), color, wax, [C(a), 0, S(a)]);
  }
  const y = base + height - 8;
  tube(8, 6, (v) => [3 * v * v, y + 22 * v, 0], 1.5, 0x2a1d17, 0, [0, 0, 1]);
  const glow = 3010 + Math.floor(r() * 600);
  paint(0xffe3a0, glow);
  surface(18, 16, (q, v) => {
    const w = 8.2 * S(PI * v ** .62) ** .9 * (1 - .25 * v);
    return [3 + w * C(q * T) + 2 * v * v, y + 12 + 44 * v, w * S(q * T)];
  });
  lights.push(...transform([3, y + 32, 0]), 150, phase, 3);
}

// A slice of trunk with its bark on.
export function woodSlice(radius, height) {
  const edge = (a) => radius * (1 + .035 * S(2 * a + 1) + .02 * S(5 * a) + .012 * S(11 * a));
  paint(0x4a3323, 0);
  grid(4, 90, (a, v) => {
    const w = edge(a) * (1 + .018 * S(23 * a + v * 9)) - (v === 1 ? 3 : 0);
    return [[w * C(a), height * v, w * S(a)], unit([C(a), v === 1 ? .8 : .1, S(a)])];
  });
  grid(44, 90, (a, v) => {
    const w = (edge(a) - 3) * v, ring = S(v * 58 + .7 * S(3 * a) + S(v * 13)), crack = abs(S(a / 2 - .4)) < .012 && v > .15;
    paint(v > .96 ? 0x4a3323 : crack ? 0x5d4029 : blend(0xc79a68, 0x9c6e43, .5 + .4 * ring + .35 * (v < .3)), 0);
    return [[w * C(a), height, w * S(a)], [0, 1, 0]];
  });
}

function bow(y, size, color, wide) {
  for (const [turn, reach] of [[.35, 1], [PI + .2, 1], [-.75, .8], [PI - .8, .82]]) {
    const out = [C(turn), 0, S(turn)], across = [-S(turn), 0, C(turn)];
    const loop = (v) => {
      const a = v * T;
      return add(mul(out, size * reach * (1 - C(a)) * .5), [0, y + size * .1 + size * (.27 * S(a) * (1 - .4 * C(a)) + .17 * (1 - C(a))), 0]);
    };
    strip(26, loop, (v) => add(mul(across, wide * (.45 + .6 * S(v * PI))), [0, wide * .12 * S(v * T), 0]), color, glaze, -1);
  }
  for (const turn of [1.25, -1.75]) {
    const out = [C(turn), 0, S(turn)];
    strip(16, (v) => add(mul(out, size * 1.15 * v), [0, y + 2 + size * .12 * abs(S(v * 6)) * (1 - v), 0]),
      () => [-S(turn) * wide * .9, 0, C(turn) * wide * .9], color, glaze);
  }
  ball(0, y + size * .12, 0, wide * .5, wide * .38, wide * .5, color, glaze, 14);
}
export function parcel([w, h, d], paper, ribbon, { twine = false, tied = true } = {}) {
  box(0, h / 2, 0, w, h, d, paper);
  if (twine) {
    for (const o of [-4, 4]) {
      for (const [x, z] of [[w / 2 + 1.5, 0], [0, d / 2 + 1.5]]) {
        const side = (s, k) => x ? [s * x, k, o] : [o, k, s * z];
        rod(side(-1, h + 1.5), side(1, h + 1.5), 2, 2, ribbon, 0, 6);
        for (const s of [-1, 1]) rod(side(s, 0), side(s, h + 1.5), 2, 2, ribbon, 0, 6);
      }
    }
    return;
  }
  const wide = min(w, d) * .14;
  box(0, h / 2 + .8, 0, w + 3, h + 1.6, wide, ribbon, glaze);
  box(0, h / 2 + .8, 0, wide, h + 1.6, d + 3, ribbon, glaze);
  if (tied) bow(h, min(w, d) * .42, ribbon, wide * 1.1);
}

export function mug(radius, height) {
  const white = 0xf0e6d6, red = 0xa51a20, w = radius;
  lathe([[0, 0], [w * .80, 0], [w * .86, 3], [w * .93, 12], [w * .97, height * .22]], red, glaze, 72);
  lathe([[w * .97, height * .22], [w * .985, height * .24], [w * 1., height * .72], [w, height * .74]], white, glaze, 72);
  lathe([[w, height * .74], [w * 1.01, height * .97], [w * .99, height], [w * .95, height], [w * .92, height * .96], [w * .90, height * .8]], red, glaze, 72);
  lathe([[w * .91, height * .84], [0, height * .84]], 0x4b2817, glaze, 48);
  // Little fir trees around the white band.
  for (let i = 0; i < 9; i++) {
    const a = i * T / 9, on = (o, y) => [w * 1.004 * S(a + o), height * y, w * 1.004 * C(a + o)];
    paint(i % 3 ? 0x2d6142 : red, glaze);
    for (const [low, high, wide] of [[.32, .48, .15], [.41, .57, .12], [.50, .66, .085]]) {
      for (const s of [-1, 1]) tri(on(0, low), on(s * wide, low), on(0, high), [S(a), 0, C(a)]);
    }
  }
  tube(24, 12, (v) => [w * .93 + w * .55 * S(v * PI), height * (.5 + .29 * C(v * PI)), 0], (v) => 8.5 + 2 * abs(C(v * PI)), red, glaze, [0, 0, 1]);
  for (const [x, z, a, k] of [[-.35, .3, .4, 1], [.2, .42, 1.2, .9], [-.1, -.2, 2.2, 1.05], [.42, -.12, .1, .85], [-.52, -.28, 1.7, .9], [.12, .08, .9, .8]]) {
    const size = w * .22 * k;
    blob([x * w, height * .84 + size * .55, z * w], [[size * C(a), size * .25, size * S(a)], [-size * .25, size * .9, 0], [-size * S(a), 0, size * C(a)]], 0xfaf1e4, 0, 14);
  }
}

// `at` maps the cane's own plane, x across the hook and y up the stick, into the scene.
export function candyCane(length, radius, at, up) {
  const hook = length * .17, straight = length - hook, bent = hook * PI * 1.08, all = straight + bent;
  const path = (v) => {
    const s = v * all, a = (s - straight) / hook;
    return at(...(s < straight ? [0, s] : [hook - hook * C(a), straight + hook * S(a)]));
  };
  const size = (v) => radius * min(1, .3 + 46 * min(v, 1 - v));
  tube(190, 24, path, size, 0xf6ede2, glaze, up, (a, v) => {
    const twist = ((a / T + v * all / (radius * 5.4)) % 1 + 1) % 1;
    return twist < .40 || (twist > .60 && twist < .68) ? 0xbb1420 : 0xf6ede2;
  });
}

export function gingerbreadMan(at) {
  const [o, x, y, z] = [at(0, 0, 0), at(1, 0, 0), at(0, 1, 0), at(0, 0, 1)];
  const [X, Y, Z] = [x, y, z].map((v) => sub(v, o));
  const part = (px, py, w, h, a = 0) =>
    blob(at(px, py, 0), [add(mul(X, w * C(a)), mul(Y, w * S(a))), add(mul(X, -h * S(a)), mul(Y, h * C(a))), mul(Z, 6.5)], 0x9a5a2b, 0, 26);
  part(0, 96, 25, 25);
  part(0, 52, 23, 33);
  for (const s of [-1, 1]) {
    part(s * 31, 64, 24, 12, s * .28);
    part(s * 14, 21, 12.5, 26, s * .2);
    ball(...at(s * 9, 101, 6.2), 2.6, 2.6, 2.6, 0xfff3e0, glaze, 8);
    for (const [px, py, a] of [[s * 46, 68, s * .28 + PI / 2], [s * 19, 5, s * .2]]) {
      tube(20, 5, (v) => at(px + C(a) * (v - .5) * 19 - S(a) * 2.4 * S(v * 16), py + S(a) * (v - .5) * 19 + C(a) * 2.4 * S(v * 16), 4.6), 1.5, 0xfff3e0, glaze, Z);
    }
  }
  tube(12, 5, (v) => at(-9 + 18 * v, 91 - 5 * S(v * PI), 6), 1.4, 0xfff3e0, glaze, Z);
  for (const py of [66, 53, 40]) ball(...at(0, py, 6.8), 3.4, 3.4, 3.4, py === 53 ? 0x2f6b42 : 0xb3151f, glaze, 10);
}

export function cinnamon(length, radius) {
  // Bark curled inwards from both sides.
  for (const s of [-1, 1]) {
    for (const inner of [0, 1]) {
      paint(inner ? 0x5f3318 : 0x94552b, 0);
      grid(6, 40, (a, v) => {
        const turn = a * 1.55, w = radius * (1 - .11 * turn / T * 3.2) * .56 - inner * 1.6;
        const x = s * (radius * .52 - w * C(turn)), y = radius * .56 + w * S(turn) * .98;
        return [[(v - .5) * length + 3 * S(turn * 2 + s), y, x], unit([0, S(turn), -s * C(turn)])];
      });
    }
  }
}
export function orangeSlice(size, y, slant = 0, turn = 0) {
  paint(0xd9781e, glaze);
  const lift = (x, z) => y + slant * (x * C(turn) + z * S(turn)) + 1.8 * S(3 * Math.atan2(z, x) + turn) * (x * x + z * z) / size ** 2;
  grid(18, 110, (a, v) => {
    const w = size * min(1, v * 1.12), x = w * C(a), z = w * S(a), rim = v > .89;
    const segment = abs(S(a * 5)), pith = v < .13 || (v > .75 && v < .84) || segment < .13 * (1.4 - v);
    paint(v >= .84 ? 0xc55f14 : pith ? 0xf0cf96 : blend(0xdb7a1c, 0xb9530f, .5 + .5 * S(a * 31 + v * 9)), glaze);
    return [[x, lift(x, z) + (rim ? 5 * (1 - (v - .89) / .11) : 5), z], rim ? unit([C(a), .5, S(a)]) : [0, 1, 0]];
  });
}
export function starAnise(size, y = 0) {
  for (let i = 0; i < 8; i++) {
    const a = i * T / 8 + .1 * S(i * 5), l = size * (.92 + .14 * S(i * 3)), out = [C(a), .12, S(a)], side = [-S(a), 0, C(a)];
    blob([out[0] * l * .52, y + 5, out[2] * l * .52], [mul(out, l * .5), [0, 4.6, 0], mul(side, size * .17)], 0x6b3a1e, 0, 10);
    blob([out[0] * l * .56, y + 8.6, out[2] * l * .56], [mul(out, l * .16), [0, 2.4, 0], mul(side, size * .075)], 0xa8602c, glaze, 8);
  }
}
export function hazelnut(size) {
  const a = r() * T, cap = unit([C(a), .5, S(a)]), e = unit(cross(cap, [0, 1, 0])), f = cross(cap, e);
  blob([0, size * .92, 0], [mul(cap, size * 1.08), mul(e, size), mul(f, size)], 0x9a5c2c, glaze, 18, (u) => u < -.62 ? 0xc9a273 : 0x9a5c2c);
}
// Holly: a few stiff leaves around berries.
export function holly(size, leaves = 3) {
  for (let i = 0; i < leaves; i++) {
    const a = i * T / leaves + r() * .5, l = size * (.9 + .25 * r()), out = [C(a), 0, S(a)], side = [-S(a), 0, C(a)];
    const edge = (v) => l * .30 * S(PI * v ** .8) * (1 + .30 * abs(S(v * PI * 3.5)) - .16);
    const rib = (v) => add(mul(out, l * v), [0, 8 + l * .16 * S(v * PI) - 4 * v, 0]);
    paint(i % 2 ? 0x1f5a35 : 0x2a6b3f, glaze);
    for (const s of [-1, 1]) {
      grid(14, 1, (b, v) => {
        const w = b ? edge(v) : 0;
        return [add(rib(v), add(mul(side, s * w), [0, w * .28, 0])), unit(add([0, 1, 0], mul(side, -s * .35)))];
      });
    }
  }
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7, d = i ? 9.5 : 0;
    ball(d * C(a), 11 + (i ? 0 : 5), d * S(a), 7.6, 7.4, 7.6, 0xb0101c, glaze, 14);
  }
}
export function jingleBell(size) {
  ball(0, size, 0, size, size * .96, size, gold, metal, 30);
  tube(30, 6, (v) => [size * 1.0 * C(v * T), size, size * 1.0 * S(v * T)], size * .06, gold, metal);
  const slot = 0x2a160a;
  for (const a of [.4, .4 + PI / 2]) {
    tube(18, 6, (v) => {
      const b = PI * (.12 + .76 * v);
      return [size * C(b) * C(a), size + size * .965 * S(b), size * C(b) * S(a)];
    }, size * .055, slot, 0, [-S(a), 0, C(a)]);
  }
}
