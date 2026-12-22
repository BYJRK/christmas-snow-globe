export const startYaw = .39, startTilt = .135;

// Everything that changes at runtime and is shared between modules.
export const state = {
  // View
  yaw: startYaw,
  tilt: startTilt,
  zoom: 1,
  scale: 1,
  quality: 1,
  // Motion
  t: 0,
  speed: 0,
  shake: 0,
  auto: false,
  drag: null,
  // Daylight: the chosen mode, and how far the light has moved from night (0) to day (1)
  daytime: false,
  day: 0,
  // Brightness of the left and right half of the fire, around 1
  fire: [1, 1],
  // Rendering
  reflecting: false,
  capture: false,
};
