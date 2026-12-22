// The scene is static, so the shadow map is rendered once at startup.
import { canvas, gl } from "../core/canvas.js";
import { glassStart } from "../scene/index.js";
import { program, texSettings } from "./gl.js";
import { mesh } from "./mesh.js";

const depth = program(
  `layout(location=0)in vec3 pos;void main(){gl_Position=sun(pos);}`,
  `void main(){outC=vec4(1.);}`,
);
const size = 2560, fb = gl.createFramebuffer(), shadow = gl.createTexture();
gl.activeTexture(gl.TEXTURE1);
gl.bindTexture(gl.TEXTURE_2D, shadow);
gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
texSettings();
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadow, 0);
gl.drawBuffers([gl.NONE]);
gl.readBuffer(gl.NONE);
gl.viewport(0, 0, size, size);
gl.enable(gl.DEPTH_TEST);
gl.clear(gl.DEPTH_BUFFER_BIT);
mesh();
depth();
gl.drawElements(gl.TRIANGLES, glassStart, gl.UNSIGNED_INT, 0);
gl.bindFramebuffer(gl.FRAMEBUFFER, null);
gl.viewport(0, 0, canvas.width, canvas.height);
