import { canvas, gl } from "../core/canvas.js";
import { C, S } from "../core/math.js";
import { state } from "../core/state.js";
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
  return vao;
}

// The room is cut into runs of triangles with a box around each, to skip those out of view.
function measureChunks(start, end, size) {
  const chunks = [];
  for (let from = start; from < end; from += size) {
    const to = Math.min(end, from + size), low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9];
    for (let i = from; i < to; i++) {
      for (let j = 0; j < 3; j++) {
        const v = vertices[indices[i] * vertexFloats + j];
        low[j] = Math.min(low[j], v);
        high[j] = Math.max(high[j], v);
      }
    }
    chunks.push({ from, to, low, high });
  }
  return chunks;
}
// Repeats view() and proj() from common.glsl.
function isVisible({ low, high }) {
  const { yaw, tilt, scale } = state, outside = [0, 0, 0, 0];
  const wide = 2 * scale / canvas.width, tall = 2 * scale / canvas.height;
  for (let i = 0; i < 8; i++) {
    const x = (i & 1 ? high : low)[0], y = (i & 2 ? high : low)[1], z = (i & 4 ? high : low)[2];
    const deep = z * C(yaw) - x * S(yaw), w = 1 - (deep * C(tilt) + y * S(tilt)) / 2450;
    const X = (x * C(yaw) + z * S(yaw)) * wide, Y = (y * C(tilt) - deep * S(tilt) + 100) * tall;
    outside[0] += X > w;
    outside[1] += X < -w;
    outside[2] += Y > w;
    outside[3] += Y < -w;
  }
  return !outside.includes(8);
}

const scene = upload(0, firstVertex, 0, sceneEnd);
const chunks = measureChunks(drawStart, drawEnd, 9000);
const room = upload(firstVertex, vertexCount, shadowStart, drawEnd);
const roomVertices = vertexCount - firstVertex;
releaseGeometry();

export function mesh() {
  gl.bindVertexArray(scene);
}

const drawRange = (from, to) =>
  gl.drawElements(gl.TRIANGLES, to - from, gl.UNSIGNED_INT, 4 * (from - shadowStart));
export const roomMesh = {
  vertexCount: roomVertices,
  bind: () => gl.bindVertexArray(room),
  drawShadows: () => drawRange(shadowStart, shadowEnd),
  draw: () => drawRange(drawStart, drawEnd),
  drawVisible() {
    let from, to;
    for (const chunk of chunks) {
      if (!isVisible(chunk)) continue;
      if (chunk.from !== to) {
        if (to) drawRange(from, to);
        from = chunk.from;
      }
      to = chunk.to;
    }
    if (to) drawRange(from, to);
  },
};
