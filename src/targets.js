// Independent frame targets for scene colour, sampled depth and the tabletop reflection.
const floatColor = gl.getExtension("EXT_color_buffer_float");
function makeTarget(unit) {
  const fb = gl.createFramebuffer(), tex = gl.createTexture(), z = gl.createTexture();
  let w = 0, h = 0;
  function bind() {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (unit === 0) {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, z);
    }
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
        floatColor ? gl.RGBA16F : gl.RGBA8,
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
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        throw Error("Invalid render target");
      }
      gl.bindTexture(gl.TEXTURE_2D, null);
    }
    gl.viewport(0, 0, w, h);
  }
  function finish() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.generateMipmap(gl.TEXTURE_2D);
    bind();
  }
  return { bind, start, finish };
}
const colourPass = makeTarget(0), mirror = makeTarget(3);
let mirrorKey = "";
function beginFrame() {
  const { width: w, height: h } = canvas;
  const key = [w, h, yaw, tilt, scale].join("/");
  if (mirrorKey !== key) {
    mirrorKey = key;
    mirror.start(w >> 1, h >> 1);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, null);
    reflecting = true;
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clearColor(.028, .018, .014, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    mesh();
    geom();
    gl.drawElements(gl.TRIANGLES, tableStart - baseStart, gl.UNSIGNED_INT, 4 * baseStart);
    gl.drawElements(
      gl.TRIANGLES,
      propsEnd - tableStart - 36,
      gl.UNSIGNED_INT,
      4 * (tableStart + 36),
    );
    reflecting = false;
    mirror.finish();
  }
  colourPass.start(w, h);
}
function finishFrame() {
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  colourPass.finish();
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.bindVertexArray(null);
  develop();
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  mesh();
  glass();
  gl.drawElements(gl.TRIANGLES, count - glassStart, gl.UNSIGNED_INT, glassStart * 4);
}
