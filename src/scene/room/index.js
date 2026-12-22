// Builds the living room in the background. It is lit and drawn once at startup, then thrown away.
import { ic, lights, vertexCount } from "../geometry.js";
import { buildTableBase, buildTabletop } from "../tabletop.js";
import { buildFurniture, buildShades } from "./furniture.js";
import { buildHearth } from "./hearth.js";
import { buildFittings, buildShell } from "./shell.js";
import { buildSpruce } from "./spruce.js";

const kept = lights.length;
export const firstVertex = vertexCount;

// The table is only here for its shadow.
export const shadowStart = ic;
buildTabletop();
buildTableBase();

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
