// Builds the whole scene once. Objects share one index buffer and the renderer draws it in
// ranges, so each object must stay inside its own section below.
import { buildChalet } from "./chalet.js";
import { buildGift, buildLantern, buildPath, buildShrubs } from "./details.js";
import { buildDecorations } from "./decorations.js";
import { buildFence } from "./fence.js";
import { buildFir } from "./forest.js";
import { ic } from "./geometry.js";
import { buildGlobe } from "./globe.js";
import { firs, gifts, lanterns, tree } from "./layout.js";
import { buildPedestal } from "./pedestal.js";
import { bakeSnowSurface } from "./snowfield.js";
import { buildSnowman } from "./snowman.js";
import { buildTableBase, buildTabletop } from "./tabletop.js";
import { buildTerrain } from "./terrain.js";

// Inside the globe: snow settles on these.
buildTerrain();
firs.forEach(buildFir);
buildFir(tree);
export const chimney = buildChalet();
buildSnowman();
gifts.forEach(buildGift);
lanterns.forEach(buildLantern);
buildPath();
buildShrubs();
buildFence();

// Pedestal, reflected in the table.
export const baseStart = ic;
buildPedestal();

// Table: a mirror, so it is left out of its own reflection.
export const tableStart = ic;
buildTabletop();
buildTableBase();

// Ornaments on the table, also reflected.
export const ornamentStart = ic;
buildDecorations();

// Glass, drawn last by the optics pass.
export const glassStart = ic;
buildGlobe();
export const sceneEnd = ic;

bakeSnowSurface(baseStart);
