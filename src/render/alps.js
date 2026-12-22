// The mountains never change, so they are rendered once at startup and sampled by the sky.
import { canvas, gl } from "../core/canvas.js";
import alps from "./alps.glsl?raw";
import { plane, program, texSettings } from "./gl.js";

const width = 4096, height = 720, strips = 16;
const bake = program(plane, alps);
const fb = gl.createFramebuffer();
gl.activeTexture(gl.TEXTURE4);
gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
gl.texStorage2D(gl.TEXTURE_2D, 4, gl.RGBA8, width, height);
texSettings();
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
gl.framebufferTexture2D(
  gl.FRAMEBUFFER,
  gl.COLOR_ATTACHMENT0,
  gl.TEXTURE_2D,
  gl.getParameter(gl.TEXTURE_BINDING_2D),
  0,
);
gl.viewport(0, 0, width, height);
gl.disable(gl.BLEND);
gl.bindVertexArray(null);
bake();
// Short draws keep slow GPUs from timing out.
gl.enable(gl.SCISSOR_TEST);
for (let i = 0; i < strips; i++) {
  gl.scissor(i * width / strips, 0, width / strips, height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.flush();
}
gl.disable(gl.SCISSOR_TEST);
gl.generateMipmap(gl.TEXTURE_2D);
gl.bindFramebuffer(gl.FRAMEBUFFER, null);
gl.deleteFramebuffer(fb);
gl.viewport(0, 0, canvas.width, canvas.height);
