import { gl } from "../core/canvas.js";
import { ic, indices, releaseGeometry, vertexCount, vertexFloats, vertices } from "../scene/geometry.js";
import { sceneEnd } from "../scene/index.js";
// The room comes after the scene, so that each has its own part of the buffers.
import { drawEnd, drawStart, firstVertex, shadowEnd, shadowStart } from "../scene/room/index.js";

if (vertexCount * vertexFloats > vertices.length || ic > indices.length) {
  throw Error("geometry capacity");
}

function upload(vertexStart, vertexEnd, indexStart, indexEnd) {
  const vao = gl.createVertexArray(), buffers = [gl.createBuffer(), gl.createBuffer()];
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    vertices.subarray(vertexStart * vertexFloats, vertexEnd * vertexFloats),
    gl.STATIC_DRAW,
  );
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[1]);
  const part = indices.subarray(indexStart, indexEnd);
  if (vertexStart) part.forEach((v, i) => part[i] = v - vertexStart);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, part, gl.STATIC_DRAW);
  // Matches the vertex layout described in geometry.js.
  [
    [3, gl.FLOAT, false, 0],
    [4, gl.INT_2_10_10_10_REV, true, 12],
    [3, gl.UNSIGNED_BYTE, true, 16],
    [1, gl.SHORT, false, 20],
  ].forEach(([size, type, normalized, offset], i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, type, normalized, vertexFloats * 4, offset);
  });
  return { vao, buffers };
}

const scene = upload(0, firstVertex, 0, sceneEnd);
const room = upload(firstVertex, vertexCount, shadowStart, drawEnd);
releaseGeometry();

export function mesh() {
  gl.bindVertexArray(scene.vao);
}

const drawRange = (from, to) =>
  gl.drawElements(gl.TRIANGLES, to - from, gl.UNSIGNED_INT, 4 * (from - shadowStart));
export const roomMesh = {
  bind: () => gl.bindVertexArray(room.vao),
  drawShadows: () => drawRange(shadowStart, shadowEnd),
  draw: () => drawRange(drawStart, drawEnd),
  free() {
    gl.deleteVertexArray(room.vao);
    room.buffers.forEach((buffer) => gl.deleteBuffer(buffer));
  },
};
