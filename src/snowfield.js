// Rasterize upward-facing surfaces once into a top-down height field.
// Snowflakes can settle on any of the opaque objects, including the tree boughs.
const fieldWidth = 400;
const heights = new Float32Array(fieldWidth ** 2).fill(-227);
function bakeSnowSurface() {
  const X = (i) => data[i] * .5 + fieldWidth * .5;
  const Z = (i) => data[i + 2] * .5 + fieldWidth * .5;
  for (let j = 0; j < baseStart; j += 3) {
    const a = 10 * indices[j], b = 10 * indices[j + 1], c = 10 * indices[j + 2];
    const ax = X(a), az = Z(a), bx = X(b), bz = Z(b), cx = X(c), cz = Z(c);
    const det = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
    if (abs(det) < .05) continue;
    const x0 = max(0, Math.ceil(min(ax, bx, cx))), x1 = min(fieldWidth - 1, max(ax, bx, cx));
    const z0 = max(0, Math.ceil(min(az, bz, cz))), z1 = min(fieldWidth - 1, max(az, bz, cz));
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const u = ((x - ax) * (cz - az) - (z - az) * (cx - ax)) / det;
        const v = ((z - az) * (bx - ax) - (x - ax) * (bz - az)) / det;
        if (u >= 0 && v >= 0 && u + v <= 1) {
          const index = z * fieldWidth + x;
          heights[index] = max(
            heights[index],
            (1 - u - v) * data[a + 1] + u * data[b + 1] + v * data[c + 1],
          );
        }
      }
    }
  }
}
bakeSnowSurface();
function floorHeight(x, z) {
  return heights[Math.round(z * .5 + 200) * fieldWidth + Math.round(x * .5 + 200)] ?? -227;
}
