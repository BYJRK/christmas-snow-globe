import bgmUrl from "./assets/bgm.m4a";
import { $ } from "./core/canvas.js";
import { max, min } from "./core/math.js";

const button = $("music"), storageKey = "christmas-snow-globe.music";
const maxVolume = .5, fadeIn = .8, fadeOut = .25;
const gestureEvents = ["pointerdown", "click", "keydown"];

const audio = new Audio(bgmUrl);
audio.loop = true;
audio.preload = "metadata";
audio.volume = 0;

let enabled = true;
try {
  enabled = localStorage.getItem(storageKey) !== "0";
} catch { /* Start with music enabled. */ }

let playing = false, armed = false, level = 0;

function show() {
  const label = playing ? "关闭背景音乐" : "播放背景音乐";
  button.title = label + "（M）";
  button.setAttribute("aria-label", label);
  button.setAttribute("aria-pressed", String(playing));
  button.classList.toggle("playing", playing);
}

function save() {
  try {
    localStorage.setItem(storageKey, enabled ? "1" : "0");
  } catch { /* The choice just is not remembered. */ }
}

function disarm() {
  if (!armed) return;
  armed = false;
  for (const type of gestureEvents) window.removeEventListener(type, onGesture, true);
}

function arm() {
  if (armed || !enabled || playing) return;
  armed = true;
  for (const type of gestureEvents) window.addEventListener(type, onGesture, true);
}

function onGesture(e) {
  if (e.target?.closest?.("#music")) return;
  if (e.type === "keydown" && (e.code === "KeyM" || e.metaKey || e.ctrlKey || e.altKey)) return;
  disarm();
  if (enabled && !playing) play(true);
}

function play(optimistic) {
  disarm();
  if (optimistic) {
    playing = true;
    show();
  }
  audio.volume = level * maxVolume;
  const attempt = audio.play();
  if (!attempt) {
    playing = true;
    show();
    return;
  }
  attempt.then(() => {
    if (!enabled || (optimistic && !playing)) {
      audio.pause();
      return;
    }
    if (!playing) {
      playing = true;
      show();
    }
  }).catch(() => {
    if (optimistic && !playing) return;
    playing = false;
    show();
    if (enabled) arm();
  });
}

export function startMusic() {
  if (enabled && !playing) play(false);
}

export function toggleMusic() {
  disarm();
  if (playing) {
    enabled = false;
    playing = false;
    show();
    save();
  } else {
    enabled = true;
    save();
    play(true);
  }
}

export function updateMusic(dt) {
  if (playing) {
    if (level < 1) {
      level = min(1, level + dt / fadeIn);
      audio.volume = level * maxVolume;
    }
  } else if (level > 0) {
    level = max(0, level - dt / fadeOut);
    audio.volume = level * maxVolume;
    if (level === 0) audio.pause();
  } else if (!audio.paused) {
    audio.pause();
  }
}

audio.onpause = () => {
  if (playing) {
    playing = false;
    level = 0;
    show();
  }
};
audio.onplay = () => {
  if (!playing && enabled && level === 0) {
    playing = true;
    show();
  }
};

show();
button.onclick = toggleMusic;
// Keep presses away from the scene, and keep the focus so that Space still stirs the snow.
button.onpointerdown = (e) => e.stopPropagation();
button.onmousedown = (e) => e.preventDefault();
