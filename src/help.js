import { $ } from "./core/canvas.js";

const button = $("help"), panel = $("tips");
let open = false;

function show() {
  button.setAttribute("aria-expanded", String(open));
  panel.setAttribute("aria-hidden", String(!open));
  button.classList.toggle("active", open);
  panel.classList.toggle("open", open);
}

export function toggleHelp() {
  open = !open;
  show();
}

export function closeHelp() {
  if (!open) return false;
  open = false;
  show();
  return true;
}

button.onclick = toggleHelp;
// Keep presses away from the scene, and keep the focus so that Space still stirs the snow.
button.onpointerdown = (e) => e.stopPropagation();
button.onmousedown = (e) => e.preventDefault();
panel.onpointerdown = (e) => e.stopPropagation();
panel.onwheel = (e) => e.stopPropagation();
