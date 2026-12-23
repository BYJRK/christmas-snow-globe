import { canvas, gl, resize } from "./core/canvas.js";
import { max, min, T } from "./core/math.js";
import { createQuality } from "./core/quality.js";
import { state } from "./core/state.js";
import { hideStatus } from "./core/status.js";
import { updateDaylight } from "./daylight.js";
import "./input.js";
import { startMusic, updateMusic } from "./music.js";
import { bokeh, garlandBuffer, garlands, sky } from "./render/atmosphere.js";
import { updateBackdrop } from "./render/backdrop.js";
import { drawFlames, updateFire } from "./render/fire.js";
import { geom } from "./render/materials.js";
import { mesh } from "./render/mesh.js";
import {
  lamp,
  lightBuffer,
  plumes,
  smoke,
  smokeBuffer,
  snowBuffer,
  snowData,
  snowPoints,
  update,
} from "./render/particles.js";
import { bakeRoom } from "./render/room.js";
import "./render/shadow.js";
import { beginFrame, finishFrame } from "./render/targets.js";
import { lights } from "./scene/geometry.js";
import { glassStart } from "./scene/index.js";

const measureQuality = createQuality();
let previous, orbitPhase = 0, orbitOffset = 0;
function saveFrame() {
  state.capture = false;
  canvas.toBlob((blob) => {
    if (!blob) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "AlpineNocturne.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }, "image/png");
}

function render(ms) {
  if (gl.isContextLost()) return;
  const quality = measureQuality(ms);
  if (quality !== state.quality) {
    state.quality = quality;
    resize();
  }
  let dt = previous === undefined ? 0 : min(.1, (ms - previous) * .001);
  previous = ms;
  state.t += dt;
  if (!state.drag && state.auto) {
    orbitPhase += dt * .31;
    const offset = .034 * Math.sin(orbitPhase);
    state.tilt = min(.37, max(.032, state.tilt + offset - orbitOffset));
    orbitOffset = offset;
  }
  if (!state.drag) {
    state.yaw = (state.yaw + dt * (state.auto ? .127 : state.speed)) % T;
    state.speed *= Math.exp(-5 * dt);
  }
  updateDaylight(dt);
  updateMusic(dt);
  updateFire();
  update(dt);
  state.shake *= Math.exp(-1.33 * dt);
  updateBackdrop();
  beginFrame();
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.bindVertexArray(null);
  sky();
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  drawFlames();
  bokeh();
  garlandBuffer();
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, garlands.length / 6);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.DEPTH_TEST);
  mesh();
  geom();
  gl.drawElements(gl.TRIANGLES, glassStart, gl.UNSIGNED_INT, 0);
  gl.enable(gl.BLEND);
  gl.depthMask(false);
  gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
  lamp();
  lightBuffer();
  gl.drawArrays(gl.POINTS, 0, lights.length / 6);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  smoke();
  smokeBuffer();
  gl.drawArrays(gl.POINTS, 0, plumes.length / 4);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
  snowPoints();
  snowBuffer(snowData);
  gl.drawArrays(gl.POINTS, 0, snowData.length / 4);

  finishFrame();
  if (state.capture) saveFrame();
  gl.depthMask(true);
  requestAnimationFrame(render);
}
export async function start() {
  await bakeRoom();
  requestAnimationFrame((ms) => {
    render(ms);
    hideStatus();
    startMusic();
  });
}
