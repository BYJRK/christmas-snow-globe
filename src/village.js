// Chalet and its woodwork
let A = -.21, X = -104, Z = -17;
place(X, ground - 5, Z, A);
for (let i = 0; i < 13; i++) box(0, 6 + i * 12, 0, 205, 12.1, 172, i % 2 ? 0x974c23 : 0x87411f, 4);
for (let s of [-1, 1]) {
  for (let j of [-1, 1]) box(s * 98, 79, j * 84, 12, 162, 12, brown, 4);
  paint(0x8e4221, 4);
  tri([-103, 153, s * 86], [103, 153, s * 86], [0, 294, s * 86], [0, 0, s]);
  let a = -s * .91;
  box(s * 60, 218, 0, 200, 16, 212, 0x4c2417, 4, a);
  box(s * 65, 229, 0, 200, 18, 216, snow, 1, a);
  for (let j = -10; j <= 10; j++) {
    ball(s * 125, 153 + r() * 6, j * 10, 10, 10 + r() * 5, 10, snow, 1, 8);
    if (j % 2 === 0) bulb(s * 123, 136, j * 10, 3.5);
  }
  for (let z of [-106, 106]) {
    rod([0, 310, z], [s * 125, 150, z], 13, 11, snow, 1, 12);
    for (let j = 1; j < 11; j++) bulb(s * j * 11, 279 - j * 14.4, z * 1.095, 3.2);
  }
}
rod([0, 310, -109], [0, 310, 109], 15, 15, snow, 1, 14);

for (let j = 0; j < 11; j++) {
  for (let i = 0; i < 2; i++) {
    box(-62 + (i - .5) * 18, 229 + j * 8, -40, 17.6, 7.6, 38, (i + j) % 3 ? 0x824635 : 0x673225, 4);
  }
}
box(-62, 313, -40, 43, 10, 48, brown);
for (let i = 0; i < 26; i++) {
  let b = i * T / 26;
  ball(-62 + 18 * C(b), 320, -40 + 20 * S(b), 8, 6 + S(7 * b), 8, snow, 1, 10);
}
ball(-62, 319, -40, 15, 1, 15, 0x241619);
const chimney = transform([-62, 320, -40]);
for (let side of [-1, 1]) {
  for (let i = 0; i < 13; i++) {
    let y = i * 12 + 6;
    for (let z of [-84, 84]) {
      rod([side * 96, y, z], [side * 111, y, z], 6, 6, 0x5d2a13, 4);
      ball(side * 111, y, z, 1, 5, 5, 0xb07a47, 4, 10);
    }
  }
  for (let z of [-111, 111]) {
    rod([0, 294, z], [side * 119, 140, z], 7, 7, 0x58230e, 4);
    for (let i = 1; i < 24; i++) {
      let x = i * 5;
      ball(side * x, 311 - x * 1.28, z, 7 + r() * 4, 10 + r() * 7, 7, snow, 1, 9);
    }
  }
  for (let i = 0; i < 33; i++) {
    let z = -105 + r() * 210;
    rod([side * 124, 152, z], [side * 124, 146 - r() * 14, z], 2.6, .2, 0xc3e1f8, 1);
  }
  for (let z of [-93, 93]) {
    box(0, 153, z, 205, 8, 9, brown, 4);
    for (let i = 1; i < 4; i++) {
      let x = side * i * 21;
      box(x, 201 - i * 12, z, 5, 99 - i * 24, 6, brown, 4);
    }
  }
}

function windowPane(x, y, z, l) {
  box(x, y, z, l + 11, l + 16, 7, 0x401f16, 4);
  box(x, y, z + 5, l, l + 5, 5, 0xff9c29, 3);
  for (let j of [-1, 1]) box(x + j * l / 4, y, z + 9, 1.25, l + 6, 3, brown);
  for (let i of [-1, 0, 1]) {
    box(x + i * l / 2, y, z + 9, 3, l + 9, 4, brown);
    box(x, y + i * (l + 5) / 2, z + 9, l + 3, 3, 4, brown);
  }
  box(x, y - l / 2 - 8, z + 8, l + 16, 6, 14, brown);
  ball(x, y - l / 2 - 5, z + 13, l * .66, 5, 7, snow, 1, 18);
  for (let j of [-1, 1]) {
    box(x + j * (l / 2 + 4), y, z + 8, 5, l + 12, 6, 0x965227, 4);
    box(x, y + j * (l / 2 + 6), z + 8, l + 11, 4, 7, 0x9c633b, 4);
  }
  for (let j = 0; j < 9; j++) {
    ball(x - l * .5 + l * j / 8, y - l / 2 - 3 + r() * 2, z + 14, 5, 4, 5, snow, 1, 8);
  }
  lights.push(...transform([x, y, z + 13]), 92, 1, 3);
}
for (let i = 0; i < 4; i++) {
  place(X, ground - 5, Z, A + i * PI / 2);
  let z = i % 2 ? 104 : 87;
  for (let row = 0; row < 3; row++) {
    for (let j = -4; j <= 4; j++) {
      let w = i % 2 ? 19 : 22, x = w * j + row % 2 * 6;
      if (i === 0 && Math.abs(x) < 33) continue;
      box(x, 3 + row * 10, z, w - .8, 9.5, 9, [0x806047, 0x745140, 0x684632][(j + row + 5) % 3], 9);
    }
  }
  if (i !== 0) box(0, 30, z, 2 * z * (i % 2 ? .84 : 1.17), 4, 7, brown, 4);
  if (i === 0 || i === 2) {
    box(0, 145, z + 7, 209, 9, 7, 0x482515, 4);
    for (let side of [-1, 1]) {
      rod([side * 59, 153, z + 9], [side * 28, 198, z + 9], 4.5, 4.5, 0x4c2916, 4);
      rod([side * 100, 145, z + 10], [side * 77, 120, z + 10], 5, 5, 0x4a2413, 4);
    }
  }
  for (let j of [-1, 1]) windowPane(j * (i % 2 ? 40 : 64), 73, z, 38);
  if (i % 2 === 0) windowPane(0, 195, z, 35);
  if (i === 2) windowPane(0, 73, z, 37);
}
place(X, ground - 5, Z, A);
box(0, 52, 91, 60, 111, 10, 0x421b13);
box(0, 51, 98, 48, 101, 5, red, 4);

for (let i = -2; i <= 2; i++) box(i * 9.5, 51, 101, 9, 98, 3, i % 2 ? 0x921122 : 0xb61a24, 4);
for (let i = 0; i < 48; i++) {
  let a = i * T / 48, x = 17 * C(a), y = 74 + 17 * S(a);
  ball(x, y, 106, 5, 5, 5, i % 2 ? 0x18563c : 0x073729, 0, 8);
  if (i % 4 == 0) ball(x, y, 111, 2, 2, 2, i % 8 ? red : gold, 2, 8);
}
for (let j of [-1, 1]) {
  ball(j * 5, 92, 112, 6, 4, 3, red);
  box(j * 3, 85, 112, 4, 11, 2, red, 0, j * .3);
  box(j * 30, 52, 101, 6, 110, 8, 0x71361b, 4);
  box(j * 36, 102, 103, 9, 16, 9, 0xffb84c, 3);
  for (let k of [93, 111]) box(j * 36, k, 103, 13, 3, 13, brown);
  lights.push(...transform([j * 36, 102, 110]), 75, 0, 3);
}
box(0, 110, 100, 78, 6, 14, brown);
for (let j of [-1, 1]) {
  box(j * 21, 125, 109, 52, 7, 38, 0x452213, 4, -j * .58);
  box(j * 22, 131, 109, 54, 7, 40, snow, 1, -j * .58);
  rod([0, 145, 129], [j * 44, 117, 129], 5.8, 4.4, snow, 1, 12);
  for (let i = 0; i < 5; i++) bulb(j * (i + 1) * 8, 133 - (i + 1) * 5, 130, 1.55);
}
for (let j of [-1, 1]) {
  for (let i = 0; i < 12; i++) {
    const x = j * 64 + 18 * S(1.2 * i);
    rod([x, 49, 101], [x + 6 * C(i * 7), 44 + 5 * S(i), 110], 3.8, 1, 0x125630, 8);
    if (i % 2 === 1) ball(x, 48, 111, 2, 2, 2, 0xc12c1b, 2, 8);
  }
}

ball(17, 39, 104, 4, 4, 4, gold, 2);
box(0, 3, 114, 78, 9, 31, brown);
box(0, 9, 114, 80, 5, 32, snow, 1);

place(22, ground - 6, 167, -.22);
ball(0, 46, 0, 48, 52, 47, snow, 1, 52);
ball(0, 114, 0, 36, 34, 36, snow, 1, 48);
for (let j = 0; j < 3; j++) ring(83 + j * 5, 34 + S(j * 1.5) * 2, 5, 0xb20a20, 7, 52);
for (let j = 0; j < 15; j++) {
  let y = 87 - j * 3, z = sqrt(max(0, 47 ** 2 - ((y - 46) * .88) ** 2));
  ball(-14 - j * .5, y, z, 9, 4, 6, j % 6 ? 0xb80b24 : 0xf8c076, 7, 12);
}
for (let i = 0; i < 6; i++) {
  rod([-28 + 2.6 * i, 46, 46], [-31 + 2.6 * i, 36 + r() * 3, 46], 1.4, 1, red, 7);
}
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
lathe([[34, 134], [36, 141], [34, 151], [29, 162], [20, 169], [9, 173], [0, 174]], 0xc60824, 7, 64);
for (let i = 0; i < 54; i++) {
  let a = i * T / 54;
  ball(35 * S(a), 137, 35 * C(a), 3.5, 7, 3.5, 0xaa0c1c, 7, 10);
}
ring(132, 35, 2, 0xf8d9af, 7, 54);
ring(145, 34, 2, 0xf8d9af, 7, 54);
ball(0, 177, 0, 12, 12, 12, snow, 1, 22);
for (let j = 0; j < 48; j++) {
  let a = r() * T, b = r() * PI;
  ball(11 * S(a) * S(b), 177 + 11 * C(b), 11 * C(a) * S(b), 3, 3, 3, snow, 1, 6);
}

/*VILLAGE*/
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
