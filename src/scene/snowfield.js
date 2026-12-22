import { abs, max, min } from "../core/math.js";
import { indices, vertexFloats, vertices } from "./geometry.js";

// Rasterize upward-facing surfaces once into a top-down height field.
// Snowflakes can settle on any of the opaque objects, including the tree boughs.
const fieldWidth = 400;
const heights = new Float32Array(fieldWidth ** 2).fill(-227);
export function bakeSnowSurface(end) {
  const X = (i) => vertices[i] * .5 + fieldWidth * .5;
  const Z = (i) => vertices[i + 2] * .5 + fieldWidth * .5;
  for (let j = 0; j < end; j += 3) {
    const [a, b, c] = [j, j + 1, j + 2].map((k) => indices[k] * vertexFloats);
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
            (1 - u - v) * vertices[a + 1] + u * vertices[b + 1] + v * vertices[c + 1],
          );
        }
      }
    }
  }
}

export function floorHeight(x, z) {
  return heights[Math.round(z * .5 + 200) * fieldWidth + Math.round(x * .5 + 200)] ?? -227;
}
