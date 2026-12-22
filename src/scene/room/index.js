// Builds the living room in the background. It is lit and drawn once at startup, then thrown away.
import { ic, lathe, lights, place, vertexCount } from "../geometry.js";
import { tableRadius, tableTop } from "../layout.js";
import { buildFurniture, buildShades } from "./furniture.js";
import { buildHearth } from "./hearth.js";
import { buildFittings, buildShell } from "./shell.js";
import { buildSpruce } from "./spruce.js";

const kept = lights.length;
export const firstVertex = vertexCount;

// The table is only here for its shadow.
export const shadowStart = ic;
place(0, 0, 0);
lathe([[tableRadius, tableTop], [tableRadius, tableTop - 58], [0, tableTop - 58]], 0, 0, 48);
lathe([[90, tableTop - 58], [70, -1700], [420, -1960], [420, -2000]], 0, 0, 24);

export const drawStart = ic;
buildHearth();
buildSpruce();
buildFurniture();
buildFittings();

export const shadowEnd = ic;
buildShell();
buildShades();
export const drawEnd = ic;

// Their glow is part of the picture, not of the scene's own lights.
lights.length = kept;
