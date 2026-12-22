import { state } from "./state.js";
import { showStatus } from "./status.js";

export const $ = (id) => document.getElementById(id),
  canvas = $("world"),
  gl = canvas.getContext("webgl2", { alpha: false, antialias: true, depth: false });

if (!gl) throw Error("WebGL2");

// Phones may drop the context in the background. Everything on the GPU is lost, so start over.
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  showStatus("画面中断，正在恢复…");
});
canvas.addEventListener("webglcontextrestored", () => location.reload());

export function resize() {
  let d = state.quality *
    Math.min(2, devicePixelRatio * 1.65, Math.sqrt(3900000 / (innerWidth * innerHeight)));
  if (
    canvas.width !== Math.floor(innerWidth * d) || canvas.height !== Math.floor(innerHeight * d)
  ) {
    canvas.width = innerWidth * d;
    canvas.height = innerHeight * d;
  }
  gl.viewport(0, 0, canvas.width, canvas.height);
  state.scale = Math.min(canvas.width / 945, canvas.height / 1120) * state.zoom;
}
resize();
