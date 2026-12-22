import { $ } from "./core/canvas.js";
import { max, min } from "./core/math.js";
import { state } from "./core/state.js";

const button = $("daylight"), storageKey = "christmas-snow-globe.daytime", duration = 2.8;

function show() {
  const label = state.daytime ? "切换到夜晚" : "切换到白天";
  button.title = label + "（D）";
  button.setAttribute("aria-label", label);
  $("scene").classList.toggle("day", state.daytime);
}
export function toggleDaylight() {
  state.daytime = !state.daytime;
  show();
  // Storage can be blocked by the browser's privacy settings.
  try {
    localStorage.setItem(storageKey, state.daytime ? "1" : "0");
  } catch { /* The choice just is not remembered. */ }
}
export function updateDaylight(dt) {
  const step = dt / duration;
  state.day = state.daytime ? min(1, state.day + step) : max(0, state.day - step);
}

try {
  state.daytime = localStorage.getItem(storageKey) === "1";
} catch { /* Start at night. */ }
state.day = state.daytime ? 1 : 0;
show();
button.onclick = toggleDaylight;
// Keep presses away from the scene, and keep the focus so that Space still stirs the snow.
button.onpointerdown = (e) => e.stopPropagation();
button.onmousedown = (e) => e.preventDefault();
