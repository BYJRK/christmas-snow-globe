const pointers = new Map();
let tap, pinch, previous, orbitPhase = 0, orbitOffset = 0, capture = false;
function beginDrag(x, y, travel = 0) {
  drag = { x, y, yaw, tilt, lastX: x, lastTime: performance.now(), travel };
  speed = 0;
}
function fingerDistance() {
  const [p, q] = pointers.values();
  return max(2, hypot(p.x - q.x, p.y - q.y));
}
$("scene").onpointerdown = (e) => {
  if (e.button !== 0) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  $("scene").setPointerCapture(e.pointerId);
  if (pointers.size === 1) beginDrag(e.clientX, e.clientY);
  else {
    auto = false;
    pinch = { distance: fingerDistance(), zoom };
    clearTimeout(tap);
  }
};
onpointermove = (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size > 1) {
    zoom = max(.75, min(1.85, pinch.zoom * fingerDistance() / pinch.distance));
    resize();
    return;
  }
  if (!drag) return;
  const ratio = PI / (820 * scale * innerWidth / canvas.width), now = performance.now();
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.travel = max(drag.travel, hypot(dx, dy));
  if (drag.travel > 4) auto = false;
  yaw = drag.yaw + dx * ratio;
  tilt = max(.032, min(.37, drag.tilt + dy * ratio * .21));
  speed = max(
    -2.8,
    min(2.8, (e.clientX - drag.lastX) * ratio * 1000 / max(10, now - drag.lastTime)),
  );
  drag.lastX = e.clientX;
  drag.lastTime = now;
};
onpointerup = onpointercancel = (e) => {
  if (!pointers.delete(e.pointerId)) return;
  if (pointers.size === 1) {
    const p = pointers.values().next().value;
    beginDrag(p.x, p.y, 6);
    pinch = null;
  } else if (pointers.size === 0 && drag) {
    if (e.type === "pointercancel") speed = 0;
    else if (drag.travel < 5) {
      speed = 0;
      clearTimeout(tap);
      tap = setTimeout(() => shake = 1, 240);
    } else if (performance.now() - drag.lastTime > 80) speed = 0;
    drag = null;
  }
};
function orbit() {
  clearTimeout(tap);
  auto = !auto;
  speed = 0;
}
ondblclick = orbit;
onkeydown = (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "ArrowLeft") yaw -= PI / 12;
  if (e.key === "ArrowRight") yaw += PI / 12;
  if (e.key === " ") shake = 1;
  if (e.key === "Home") {
    clearTimeout(tap);
    yaw = startYaw;
    speed = 0;
    auto = false;
    tilt = startTilt;
    zoom = 1;
    resize();
  }
  if (e.key === "Enter" && !e.repeat) orbit();
  if (e.code === "KeyP" && !e.repeat) capture = true;
};
if (location.hash) yaw = (Number(location.hash.slice(1)) || 0) * PI / 180;
function saveFrame() {
  capture = false;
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
  let dt = previous === undefined ? 0 : min(.1, (ms - previous) * .001);
  previous = ms;
  t += dt;
  if (!drag && auto) {
    orbitPhase += dt * .31;
    const offset = .034 * Math.sin(orbitPhase);
    tilt = min(.37, max(.032, tilt + offset - orbitOffset));
    orbitOffset = offset;
  }
  if (!drag) {
    yaw = (yaw + dt * (auto ? .127 : speed)) % T;
    speed *= Math.exp(-5 * dt);
  }
  update(dt);
  shake *= Math.exp(-1.33 * dt);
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
  if (capture) saveFrame();
  gl.depthMask(true);
  requestAnimationFrame(render);
}
requestAnimationFrame(render);

