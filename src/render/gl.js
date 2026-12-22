import { canvas, gl } from "../core/canvas.js";
import { state } from "../core/state.js";
import header from "./common.glsl?raw";

// Vertex shader for a full-screen triangle.
export const plane =
  `out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(u,0.,1.);}`;

// Compiling takes long the first time a browser sees a shader. The driver can work on several at once,
// as long as nobody asks for the results, so those are only read when a program is first used.
export function program(v, f, outputs = "out vec4 outC;\n") {
  let p = gl.createProgram(), u;
  const shaders = [];
  for (let [k, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, outputs + f]]) {
    let h = gl.createShader(k);
    gl.shaderSource(h, header + src);
    gl.compileShader(h);
    gl.attachShader(p, h);
    shaders.push(h);
  }
  gl.linkProgram(p);
  function check() {
    if (gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    const failed = shaders.find((h) => !gl.getShaderParameter(h, gl.COMPILE_STATUS));
    throw Error(failed ? gl.getShaderInfoLog(failed) : gl.getProgramInfoLog(p));
  }
  const names = [
    "a",
    "tilt",
    "t",
    "screen",
    "scale",
    "shadowTex",
    "sceneTex",
    "zTex",
    "mirrorTex",
    "mirrorPass",
    "alpsTex",
    "day",
    "mirrorZ",
    "roomTex",
    "woodTex",
    "fire",
    "fireTex",
    "litTex",
    "roomBase",
    "roomLeft",
    "roomRight",
    "roomDepth",
  ];
  const use = () => {
    if (!u) {
      check();
      u = names.map((n) => gl.getUniformLocation(p, n));
    }
    gl.useProgram(p);
    gl.uniform1f(u[0], state.yaw);
    gl.uniform1f(u[1], state.tilt);
    gl.uniform1f(u[2], state.t);
    gl.uniform2f(u[3], canvas.width, canvas.height);
    gl.uniform1f(u[4], state.scale);
    gl.uniform1i(u[5], 1);
    gl.uniform1i(u[6], 0);
    gl.uniform1i(u[7], 2);
    gl.uniform1i(u[8], 3);
    gl.uniform1i(u[9], state.reflecting ? 1 : 0);
    gl.uniform1i(u[10], 4);
    gl.uniform1f(u[11], state.day * state.day * (3 - 2 * state.day));
    gl.uniform1i(u[12], 5);
    gl.uniform1i(u[13], 6);
    gl.uniform1i(u[14], 7);
    gl.uniform2f(u[15], ...state.fire);
    for (let i = 8; i < 14; i++) gl.uniform1i(u[8 + i], i);
  };
  use.uniform = (name) => gl.getUniformLocation(p, name);
  return use;
}
export function buffer(arr, sizes) {
  let vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  let b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    arr instanceof Float32Array ? arr : new Float32Array(arr),
    gl.STATIC_DRAW,
  );
  let stride = sizes.reduce((a, b) => a + b), offset = 0;
  sizes.forEach((n, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, offset * 4);
    offset += n;
  });
  return (update) => {
    gl.bindVertexArray(vao);
    if (update) {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, update);
    }
  };
}

export function texSettings() {
  for (let k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
    gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  }
  for (let k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  }
}
