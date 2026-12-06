// Every tuning number, colour and layout rect in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size. The scene is the lamp room of Gullrock Lighthouse: the floor the
// keeper walks runs along y=556, the dialogue bar sits above the inventory strip.
export const FIELD = { width: 1280, height: 720, floorY: 556 };

export const WALK = { speed: 270, arrive: 6 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const SCORE = {
  start: 1000,
  perSecond: 1,
  perClick: 3,
  stepBonus: 100, // each solved step: oil, fuse, light
};

export const RANKS = [
  { min: 1150, name: 'Keeper of the Light' },
  { min: 1000, name: 'First Mate of the Lamp' },
  { min: 800, name: 'Steady Hand' },
  { min: 0, name: 'Apprentice Still Learning' },
];

// The fleet closes one league every FLEET_STEP_S seconds of play. It never sinks the
// game: it is pressure in words only, so the game can never soft-lock.
export const FLEET_STEP_S = 45;
export const FLEET_LEAGUES = ['3 leagues off', '2 leagues off', '1 league off', 'at the rocks!'];

// Hotspot hit rects in logical scene coordinates (x, y, w, h).
export const HOTSPOTS = {
  window: { x: 118, y: 58, w: 316, h: 330, label: 'Window' },
  gull: { x: 296, y: 356, w: 130, h: 92, label: 'Gull' },
  lamp: { x: 556, y: 88, w: 168, h: 340, label: 'Lamp' },
  keyHook: { x: 462, y: 196, w: 66, h: 96, label: 'Brass key' },
  fuseBox: { x: 1046, y: 176, w: 118, h: 158, label: 'Fuse box' },
  workbench: { x: 962, y: 428, w: 288, h: 128, label: 'Workbench' },
  door: { x: 28, y: 296, w: 84, h: 260, label: 'Stairs down' },
};

// Where Wren stands to use each hotspot (floor x). The walk target for a click on a
// hotspot is its standX; a click on the floor walks to that x directly.
export const STAND_X = {
  window: 300,
  gull: 360,
  lamp: 640,
  keyHook: 500,
  fuseBox: 1100,
  workbench: 1100,
  door: 90,
};

export const PALETTE = {
  wall: '#4a3b2e',
  wallDark: '#33261d',
  wallLight: '#6b563f',
  floor: '#5d4327',
  floorDark: '#47311c',
  rug: '#8e2f32',
  rugGold: '#d9a441',
  brass: '#c9973f',
  brassDark: '#8a6524',
  brassLight: '#f2cd7a',
  glass: '#1d3a4d',
  night: '#0d1b2e',
  sea: '#14344a',
  moon: '#f4ead2',
  lampGlow: '#ffb347',
  lampCore: '#fff3c4',
  parchment: '#f2e3c0',
  parchmentDark: '#d9c49a',
  ink: '#2b2018',
  wood: '#3a2a1a',
  woodLight: '#54401f',
  wrenCoat: '#e8b73a',
  wrenCoatDark: '#b8892a',
  wrenSkin: '#e8b98d',
  gullWhite: '#f4f1e8',
  gullGrey: '#9aa0a8',
  gullBeak: '#e8862e',
  text: '#f4ead2',
  muted: '#b8a88a',
  accent: '#ffb347',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** localStorage key for the best score (this browser only). */
export const BEST_KEY = 'wren-last-light.best';
