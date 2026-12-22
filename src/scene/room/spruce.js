// The full-size Christmas tree, needle by needle, with presents underneath.
import { add, C, hypot, max, min, mul, PI, r, reseed, S, sub, T } from "../../core/math.js";
import { ball, lathe, paint, rod, strip, tri, tube } from "../geometry.js";
import { bauble, holly, parcel } from "../trimmings.js";
import { leaf, twinkle } from "./shell.js";
import { brass, cloth, glowing, needles, satin, stand, treeSpot } from "./space.js";

const greens = [0x24523a, 0x1c4530, 0x2f6243, 0x3a6e49], bark = 0x5a3f2b, brassy = 0xb88a42;
const { x, z, height } = treeSpot, low = 36, tiers = 19;

export function buildSpruce() {
  reseed(20261224);
  stand(x, z);
  for (let j = 0; j < 12; j++) {
    const y = 1.6 + j * 2.9, w = 23 + j * .55;
    const hoop = (v) => [w * C(v * T), y + .7 * S(v * T * 18 + j * PI), w * S(v * T)];
    tube(72, 6, hoop, 1.7, j % 2 ? 0xa98252 : 0xc09a68, cloth);
  }
  lathe([[26, 33], [0, 34]], 0x4a3424, 0, 24);
  rod([0, 6, 0], [0, height - 4, 0], 4.2, .7, 0x4e3526, 0, 10);
  trim(branches());
  chains();
  topStar(height + 6);
  presents();
}

// Returns places to hang things: \`p\` on the shoot, facing \`a\`, at height \`q\` from 0 to 1.
function branches() {
  const spots = [];
  for (let j = 0; j < tiers; j++) {
    const q = j / (tiers - 1), y = low + (height - low - 12) * q ** .94, reach = 77 * (1 - q) ** .86 + 7;
    const count = Math.round(15 - 9 * q), turn = j * 2.4;
    // Darkness deep inside the tree.
    lathe([[reach * .52, y - 5], [reach * .16, y + 13], [0, y + 17]], 0x10291d, needles, 20);
    for (let i = 0; i < count; i++) {
      const a = turn + (i + .5 * r()) * T / count, l = reach * (.84 + .28 * r());
      const rise = .16 + .30 * q, sag = .34 - .16 * q;
      const path = (v) => [l * v * C(a), y + l * (rise * v - sag * v * v + .11 * v ** 4), l * v * S(a)];
      branch(path, a, l);
      spots.push({ p: path(.93), a, q });
      if (l > 34) spots.push({ p: path(.6), a, q, inner: true });
    }
  }
  for (let i = 0; i < 90; i++) {
    const h = height - 20 + 19 * i / 90, a = i * 2.4;
    leaf([0, h, 0], [4.4 * C(a), h + 3.4, 4.4 * S(a)], .32, greens[i % 4]);
  }
  return spots;
}

function branch(path, a, length) {
  rod(path(0), path(.5), 1.1, .7, bark, 0, 5);
  rod(path(.5), path(1), .7, .25, bark, 0, 5);
  function spray(base, dir, reach, count) {
    const side = [-dir[2], 0, dir[0]];
    for (let i = 0; i < count; i++) {
      const v = (i + r()) / count, turn = r() * T, l = (3.4 + 1.5 * r()) * (1 - .35 * v ** 3);
      const from = add(base, mul(dir, reach * v)), up = S(turn) * .75 + .25;
      const needle = add(add(mul(dir, .8), mul(side, C(turn) * .9)), [0, up * .85, 0]);
      leaf(from, add(from, mul(needle, l)), .30, greens[min(3, Math.floor(r() * 2 + v * 1.9))]);
    }
  }
  const twigs = max(3, Math.round(length / 6.4));
  for (let i = 0; i < twigs; i++) {
    const v = .22 + .72 * i / twigs, heading = a + (i % 2 ? 1 : -1) * (.62 + .25 * r());
    const reach = length * .40 * (1 - .62 * v) * (.8 + .4 * r());
    spray(path(v), [C(heading), -.10 - .14 * r(), S(heading)], reach, Math.round(9 + reach * 1.25));
  }
  const start = path(.35), along = sub(path(1), start), l = hypot(...along);
  spray(start, mul(along, 1 / l), l, Math.round(16 + l * 1.3));
}

function trim(spots) {
  const colors = [0xa31422, 0xd9ab5e, 0xa31422, 0xe9ddc6, 0x7c1020, 0xd9ab5e];
  spots.forEach(({ p, a, q, inner }, i) => {
    const size = (3.1 + 1.5 * r()) * (1 - .3 * q);
    if (!inner && i % 5 < 3) {
      const [X, Y, Z] = add(p, [C(a) * 1.5, 0, S(a) * 1.5]);
      rod([X, Y, Z], [X, Y - 2.4, Z], .12, .12, brassy, brass, 4);
      rod([X, Y - 2.1, Z], [X, Y - 3.3, Z], size * .2, size * .2, brassy, brass, 8);
      ball(X, Y - 3 - size, Z, size, size * 1.03, size, colors[i * 7 % 6], brass, 18);
    } else if (!inner && i % 5 === 3 && q < .85) {
      star(add(p, [C(a) * 2, -5, S(a) * 2]), a, 4.6);
    }
    if (i % 2 || inner) twinkle(p[0] + 2 * C(a), p[1] + 1.4, p[2] + 2 * S(a), .95, .45 + .55 * r());
  });
}

// A chain of beads and a velvet ribbon wind down the tree.
function chains() {
  const spiral = (turns, start) => (v) => {
    const q = .93 * v, w = 77 * (1 - q) ** .86 + 6, a = v * turns * T + start;
    const swag = 4 * S(v * turns * 5 * PI) * (1 - q);
    return [w * C(a), low + 2 + (height - low - 18) * q + swag, w * S(a)];
  };
  const beads = spiral(6.2, 0);
  for (let i = 0; i < 620; i++) ball(...beads(i / 620), .85, .85, .85, 0xd9ab5e, brass, 6);
  for (const side of [1, -1]) {
    const path = spiral(4.6, 2);
    strip(900, path, (v) => {
      const [x, , z] = path(v), l = hypot(x, z), fold = 1.6 * S(v * 260) + 1.1 * S(v * 611);
      return [x / l * fold, 4.4 + .8 * S(v * 90), z / l * fold];
    }, 0x7a0f1a, satin, side);
  }
}

function star([x, y, z], a, size) {
  const at = (u, v, w) => [x - S(a) * u + C(a) * w, y + v, z + C(a) * u + S(a) * w];
  const point = (k) => at(...[S, C].map((f) => f(k * PI / 5) * size * (k % 2 ? .42 : 1)), 0);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      paint(i % 2 ? 0xc89a4c : 0xead0a0, brass);
      tri(point(i), point(i + 1), at(0, 0, s * 1.1));
    }
  }
}
function topStar(y) {
  const point = (k) => {
    const l = k % 2 ? 5.4 : 13;
    return [S(k * PI / 5) * l * .74, y + C(k * PI / 5) * l, S(k * PI / 5) * l * .68];
  };
  for (const s of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      paint(i % 2 ? 0xffc860 : 0xffe2a0, glowing);
      tri(point(i), point(i + 1), [-2 * s, y, 2.2 * s]);
    }
  }
  twinkle(0, y, 0, 3.4, 1);
}

function presents() {
  // The parcels are modelled five times larger than life.
  const size = .2;
  const pile = [
    [-62, 44, 20, 0, [190, 120, 150], 0x9c1a24, 0xe2c68c],
    [-22, 78, -14, 0, [230, 92, 160], 0xb99468, 0x9c1a24],
    [-24, 76, 12, 18.6, [130, 74, 104], 0x27523f, 0xe2c68c],
    [-74, 2, 62, 0, [150, 170, 140], 0xe6dcc6, 0x27523f],
    [28, 84, 30, 0, [150, 110, 130], 0x27523f, 0xd9ab5e],
    [-88, 74, -30, 0, [120, 76, 120], 0xe6dcc6, 0x9c1a24],
    [-58, 46, -8, 24.6, [120, 62, 90], 0xd7b98a, 0x7c1020],
  ];
  const covered = [1, 0];
  pile.forEach(([dx, dz, turn, y, box, paper, ribbon], i) => {
    stand(x + dx, z + dz, turn, y, size);
    parcel(box, paper, ribbon, { tied: !covered.includes(i) });
  });
  stand(x - 100, z + 40, 50, 0, size);
  bauble(28, 0xd9ab5e);
  stand(x - 74, z + 10, 12, 34.5, size);
  holly(30);
}
