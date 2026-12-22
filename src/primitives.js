const $ = (id) => document.getElementById(id),
  canvas = $("world"),
  gl = canvas.getContext("webgl2", { alpha: false, antialias: true });
let scale = 1, zoom = 1;
function resize() {
  let d = Math.min(2, devicePixelRatio * 1.65, Math.sqrt(3900000 / (innerWidth * innerHeight)));
  if (
    canvas.width !== Math.floor(innerWidth * d) || canvas.height !== Math.floor(innerHeight * d)
  ) {
    canvas.width = innerWidth * d;
    canvas.height = innerHeight * d;
  }
  gl.viewport(0, 0, canvas.width, canvas.height);
  scale = Math.min(canvas.width / 945, canvas.height / 1120) * zoom;
}
onresize = resize;
onwheel = (e) => {
  zoom = Math.min(1.85, Math.max(.75, zoom * Math.exp(-e.deltaY * .001)));
  resize();
};

if (!gl) {
  document.querySelector("footer").textContent = "请启用 WebGL 2 硬件加速以旋转场景";
  document.querySelector("footer").style.animation = "none";
  throw Error("WebGL2");
}
const { sin: S, cos: C, PI, sqrt, abs, min, max, hypot } = Math, T = PI * 2;
let seed = 143, r = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
const add = (a, b) => a.map((x, i) => x + b[i]),
  sub = (a, b) => a.map((x, i) => x - b[i]),
  mul = (a, k) => a.map((x) => x * k),
  unit = (a) => mul(a, 1 / (hypot(...a) || 1)),
  cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];
const rot = ([x, y, z], a) => [x * C(a) + z * S(a), y, z * C(a) - x * S(a)];
let origin = [0, 0, 0],
  angle = 0,
  transform = (p) => add(origin, rot(p, angle)),
  indices = new Uint32Array(2100000),
  ic = 0,
  data = new Float32Array(9800000),
  lights = [],
  color = 0,
  kind = 0;
const snow = 0xe9f2ff, gold = 0xffb845, red = 0xa60d1c, brown = 0x623019, pine = 0x104839;
function paint(v, k = 0) {
  color = [(v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255];
  kind = k;
}
let cursor = 0;
function vert(p, n, index = true) {
  if (index) indices[ic++] = cursor / 10;
  let q = transform(p), b = rot(n, angle);
  data.set(q, cursor);
  data.set(b, cursor + 3);
  data.set(color, cursor + 6);
  data[cursor + 9] = kind;
  cursor += 10;
}
function tri(a, b, c, n) {
  n = n || unit(cross(sub(b, a), sub(c, a)));
  vert(a, n);
  vert(b, n);
  vert(c, n);
}
function quad(a, b, c, d, n) {
  tri(a, b, c, n);
  tri(c, d, a, n);
}
function box(x, y, z, w, h, d, col, k = 0, tilt = 0) {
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
function grid(rows, cols, fn) {
  let first = cursor / 10;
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
function ball(x, y, z, w, h, d, col, k = 0, n = 10) {
  paint(col, k);
  grid(n >> 1, n, (a, b) => {
    let t = (b - .5) * PI, u = C(t) * C(a), v = S(t), l = C(t) * S(a);
    return [[x + u * w, y + v * h, z + l * d], unit([u / w, v / h, l / d])];
  });
}
function rod(a, b, u, v, col, k = 0, n = 8) {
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
function bulb(x, y, z, size = 3, type = 0) {
  let phase = r() * T;
  ball(x, y, z, size, size, size, 0xffde83, 10 + type * 1000 + Math.floor(phase * 100), 8);
  lights.push(...transform([x, y, z]), size * 10, phase, type);
}
function place(x, y, z, a = 0) {
  origin = [x, y, z];
  angle = a;
}
const ground = -212;
place(0, ground, 0);

resize();
function lathe(profile, col, k = 0, n = 128) {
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
function ring(y, w, d, col, k = 2, n = 120) {
  paint(col, k);
  grid(10, n, (a, b) => {
    let q = b * T, l = w + C(q) * d;
    return [[S(a) * l, y + S(q) * d, C(a) * l], [S(a) * C(q), S(q), C(a) * C(q)]];
  });
}
