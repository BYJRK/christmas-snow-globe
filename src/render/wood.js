// The tabletop is painted once at startup, looking straight down on it.
import { canvas, gl } from "../core/canvas.js";
import { C, S } from "../core/math.js";
import { baseStart, glassStart, ornamentStart, tableStart } from "../scene/index.js";
import { boardAngle } from "../scene/layout.js";
import { plane, program, texSettings } from "./gl.js";
import { mesh } from "./mesh.js";
import wood from "./wood.glsl?raw";

// Turns the table's x and z to across and along the boards.
const f = (x) => x.toFixed(5), c = C(boardAngle), s = S(boardAngle);
export const boards = `mat2(${f(c)},${f(s)},${f(-s)},${f(c)})`;

function target(unit, width, height, levels) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, width, height);
  texSettings();
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const tex = gl.getParameter(gl.TEXTURE_BINDING_2D);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.viewport(0, 0, width, height);
  return tex;
}
const fb = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
gl.disable(gl.DEPTH_TEST);

// How closely something hovers over each spot, for the shade around its foot.
const cover = target(0, 1024, 1024, 6);
gl.clearColor(0, 0, 0, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.enable(gl.BLEND);
gl.blendFunc(gl.ONE, gl.ONE);
gl.blendEquation(gl.MAX);
mesh();
program(
  `layout(location=0)in vec3 pos;out float h;void main(){h=pos.y+500.;gl_Position=vec4(pos.xz/1180.,0.,1.);}`,
  `in float h;void main(){outC=vec4(exp(-max(h,0.)/42.));}`,
)();
for (const [from, to] of [[baseStart, tableStart], [ornamentStart, glassStart]]) {
  gl.drawElements(gl.TRIANGLES, to - from, gl.UNSIGNED_INT, 4 * from);
}
gl.blendEquation(gl.FUNC_ADD);
gl.disable(gl.BLEND);
gl.generateMipmap(gl.TEXTURE_2D);

const width = 3072, height = 2048, strips = 12;
target(7, width, height, 10);
const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
if (anisotropy) {
  gl.texParameterf(
    gl.TEXTURE_2D,
    anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
    Math.min(8, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
  );
}
gl.bindVertexArray(null);
program(plane, wood.replace("BOARDS", boards))();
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
gl.deleteTexture(cover);
gl.viewport(0, 0, canvas.width, canvas.height);
