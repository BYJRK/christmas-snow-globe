import { canvas, gl } from "../core/canvas.js";
import { state } from "../core/state.js";
import { baseStart, glassStart, ornamentStart, sceneEnd, tableStart } from "../scene/index.js";
import { texSettings } from "./gl.js";
import { geom } from "./materials.js";
import { mesh } from "./mesh.js";
import { develop, glass } from "./optics.js";

// Independent frame targets for scene colour, sampled depth and the tabletop reflection.
const floatColor = gl.getExtension("EXT_color_buffer_float");
const colorFormat = floatColor ? gl.RGBA16F : gl.RGBA8;
const maxSamples = gl.getInternalformatParameter(gl.RENDERBUFFER, colorFormat, gl.SAMPLES)?.[0] ?? 0;
// The canvas's own antialiasing does not reach off-screen targets. With `samples`, the scene is drawn
// into multisampled renderbuffers and resolved into the textures afterwards.
function makeTarget(unit, depthUnit, samples = 0) {
  const fb = gl.createFramebuffer(), tex = gl.createTexture(), z = gl.createTexture();
  const drawFb = samples ? gl.createFramebuffer() : fb;
  const renderbuffers = samples
    ? [
      [gl.createRenderbuffer(), colorFormat, gl.COLOR_ATTACHMENT0],
      [gl.createRenderbuffer(), gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT],
    ]
    : [];
  let w = 0, h = 0;
  function bind() {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.activeTexture(gl.TEXTURE0 + depthUnit);
    gl.bindTexture(gl.TEXTURE_2D, z);
  }
  function start(width, height) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    if (w !== width || h !== height) {
      w = width;
      h = height;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      texSettings();
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        colorFormat,
        w,
        h,
        0,
        gl.RGBA,
        floatColor ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
        null,
      );
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindTexture(gl.TEXTURE_2D, z);
      texSettings();
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.DEPTH_COMPONENT24,
        w,
        h,
        0,
        gl.DEPTH_COMPONENT,
        gl.UNSIGNED_INT,
        null,
      );
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, z, 0);
      checkTarget();
      gl.bindTexture(gl.TEXTURE_2D, null);
      if (samples) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, drawFb);
        for (const [buffer, format, attachment] of renderbuffers) {
          gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
          gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, w, h);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, attachment, gl.RENDERBUFFER, buffer);
        }
        checkTarget();
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, drawFb);
    gl.viewport(0, 0, w, h);
  }
  function finish() {
    if (samples) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, drawFb);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fb);
      gl.blitFramebuffer(
        0,
        0,
        w,
        h,
        0,
        0,
        w,
        h,
        gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT,
        gl.NEAREST,
      );
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, renderbuffers.map((entry) => entry[2]));
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.generateMipmap(gl.TEXTURE_2D);
    bind();
  }
  return { start, finish };
}
function checkTarget() {
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    throw Error("Invalid render target");
  }
}
const colourPass = makeTarget(0, 2, Math.min(4, maxSamples)), mirror = makeTarget(3, 5);
let mirrorKey = "";
export function beginFrame() {
  const { width: w, height: h } = canvas;
  const key = [w, h, state.yaw, state.tilt, state.scale, state.day].join("/");
  if (mirrorKey !== key) {
    mirrorKey = key;
    mirror.start(w >> 1, h >> 1);
    for (const unit of [gl.TEXTURE3, gl.TEXTURE5]) {
      gl.activeTexture(unit);
      gl.bindTexture(gl.TEXTURE_2D, null);
    }
    state.reflecting = true;
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    // Alpha records where there is something to reflect; the room fills the rest.
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    mesh();
    geom();
    gl.drawElements(gl.TRIANGLES, tableStart - baseStart, gl.UNSIGNED_INT, 4 * baseStart);
    gl.drawElements(
      gl.TRIANGLES,
      glassStart - ornamentStart,
      gl.UNSIGNED_INT,
      4 * ornamentStart,
    );
    state.reflecting = false;
    mirror.finish();
  }
  colourPass.start(w, h);
}
export function finishFrame() {
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  colourPass.finish();
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.bindVertexArray(null);
  develop();
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  mesh();
  glass();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.drawElements(gl.TRIANGLES, sceneEnd - glassStart, gl.UNSIGNED_INT, glassStart * 4);
}
