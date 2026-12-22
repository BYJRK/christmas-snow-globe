import { abs, add, C, cross, dot, hypot, max, min, mul, PI, r, rot, S, sub, T, unit } from "../core/math.js";

// Vertex layout, 24 bytes: position (3 x float), normal (10-10-10-2), colour (RGBA8),
// material id (int16) and two bytes of padding.
export const vertexFloats = 6;
export let vertices = new Float32Array(1700000 * vertexFloats), vertexCount = 0;
export let indices = new Uint32Array(5600000), ic = 0;
let words = new Uint32Array(vertices.buffer), shorts = new Int16Array(vertices.buffer);
export const lights = [];
let origin = [0, 0, 0], angle = 0, scale = 1, color = 0, kind = 0;
export const transform = (p) => add(origin, rot(mul(p, scale), angle));
export const snow = 0xe9f2ff, gold = 0xffb845, red = 0xa60d1c, brown = 0x623019, pine = 0x104839;
export function paint(v, k = 0) {
  color = v >> 16 | v & 0xff00 | (v & 255) << 16;
  kind = k;
}
const snorm10 = (v) => Math.round(v * 511) & 1023;
function vert(p, n, index = true) {
  if (index) indices[ic++] = vertexCount;
  const [x, y, z] = rot(n, angle), i = vertexCount++ * vertexFloats;
  vertices.set(transform(p), i);
  words[i + 3] = snorm10(x) | snorm10(y) << 10 | snorm10(z) << 20;
  words[i + 4] = color;
  shorts[2 * i + 10] = kind;
}
export function tri(a, b, c, n) {
  n = n || unit(cross(sub(b, a), sub(c, a)));
  vert(a, n);
  vert(b, n);
  vert(c, n);
}
export function quad(a, b, c, d, n) {
  tri(a, b, c, n);
  tri(c, d, a, n);
}
export function box(x, y, z, w, h, d, col, k = 0, tilt = 0) {
  paint(col, k);
  let p = Array.from({ length: 8 }, (_, i) => {
    let u = i & 1 ? w / 2 : -w / 2, v = i & 2 ? h / 2 : -h / 2;
    return [x + u * C(tilt) - v * S(tilt), y + u * S(tilt) + v * C(tilt), z + (i & 4 ? d : -d) / 2];
  });
  for (
    let [a, b, c, e] of [[4, 5, 7, 6], [1, 0, 2, 3], [0, 4, 6, 2], [5, 1, 3, 7], [2, 6, 7, 3], [
      0,
      1,
      5,
      4,
    ]]
  ) quad(p[a], p[b], p[c], p[e]);
}
export function grid(rows, cols, fn) {
  let first = vertexCount;
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      let [p, n] = fn(i / cols * T, j / rows);
      vert(p, n, false);
      if (j && i) {
        let m = first + j * (cols + 1) + i;
        indices[ic++] = m - cols - 2;
        indices[ic++] = m - cols - 1;
        indices[ic++] = m;
        indices[ic++] = m;
        indices[ic++] = m - 1;
        indices[ic++] = m - cols - 2;
      }
    }
  }
}
// A free-form tube: `point(across, along)` is closed across, and also along when `loop` is set.
// Normals come from the neighbouring points and face outwards.
export function surface(rows, cols, point, loop = false) {
  const points = [];
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i < cols; i++) points.push(point(i / cols, j / rows));
  }
  const at = (j, i) => {
    const row = loop ? (j + rows) % rows : max(0, min(rows, j));
    return points[row * cols + (i + cols) % cols];
  };
  const centers = Array.from({ length: rows + 1 }, (_, j) => {
    let sum = [0, 0, 0];
    for (let i = 0; i < cols; i++) sum = add(sum, at(j, i));
    return mul(sum, 1 / cols);
  });
  const slope = (j, i) =>
    cross(sub(at(j, i + 1), at(j, i - 1)), sub(at(j + 1, i), at(j - 1, i)));
  let facing = 0;
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i < cols; i++) facing += dot(slope(j, i), sub(at(j, i), centers[j]));
  }
  grid(rows, cols, (a, b) => {
    const i = Math.round(a / T * cols), j = Math.round(b * rows);
    // A row that closes to a point has no width, so face along the tube instead.
    const closed = hypot(...sub(at(j, i + 1), at(j, i - 1))) < 1e-4;
    const n = closed ? sub(centers[j], centers[j ? j - 1 : 1]) : mul(slope(j, i), Math.sign(facing));
    return [at(j, i), unit(n)];
  });
}
export function ball(x, y, z, w, h, d, col, k = 0, n = 10) {
  paint(col, k);
  grid(n >> 1, n, (a, b) => {
    let t = (b - .5) * PI, u = C(t) * C(a), v = S(t), l = C(t) * S(a);
    return [[x + u * w, y + v * h, z + l * d], unit([u / w, v / h, l / d])];
  });
}
export function rod(a, b, u, v, col, k = 0, n = 8) {
  paint(col, k);
  let axis = unit(sub(b, a)),
    e = unit(cross(axis, abs(axis[1]) > .94 ? [1, 0, 0] : [0, 1, 0])),
    f = cross(axis, e),
    s = mul(axis, (u - v) / hypot(...sub(a, b)));
  grid(1, n, (t, j) => {
    let radial = add(mul(e, C(t)), mul(f, S(t)));
    return [add(j ? b : a, mul(radial, j ? v : u)), unit(add(radial, s))];
  });
}
// A rod with closed ends, for timber whose cut faces can be seen.
export function log(a, b, radius, col, n = 12) {
  rod(a, b, radius, radius, col, 4, n);
  const axis = unit(sub(b, a));
  for (const [end, face] of [[a, mul(axis, -1)], [b, axis]]) {
    const e = unit(cross(axis, abs(axis[1]) > .94 ? [1, 0, 0] : [0, 1, 0])), f = cross(axis, e);
    const rim = (i) => add(end, add(mul(e, radius * C(i * T / n)), mul(f, radius * S(i * T / n))));
    for (let i = 0; i < n; i++) tri(end, rim(i), rim(i + 1), face);
  }
}
// An ellipsoid with half-axes a, b and c. `shade(u, v, w)` can colour it by position, -1 to 1.
export function blob(center, axes, col, k = 0, n = 10, shade) {
  paint(col, k);
  const [a, b, c] = axes, [A, B, D] = axes.map((v) => mul(v, 1 / dot(v, v)));
  const blend = (a, b, c, u, v, w) => add(add(mul(a, u), mul(b, v)), mul(c, w));
  grid(n >> 1, n, (i, j) => {
    const t = (j - .5) * PI, u = C(t) * C(i), v = S(t), w = C(t) * S(i);
    if (shade) paint(shade(u, v, w), k);
    return [add(center, blend(a, b, c, u, v, w)), unit(blend(A, B, D, u, v, w))];
  });
}
// A round tube along `path(v)`. `up` must not run along the path; `shade(a, v)` can colour it.
export function tube(rows, cols, path, radius, col, k = 0, up = [0, 1, 0], shade) {
  paint(col, k);
  const size = typeof radius === "number" ? () => radius : radius;
  const rings = Array.from({ length: rows + 1 }, (_, j) => {
    const v = j / rows, along = unit(sub(path(min(1, v + .004)), path(max(0, v - .004))));
    const side = unit(cross(along, up));
    return [path(v), side, cross(side, along), size(v)];
  });
  grid(rows, cols, (a, v) => {
    const [center, side, top, w] = rings[Math.round(v * rows)];
    const n = add(mul(side, C(a)), mul(top, S(a)));
    if (shade) paint(shade(a, v), k);
    return [add(center, mul(n, w)), n];
  });
}
// A rounded box, or a cushion as `e` approaches 1. The half-axes a, b and c may point anywhere.
export function pillow(center, axes, e, col, k = 0, n = 20, shade) {
  paint(col, k);
  const [a, b, c] = axes, [A, B, D] = axes.map((v) => mul(v, 1 / dot(v, v)));
  const power = (v, q) => Math.sign(v) * abs(v) ** q;
  const blend = (a, b, c, u, v, w) => add(add(mul(a, u), mul(b, v)), mul(c, w));
  grid(n >> 1, n, (i, j) => {
    // Shift off the axes, where the normal of a boxy shape is undefined.
    const t = (j - .5) * PI, h = i + T / (2 * n), ct = max(1e-5, C(t));
    const at = (q) => [power(ct, q) * power(C(h), q), power(S(t), q), power(ct, q) * power(S(h), q)];
    if (shade) paint(shade(...at(e)), k);
    return [add(center, blend(a, b, c, ...at(e))), unit(blend(A, B, D, ...at(2 - e)))];
  });
}
// A curved sheet: `point(u, v)`, facing `side` (1 or -1).
export function sheet(rows, cols, point, col, k = 0, side = 1, shade) {
  paint(col, k);
  const d = .003;
  grid(rows, cols, (a, v) => {
    const u = a / T;
    const across = sub(point(min(1, u + d), v), point(max(0, u - d), v));
    const along = sub(point(u, min(1, v + d)), point(u, max(0, v - d)));
    if (shade) paint(shade(u, v), k);
    return [point(u, v), mul(unit(cross(across, along)), side)];
  });
}
// A moulding along x. The profile lists [out, height] from the bottom to the top.
export function molding(profile, length, col, k = 0, [x, y, z] = [0, 0, 0]) {
  paint(col, k);
  const l = x - length / 2, m = x + length / 2;
  for (let i = 1; i < profile.length; i++) {
    const [o, h] = profile[i - 1], [O, H] = profile[i];
    quad([l, y + h, z + o], [m, y + h, z + o], [m, y + H, z + O], [l, y + H, z + O], unit([0, o - O, H - h]));
  }
  for (const [e, s] of [[l, -1], [m, 1]]) {
    for (let i = 1; i < profile.length; i++) {
      const [o, h] = profile[i - 1], [O, H] = profile[i];
      quad([e, y + h, z], [e, y + h, z + o], [e, y + H, z + O], [e, y + H, z], [s, 0, 0]);
    }
  }
}
// A mitred frame around a w by h opening. The profile lists [outwards, forwards] from the inside.
export function frame(w, h, profile, col, k = 0, [x, y, z] = [0, 0, 0]) {
  paint(col, k);
  for (let i = 1; i < profile.length; i++) {
    const [o, f] = profile[i - 1], [O, F] = profile[i], l = hypot(O - o, F - f) || 1;
    const at = (sx, sy, a, b) => [x + sx * (w / 2 + a), y + sy * (h / 2 + a), z + b];
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    corners.forEach((c, j) => {
      const d = corners[(j + 1) % 4], out = [[0, -1], [1, 0], [0, 1], [-1, 0]][j];
      quad(at(...c, o, f), at(...d, o, f), at(...d, O, F), at(...c, O, F),
        [out[0] * (f - F) / l, out[1] * (f - F) / l, (O - o) / l]);
    });
  }
}
// A ribbon `across(v)` wide along `path(v)`, facing `side` (1 or -1).
export function strip(rows, path, across, col, k, side = 1) {
  paint(col, k);
  grid(rows, 1, (a, v) => {
    const wide = across(v), along = sub(path(min(1, v + .01)), path(max(0, v - .01)));
    return [add(path(v), mul(wide, a ? .5 : -.5)), mul(unit(cross(along, wide)), side)];
  });
}
export function bulb(x, y, z, size = 3, type = 0) {
  let phase = r() * T;
  ball(x, y, z, size, size, size, 0xffde83, 10 + type * 1000 + Math.floor(phase * 100), 8);
  lights.push(...transform([x, y, z]), size * 10, phase, type);
}
export function place(x, y, z, a = 0, size = 1) {
  scale = size;
  origin = [x, y, z];
  angle = a;
}
export const ground = -212;

export function lathe(profile, col, k = 0, n = 128) {
  paint(col, k);
  for (let i = 1; i < profile.length; i++) {
    let [w, y] = profile[i - 1], [W, Y] = profile[i], u = unit([Y - y, w - W]);
    grid(
      1,
      n,
      (
        a,
        b,
      ) => [[S(a) * (b ? W : w), b ? Y : y, C(a) * (b ? W : w)], [u[0] * S(a), u[1], u[0] * C(a)]],
    );
  }
}
export function ring(y, w, d, col, k = 2, n = 120) {
  paint(col, k);
  grid(10, n, (a, b) => {
    let q = b * T, l = w + C(q) * d;
    return [[S(a) * l, y + S(q) * d, C(a) * l], [S(a) * C(q), S(q), C(a) * C(q)]];
  });
}
// The buffers are large; drop them once they are on the GPU.
export function releaseGeometry() {
  vertices = indices = words = shorts = null;
}
