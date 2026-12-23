import { $, canvas, resize } from "./core/canvas.js";
import { hypot, max, min, PI } from "./core/math.js";
import { startTilt, startYaw, state } from "./core/state.js";
import { toggleDaylight } from "./daylight.js";
import { closeHelp, toggleHelp } from "./help.js";
import { toggleMusic } from "./music.js";

const pointers = new Map();
// A second tap within this time is a double tap; a single tap acts once it has passed.
const doubleTapTime = 300, farthest = .42;
let tapTimer = 0, doubleTap = false, pinch;
function cancelTap() {
  clearTimeout(tapTimer);
  tapTimer = 0;
}
function beginDrag(x, y, travel = 0) {
  state.drag = {
    x,
    y,
    yaw: state.yaw,
    tilt: state.tilt,
    lastX: x,
    lastTime: performance.now(),
    travel,
  };
  state.speed = 0;
}
function fingerDistance() {
  const [p, q] = pointers.values();
  return max(2, hypot(p.x - q.x, p.y - q.y));
}
$("scene").onpointerdown = (e) => {
  if (e.button !== 0) return;
  if (closeHelp()) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  $("scene").setPointerCapture(e.pointerId);
  doubleTap = pointers.size === 1 && tapTimer !== 0;
  cancelTap();
  if (pointers.size === 1) beginDrag(e.clientX, e.clientY);
  else {
    state.auto = false;
    pinch = { distance: fingerDistance(), zoom: state.zoom };
  }
};
window.onpointermove = (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size > 1) {
    state.zoom = max(farthest, min(1.85, pinch.zoom * fingerDistance() / pinch.distance));
    resize();
    return;
  }
  if (!state.drag) return;
  const ratio = PI / (820 * state.scale * innerWidth / canvas.width), now = performance.now();
  const dx = e.clientX - state.drag.x, dy = e.clientY - state.drag.y;
  state.drag.travel = max(state.drag.travel, hypot(dx, dy));
  if (state.drag.travel > 4) state.auto = false;
  state.yaw = state.drag.yaw + dx * ratio;
  state.tilt = max(.032, min(.37, state.drag.tilt + dy * ratio * .21));
  state.speed = max(
    -2.8,
    min(2.8, (e.clientX - state.drag.lastX) * ratio * 1000 / max(10, now - state.drag.lastTime)),
  );
  state.drag.lastX = e.clientX;
  state.drag.lastTime = now;
};
window.onpointerup = window.onpointercancel = (e) => {
  if (!pointers.delete(e.pointerId)) return;
  if (pointers.size === 1) {
    const p = pointers.values().next().value;
    beginDrag(p.x, p.y, 6);
    pinch = null;
  } else if (pointers.size === 0 && state.drag) {
    if (e.type === "pointercancel") state.speed = 0;
    else if (state.drag.travel < 5) {
      state.speed = 0;
      if (doubleTap) orbit();
      else {
        tapTimer = setTimeout(() => {
          tapTimer = 0;
          state.shake = 1;
        }, doubleTapTime);
      }
    } else if (performance.now() - state.drag.lastTime > 80) state.speed = 0;
    state.drag = null;
  }
};
function orbit() {
  cancelTap();
  state.auto = !state.auto;
  state.speed = 0;
}
window.onresize = resize;
window.onwheel = (e) => {
  state.zoom = min(1.85, max(farthest, state.zoom * Math.exp(-e.deltaY * .001)));
  resize();
};
window.onkeydown = (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  // A focused button handles its own keys.
  if (e.target.closest?.("button") && (e.key === " " || e.key === "Enter")) return;
  if (e.key === "ArrowLeft") state.yaw -= PI / 12;
  if (e.key === "ArrowRight") state.yaw += PI / 12;
  if (e.key === " ") state.shake = 1;
  if (e.key === "Home") {
    cancelTap();
    state.yaw = startYaw;
    state.speed = 0;
    state.auto = false;
    state.tilt = startTilt;
    state.zoom = 1;
    resize();
  }
  if (e.key === "Enter" && !e.repeat) orbit();
  if (e.code === "KeyD" && !e.repeat) toggleDaylight();
  if (e.code === "KeyM" && !e.repeat) toggleMusic();
  if (e.code === "KeyP" && !e.repeat) state.capture = true;
  if (e.key === "?" && !e.repeat) toggleHelp();
  if (e.key === "Escape") closeHelp();
};
if (location.hash) state.yaw = (Number(location.hash.slice(1)) || 0) * PI / 180;
