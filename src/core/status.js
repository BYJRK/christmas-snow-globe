const scene = document.getElementById("scene"), status = document.getElementById("status");

export function showStatus(text) {
  status.textContent = text;
  scene.classList.remove("ready");
}

export function hideStatus() {
  scene.classList.add("ready");
}
