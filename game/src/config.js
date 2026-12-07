// Every tuning number, colour and piece of text in one place. The scene is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size. The game is "Mara and the Last Lantern": one painted
// room, a lighthouse keeper's cottage at dusk, where Mara must light the great
// lantern before the night storm reaches the ships.

export const FIELD = { width: 1280, height: 720, floorY: 560 };

/** The dialogue bar (top of the HUD) and the inventory strip (bottom of the HUD). */
export const HUD = { dialogueY: 592, dialogueH: 64, inventoryY: 656, inventoryH: 64 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Mara, the player character: a young keeper in a yellow hooded raincoat. */
export const MARA = {
  width: 54,
  height: 118,
  walkSpeed: 260,
  /** How close Mara must stand to a hotspot before she uses it. */
  reach: 150,
};

export const PALETTE = {
  wall: '#6b4a2f',
  wallDark: '#54371f',
  wainscot: '#4a2e1a',
  floor: '#7a5233',
  floorDark: '#654222',
  rug: '#8e3b3b',
  rugEdge: '#c9a35f',
  fireplaceStone: '#8d8578',
  fire: '#ff9a3c',
  fireCore: '#ffd23c',
  windowNight: '#1d2f4d',
  sea: '#22406b',
  brass: '#c9a35f',
  brassDark: '#8a6d33',
  lanternGlass: '#ffe9a8',
  tableWood: '#5d3d22',
  cupboard: '#4e3018',
  curtain: '#7d2e2e',
  armchair: '#5a3a5e',
  bramCoat: '#3f5a44',
  bramBeard: '#e8e2d4',
  maraCoat: '#e8b93c',
  maraCoatDark: '#c79a22',
  maraSkin: '#f2c9a0',
  catGrey: '#9aa0a8',
  panel: '#1d1410',
  panelEdge: '#c9a35f',
  text: '#f4ead8',
  muted: '#b9a98c',
  hotspot: '#ffd23c',
  beam: '#fff3b0',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Hotspots in the room, in the order Tab cycles them. `floorX` is where Mara stands to use one. */
export const HOTSPOTS = [
  { id: 'door', label: 'Storm door', x: 30, y: 210, w: 110, h: 350, floorX: 95 },
  { id: 'fireplace', label: 'Fireplace', x: 170, y: 260, w: 210, h: 300, floorX: 275 },
  { id: 'bram', label: 'Old Bram', x: 420, y: 340, w: 180, h: 220, floorX: 510 },
  { id: 'lantern', label: 'The great lantern', x: 660, y: 330, w: 220, h: 230, floorX: 770 },
  { id: 'curtain', label: 'Heavy curtain', x: 875, y: 100, w: 65, h: 250, floorX: 905 },
  { id: 'window', label: 'Storm window', x: 940, y: 90, w: 210, h: 240, floorX: 1045 },
  { id: 'cupboard', label: 'Cupboard', x: 1160, y: 200, w: 105, h: 360, floorX: 1180 },
];

/** Inventory items. `icon` names the little drawing render.js paints in the slot. */
export const ITEMS = {
  rag: { id: 'rag', name: 'Dry rag', icon: 'rag', blurb: 'A dry rag, good for wiping a wick.' },
  oil: { id: 'oil', name: 'Brass oil can', icon: 'oil', blurb: 'The last of the lamp oil.' },
  flint: { id: 'flint', name: "Bram's flint", icon: 'flint', blurb: 'Old Bram’s flint and steel.' },
};

/** Mara starts with only the rag; the oil and the flint are earned in the story. */
export const STARTING_ITEMS = ['rag'];

/** The objective line shown at the top of the screen. */
export const OBJECTIVE = 'Light the great lantern before the storm reaches the ships.';
