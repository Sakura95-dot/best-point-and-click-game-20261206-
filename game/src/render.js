// Everything the player sees, painted on one canvas: the cottage room, the storm
// outside the window, Mara, Old Bram, Pip the cat, the hotspots, the dialogue bar
// and the inventory strip. All art is drawn in code — no images, no files. The
// scene is a fixed 1280x720 logical area scaled to the window.

import { FIELD, HUD, HOTSPOTS, ITEMS, MARA, PALETTE, FONT, UI_FONT, OBJECTIVE } from './config.js';
import { WIN_TITLE, WIN_LINE, TITLE_LINE } from './dialogue.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';

/** Inventory slot geometry, laid out by drawInventory and read back by input. */
let slotRects = [];
export function getSlotRects() {
  return slotRects;
}

/** Rounded-rectangle path helper. */
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Wrap `text` to lines that fit `maxWidth` at the current font. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width <= maxWidth || line === '') line = trial;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  /** Fit the 1280x720 logical scene into the canvas, letterboxed. */
  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    return { scale, ox, oy };
  }

  /** Convert canvas CSS pixels to logical game coordinates. */
  function toLogical(px, py) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    return { x: (px * dpr - ox) / scale, y: (py * dpr - oy) / scale };
  }

  function drawWalls() {
    // Wooden plank walls.
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.floorY);
    ctx.fillStyle = PALETTE.wallDark;
    for (let y = 46; y < FIELD.floorY; y += 46) ctx.fillRect(0, y, FIELD.width, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let x = 90; x < FIELD.width; x += 190) ctx.fillRect(x, 0, 2, FIELD.floorY);
    // Wainscot and floor.
    ctx.fillStyle = PALETTE.wainscot;
    ctx.fillRect(0, 470, FIELD.width, 90);
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, FIELD.floorY, FIELD.width, HUD.dialogueY - FIELD.floorY);
    ctx.fillStyle = PALETTE.floorDark;
    for (let y = FIELD.floorY + 12; y < HUD.dialogueY; y += 14) ctx.fillRect(0, y, FIELD.width, 2);
    // Rug.
    ctx.fillStyle = PALETTE.rug;
    rr(ctx, 480, 520, 340, 66, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.rugEdge;
    ctx.lineWidth = 4;
    ctx.stroke();
    // The storm door, far left: arched, iron-bound, rattling in its frame.
    ctx.fillStyle = '#3d2412';
    ctx.beginPath();
    ctx.moveTo(30, 560);
    ctx.lineTo(30, 260);
    ctx.quadraticCurveTo(85, 200, 140, 260);
    ctx.lineTo(140, 560);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2c1a0c';
    ctx.lineWidth = 3;
    for (let y = 280; y < 560; y += 56) {
      ctx.beginPath();
      ctx.moveTo(30, y);
      ctx.lineTo(140, y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(85, 215);
    ctx.lineTo(85, 560);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(122, 420, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c4a6b';
    ctx.beginPath();
    ctx.arc(85, 300, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(85, 300, 14, 0, Math.PI * 2);
    ctx.stroke();
    // Framed pictures and a hanging lamp.
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(620, 60, 90, 70);
    ctx.fillStyle = '#2c4a6b';
    ctx.fillRect(628, 68, 74, 54);
    ctx.fillStyle = '#e8d9a0';
    ctx.beginPath();
    ctx.arc(665, 95, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c1f12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(760, 0);
    ctx.lineTo(760, 56);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(738, 56);
    ctx.lineTo(782, 56);
    ctx.lineTo(772, 84);
    ctx.lineTo(748, 84);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.lanternGlass;
    ctx.beginPath();
    ctx.ellipse(760, 100, 12, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawWindow(state, t) {
    const lit = state.flags.lit;
    ctx.save();
    // Arched window frame.
    ctx.beginPath();
    ctx.moveTo(940, 330);
    ctx.lineTo(940, 150);
    ctx.quadraticCurveTo(940, 90, 1045, 90);
    ctx.quadraticCurveTo(1150, 90, 1150, 150);
    ctx.lineTo(1150, 330);
    ctx.closePath();
    ctx.clip();
    // Night sky and sea.
    const sky = ctx.createLinearGradient(0, 90, 0, 330);
    sky.addColorStop(0, '#0e1c33');
    sky.addColorStop(1, PALETTE.windowNight);
    ctx.fillStyle = sky;
    ctx.fillRect(940, 90, 210, 240);
    ctx.fillStyle = '#e8d9a0';
    ctx.beginPath();
    ctx.arc(1090, 130, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(940, 230, 210, 100);
    ctx.strokeStyle = 'rgba(220,235,255,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const y = 248 + i * 20;
      ctx.beginPath();
      for (let x = 940; x <= 1150; x += 14) ctx.lineTo(x, y + Math.sin(x * 0.05 + t * 2 + i * 2) * 3);
      ctx.stroke();
    }
    // The lighthouse on its rock, and its beam once the lantern burns.
    // A pale tower with red bands, so it reads at a glance against the night sea.
    ctx.fillStyle = '#3a3f4a';
    ctx.beginPath();
    ctx.moveTo(972, 252);
    ctx.lineTo(1018, 252);
    ctx.lineTo(1010, 238);
    ctx.lineTo(980, 238);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8e2d4';
    ctx.beginPath();
    ctx.moveTo(980, 240);
    ctx.lineTo(1010, 240);
    ctx.lineTo(1006, 178);
    ctx.lineTo(984, 178);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a83c3c';
    ctx.beginPath();
    ctx.moveTo(982, 222);
    ctx.lineTo(1008, 222);
    ctx.lineTo(1007, 206);
    ctx.lineTo(983, 206);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = lit ? PALETTE.beam : '#3a3f4a';
    ctx.fillRect(981, 164, 28, 14);
    if (lit) {
      const angle = Math.sin(t * 0.6) * 0.5;
      ctx.save();
      ctx.translate(995, 169);
      ctx.rotate(angle);
      const beam = ctx.createLinearGradient(0, 0, -160, 0);
      beam.addColorStop(0, 'rgba(255,243,176,0.85)');
      beam.addColorStop(1, 'rgba(255,243,176,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(-160, -26);
      ctx.lineTo(-160, 26);
      ctx.lineTo(0, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Rain streaks, deterministic in time so staged shots never change.
    ctx.strokeStyle = 'rgba(200,215,240,0.35)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 26; i += 1) {
      const rx = 940 + ((i * 83 + t * 260) % 210);
      const ry = 90 + ((i * 47 + t * 420) % 240);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 14);
      ctx.stroke();
    }
    ctx.restore();
    // Frame and crossbars.
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(940, 330);
    ctx.lineTo(940, 150);
    ctx.quadraticCurveTo(940, 90, 1045, 90);
    ctx.quadraticCurveTo(1150, 90, 1150, 150);
    ctx.lineTo(1150, 330);
    ctx.closePath();
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(1045, 90);
    ctx.lineTo(1045, 330);
    ctx.moveTo(940, 210);
    ctx.lineTo(1150, 210);
    ctx.stroke();
  }

  function drawCurtain(state) {
    const found = state.flags.catFound;
    ctx.fillStyle = PALETTE.curtain;
    ctx.beginPath();
    ctx.moveTo(875, 100);
    ctx.lineTo(940, 100);
    ctx.lineTo(934, 350);
    ctx.lineTo(881, 350);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let x = 888; x < 935; x += 12) ctx.fillRect(x, 100, 4, 250);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(872, 96, 72, 8);
    if (!found) {
      // Pip's tail peeks out from behind the curtain.
      ctx.strokeStyle = PALETTE.catGrey;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(934, 330);
      ctx.quadraticCurveTo(952, 340, 946, 356);
      ctx.stroke();
    }
  }

  function drawFireplace(t) {
    ctx.fillStyle = PALETTE.fireplaceStone;
    rr(ctx, 170, 260, 210, 300, 8);
    ctx.fill();
    ctx.fillStyle = '#1a1210';
    ctx.beginPath();
    ctx.moveTo(210, 560);
    ctx.lineTo(210, 430);
    ctx.quadraticCurveTo(275, 380, 340, 430);
    ctx.lineTo(340, 560);
    ctx.closePath();
    ctx.fill();
    // Flames, flickering with time.
    for (let i = 0; i < 3; i += 1) {
      const flick = Math.sin(t * 7 + i * 2.1) * 4;
      const fx = 245 + i * 30;
      const fh = 52 + flick + (i === 1 ? 14 : 0);
      ctx.fillStyle = i === 1 ? PALETTE.fireCore : PALETTE.fire;
      ctx.beginPath();
      ctx.moveTo(fx - 14, 545);
      ctx.quadraticCurveTo(fx - 10, 545 - fh, fx, 540 - fh - 12);
      ctx.quadraticCurveTo(fx + 10, 545 - fh, fx + 14, 545);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#6b5a44';
    ctx.fillRect(230, 545, 90, 10);
    // Mantel: a clock and two candles.
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(160, 246, 230, 18);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(275, 228, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1210';
    ctx.beginPath();
    ctx.arc(275, 228, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8d9a0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(275, 228);
    ctx.lineTo(275, 218);
    ctx.moveTo(275, 228);
    ctx.lineTo(283, 232);
    ctx.stroke();
  }

  function drawCupboard(state) {
    const open = state.flags.oilFound;
    ctx.fillStyle = PALETTE.cupboard;
    rr(ctx, 1160, 200, 105, 360, 6);
    ctx.fill();
    ctx.fillStyle = open ? '#2c1a0c' : '#3d2412';
    ctx.fillRect(1172, 214, 81, 332);
    if (open) {
      // Doors swung open, shelf empty: the oil is gone.
      ctx.fillStyle = PALETTE.cupboard;
      ctx.fillRect(1150, 214, 12, 160);
      ctx.fillRect(1253, 214, 12, 160);
      ctx.fillStyle = '#5d3d22';
      ctx.fillRect(1172, 300, 81, 6);
    } else {
      ctx.strokeStyle = '#2c1a0c';
      ctx.lineWidth = 3;
      ctx.strokeRect(1172, 214, 81, 332);
      ctx.beginPath();
      ctx.moveTo(1212, 214);
      ctx.lineTo(1212, 546);
      ctx.stroke();
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(1204, 380, 5, 0, Math.PI * 2);
      ctx.arc(1220, 380, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTableAndLantern(state, t) {
    // Table.
    ctx.fillStyle = PALETTE.tableWood;
    ctx.fillRect(660, 470, 220, 14);
    ctx.fillRect(676, 484, 12, 76);
    ctx.fillRect(852, 484, 12, 76);
    // Books and a mug.
    ctx.fillStyle = '#5a3a5e';
    ctx.fillRect(690, 448, 46, 10);
    ctx.fillStyle = '#3f5a44';
    ctx.fillRect(694, 438, 40, 10);
    ctx.fillStyle = '#8e3b3b';
    ctx.fillRect(836, 452, 22, 18);
    // The great lantern.
    const lx = 770;
    const ly = 400;
    const lit = state.flags.lit;
    if (lit) {
      const glow = ctx.createRadialGradient(lx, ly, 10, lx, ly, 150 + Math.sin(t * 5) * 10);
      glow.addColorStop(0, 'rgba(255,233,168,0.55)');
      glow.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, 160, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(lx - 26, 462, 52, 10);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(lx - 22, 462);
    ctx.lineTo(lx - 16, 420);
    ctx.lineTo(lx + 16, 420);
    ctx.lineTo(lx + 22, 462);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = lit ? PALETTE.lanternGlass : 'rgba(120,130,140,0.55)';
    ctx.beginPath();
    ctx.moveTo(lx - 14, 420);
    ctx.lineTo(lx - 10, 386);
    ctx.lineTo(lx + 10, 386);
    ctx.lineTo(lx + 14, 420);
    ctx.closePath();
    ctx.fill();
    if (lit) {
      const flick = Math.sin(t * 9) * 3;
      ctx.fillStyle = PALETTE.fireCore;
      ctx.beginPath();
      ctx.ellipse(lx, 406 + flick * 0.3, 6, 12 + flick, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(lx - 12, 386);
    ctx.lineTo(lx, 368);
    ctx.lineTo(lx + 12, 386);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(lx, 366, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBram(state, t) {
    const bx = 510;
    const by = 470;
    // Armchair.
    ctx.fillStyle = PALETTE.armchair;
    rr(ctx, bx - 78, by - 120, 156, 150, 18);
    ctx.fill();
    ctx.fillStyle = '#4a2e4e';
    rr(ctx, bx - 88, by - 60, 26, 80, 10);
    ctx.fill();
    rr(ctx, bx + 62, by - 60, 26, 80, 10);
    ctx.fill();
    // Bram: round old keeper, flat cap, white beard, pipe.
    ctx.fillStyle = PALETTE.bramCoat;
    ctx.beginPath();
    ctx.ellipse(bx, by - 52, 42, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.maraSkin;
    ctx.beginPath();
    ctx.arc(bx, by - 118, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.bramBeard;
    ctx.beginPath();
    ctx.moveTo(bx - 22, by - 112);
    ctx.quadraticCurveTo(bx - 20, by - 78, bx, by - 74);
    ctx.quadraticCurveTo(bx + 20, by - 78, bx + 22, by - 112);
    ctx.quadraticCurveTo(bx, by - 100, bx - 22, by - 112);
    ctx.closePath();
    ctx.fill();
    // Eyes and nose.
    ctx.fillStyle = '#1a1210';
    ctx.beginPath();
    ctx.arc(bx - 9, by - 122, 2.5, 0, Math.PI * 2);
    ctx.arc(bx + 9, by - 122, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Flat cap.
    ctx.fillStyle = '#2e4a33';
    ctx.beginPath();
    ctx.ellipse(bx, by - 138, 30, 10, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(bx - 30, by - 140, 60, 6);
    // Pipe with a wisp of smoke.
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx + 14, by - 100);
    ctx.lineTo(bx + 34, by - 92);
    ctx.stroke();
    ctx.fillStyle = '#5d3d22';
    ctx.beginPath();
    ctx.arc(bx + 36, by - 92, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,220,220,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + 36, by - 98);
    ctx.quadraticCurveTo(bx + 30 + Math.sin(t * 2) * 4, by - 118, bx + 38, by - 132);
    ctx.stroke();
    // A book in his lap when he has nothing to say.
    if (!state.flags.catFound) {
      ctx.fillStyle = '#7d2e2e';
      ctx.fillRect(bx - 24, by - 40, 48, 8);
    }
  }

  function drawCat(state, t) {
    if (!state.flags.catFound) return;
    // Pip asleep by the fire, tail curled, breathing slowly.
    const breathe = Math.sin(t * 1.5) * 1.5;
    const cx = 400;
    const cy = 548;
    ctx.fillStyle = PALETTE.catGrey;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 30, 14 + breathe * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - 28, cy - 8, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 36, cy - 16);
    ctx.lineTo(cx - 32, cy - 26);
    ctx.lineTo(cx - 28, cy - 16);
    ctx.closePath();
    ctx.moveTo(cx - 24, cy - 17);
    ctx.lineTo(cx - 20, cy - 27);
    ctx.lineTo(cx - 16, cy - 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.catGrey;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + 28, cy + 4);
    ctx.quadraticCurveTo(cx + 44, cy + 8, cx + 40, cy - 8);
    ctx.stroke();
  }

  function drawMara(state, t) {
    const walking = state.walkTarget !== null;
    const bob = walking ? Math.abs(Math.sin(t * 10)) * 3 : 0;
    const x = state.maraX;
    const y = FIELD.floorY - bob;
    const dir = state.maraFacing;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Boots.
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(-14, -14, 12, 14);
    ctx.fillRect(4, -14, 12, 14);
    // Yellow raincoat, the silhouette that reads across the room.
    ctx.fillStyle = PALETTE.maraCoat;
    ctx.beginPath();
    ctx.moveTo(-22, -16);
    ctx.quadraticCurveTo(-26, -78, -12, -84);
    ctx.lineTo(12, -84);
    ctx.quadraticCurveTo(26, -78, 22, -16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.maraCoatDark;
    ctx.fillRect(-22, -20, 44, 5);
    // Arm reaching toward where she faces.
    ctx.strokeStyle = PALETTE.maraCoat;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(10, -66);
    ctx.lineTo(26, -48);
    ctx.stroke();
    // Hood and face.
    ctx.fillStyle = PALETTE.maraCoat;
    ctx.beginPath();
    ctx.arc(0, -100, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.maraSkin;
    ctx.beginPath();
    ctx.arc(6, -98, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1210';
    ctx.beginPath();
    ctx.arc(12, -100, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHotspotMarkers(state, t) {
    // A soft golden sparkle over each hotspot that still has something to do,
    // so the scene reads at a glance as a point-and-click game.
    for (const spot of HOTSPOTS) {
      let done = false;
      if (spot.id === 'cupboard') done = state.flags.oilFound;
      if (spot.id === 'curtain') done = state.flags.catFound;
      if (spot.id === 'lantern') done = state.flags.lit;
      if (done) continue;
      const pulse = 0.55 + Math.sin(t * 3 + spot.x) * 0.25;
      const cx = spot.x + spot.w / 2;
      const cy = spot.y + 16;
      ctx.fillStyle = `rgba(255,210,60,${pulse})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(255,210,60,${pulse * 0.7})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Hover: outline the hotspot and name it beside the cursor.
    const hovered = state.hovered;
    if (hovered) {
      ctx.strokeStyle = PALETTE.hotspot;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      rr(ctx, hovered.x - 4, hovered.y - 4, hovered.w + 8, hovered.h + 8, 12);
      ctx.stroke();
      ctx.setLineDash([]);
      const label = state.selected
        ? `Use ${ITEMS[state.selected].name} on ${hovered.label}`
        : hovered.label;
      ctx.font = `600 17px ${UI_FONT}`;
      const w = ctx.measureText(label).width + 20;
      const lx = Math.min(Math.max(hovered.x + hovered.w / 2 - w / 2, 8), FIELD.width - w - 8);
      const ly = Math.max(hovered.y - 34, 8);
      ctx.fillStyle = 'rgba(20,14,10,0.9)';
      rr(ctx, lx, ly, w, 26, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.hotspot;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + w / 2, ly + 14);
    }
  }

  function drawItemIcon(itemId, x, y, size) {
    const s = size / 56;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (itemId === 'rag') {
      ctx.fillStyle = '#e8e2d4';
      ctx.beginPath();
      ctx.moveTo(8, 18);
      ctx.quadraticCurveTo(28, 10, 48, 18);
      ctx.lineTo(46, 40);
      ctx.quadraticCurveTo(28, 46, 10, 40);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#b9a98c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = '#9db8d6';
      ctx.beginPath();
      ctx.moveTo(14, 28);
      ctx.lineTo(42, 26);
      ctx.stroke();
    } else if (itemId === 'oil') {
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.moveTo(14, 20);
      ctx.lineTo(38, 20);
      ctx.lineTo(38, 44);
      ctx.lineTo(14, 44);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.brassDark;
      ctx.fillRect(22, 12, 10, 8);
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(38, 24);
      ctx.quadraticCurveTo(50, 22, 50, 12);
      ctx.stroke();
      ctx.fillStyle = PALETTE.lanternGlass;
      ctx.beginPath();
      ctx.arc(26, 32, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (itemId === 'flint') {
      ctx.fillStyle = '#6b6f75';
      ctx.beginPath();
      ctx.moveTo(12, 34);
      ctx.lineTo(22, 16);
      ctx.lineTo(40, 20);
      ctx.lineTo(44, 38);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c9c9c9';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(30, 44);
      ctx.lineTo(48, 28);
      ctx.stroke();
      ctx.fillStyle = PALETTE.fireCore;
      ctx.beginPath();
      ctx.moveTo(48, 22);
      ctx.lineTo(52, 14);
      ctx.lineTo(54, 24);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHud(state) {
    // Objective line, top left.
    ctx.font = `600 16px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillText(OBJECTIVE, 12, 26);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(OBJECTIVE, 11, 25);
    // Dialogue bar.
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, HUD.dialogueY, FIELD.width, HUD.dialogueH);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, HUD.dialogueY, FIELD.width, 2);
    ctx.font = `italic 20px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    const lines = wrapText(ctx, state.dialogue, FIELD.width - 40);
    lines.slice(0, 2).forEach((line, i) => {
      ctx.fillText(line, 20, HUD.dialogueY + 28 + i * 24);
    });
    // Inventory strip.
    ctx.fillStyle = '#241a12';
    ctx.fillRect(0, HUD.inventoryY, FIELD.width, HUD.inventoryH);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, HUD.inventoryY, FIELD.width, 2);
    ctx.font = `600 14px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Satchel', 16, HUD.inventoryY + 22);
    slotRects = [];
    const slotSize = 52;
    const gap = 10;
    const startX = 90;
    for (let i = 0; i < 3; i += 1) {
      const sx = startX + i * (slotSize + gap);
      const sy = HUD.inventoryY + 6;
      slotRects.push({ x: sx, y: sy, w: slotSize, h: slotSize });
      ctx.fillStyle = '#3a2a1a';
      rr(ctx, sx, sy, slotSize, slotSize, 8);
      ctx.fill();
      ctx.strokeStyle = '#6b5233';
      ctx.lineWidth = 2;
      ctx.stroke();
      const itemId = state.inventory[i];
      if (itemId) {
        drawItemIcon(itemId, sx, sy, slotSize);
        if (state.selected === itemId) {
          ctx.strokeStyle = PALETTE.hotspot;
          ctx.lineWidth = 3;
          rr(ctx, sx - 2, sy - 2, slotSize + 4, slotSize + 4, 10);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = '#5a4632';
        ctx.font = `14px ${UI_FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText(`${i + 1}`, sx + slotSize / 2, sy + slotSize / 2 + 5);
      }
    }
    // What is selected, or what to do next, at the strip's right end.
    ctx.font = `15px ${UI_FONT}`;
    ctx.textAlign = 'right';
    if (state.selected) {
      const item = ITEMS[state.selected];
      ctx.fillStyle = PALETTE.hotspot;
      ctx.fillText(`${item.name} — ${item.blurb}`, FIELD.width - 16, HUD.inventoryY + 26);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `13px ${UI_FONT}`;
      ctx.fillText('Click a hotspot to use it · Esc to put it away', FIELD.width - 16, HUD.inventoryY + 48);
    } else {
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText('Click a hotspot to walk there · Click an item, then a hotspot, to use it', FIELD.width - 16, HUD.inventoryY + 26);
      ctx.fillText('Tab cycles hotspots · M mutes · P pauses', FIELD.width - 16, HUD.inventoryY + 48);
    }
    ctx.textAlign = 'left';
  }

  function drawTitleOverlay() {
    ctx.fillStyle = 'rgba(10,8,6,0.55)';
    ctx.fillRect(0, 0, FIELD.width, HUD.dialogueY);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.lanternGlass;
    ctx.font = `bold 54px ${FONT}`;
    ctx.fillText('Mara and the Last Lantern', FIELD.width / 2, 240);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 22px ${FONT}`;
    ctx.fillText('A small tale of one storm, one cat, and one light.', FIELD.width / 2, 282);
    ctx.font = `17px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Click anywhere to begin · Tab + Enter play without a mouse', FIELD.width / 2, 330);
  }

  function drawWinOverlay(state) {
    ctx.fillStyle = 'rgba(10,8,6,0.6)';
    ctx.fillRect(0, 0, FIELD.width, HUD.dialogueY);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.beam;
    ctx.font = `bold 52px ${FONT}`;
    ctx.fillText(WIN_TITLE, FIELD.width / 2, 230);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 21px ${FONT}`;
    const lines = wrapText(ctx, WIN_LINE, 760);
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 278 + i * 30));
    ctx.font = `17px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(
      `Lit in ${state.moves} moves and ${Math.round(state.elapsed)} seconds — press R to play again`,
      FIELD.width / 2,
      278 + lines.length * 30 + 18,
    );
  }

  function drawPausedOverlay() {
    ctx.fillStyle = 'rgba(10,8,6,0.6)';
    ctx.fillRect(0, 0, FIELD.width, HUD.dialogueY);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 44px ${FONT}`;
    ctx.fillText('Paused', FIELD.width / 2, 280);
    ctx.font = `18px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Press P to keep playing', FIELD.width / 2, 318);
  }

  /** Paint one frame: `t` is seconds, fixed in staged shots so they never change. */
  function draw(state, screen, t) {
    fit();
    ctx.fillStyle = '#11141b';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawWalls();
    drawWindow(state, t);
    drawCurtain(state);
    drawFireplace(t);
    drawCupboard(state);
    drawTableAndLantern(state, t);
    drawBram(state, t);
    drawCat(state, t);
    drawMara(state, t);
    drawHotspotMarkers(state, t);
    drawHud(state);
    if (screen === SCREEN_TITLE) drawTitleOverlay();
    else if (screen === SCREEN_WIN) drawWinOverlay(state);
    else if (screen === SCREEN_PAUSED) drawPausedOverlay();
  }

  return { draw, toLogical };
}
