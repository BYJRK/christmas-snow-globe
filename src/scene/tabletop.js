import { lathe, place } from "./geometry.js";
import { tableRadius as r, tableTop as y } from "./layout.js";

// A round table with a softly rounded rim.
export function buildTabletop() {
  place(0, 0, 0);
  lathe(
    [
      [0, y],
      [r - 26, y],
      [r - 12, y - 3],
      [r - 3, y - 11],
      [r, y - 24],
      [r - 3, y - 40],
      [r - 14, y - 52],
      [r - 34, y - 58],
      [0, y - 58],
    ],
    0x60301e,
    6,
    256,
  );
}
