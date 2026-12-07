// Keyboard and mouse: clicks walk Mara and use hotspots, hovering shows what
// answers back, and Tab / Enter / number keys play the whole game without a mouse.

import { HOTSPOTS } from './config.js';
import { hotspotAt, requestUse, selectItem, slotAt } from './state.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_RESTART = 8;

/**
 * Wire up the canvas. `hooks` is what the game loop needs from input:
 * - onUse(spot): Mara should walk to a hotspot and use it (or use the selected item on it)
 * - onSelectSlot(index): an inventory slot was clicked
 * - onHover(spot | null): the mouse moved over a hotspot (or away)
 * - onDeselect(): right-click / Escape clears the selected item
 * - takeActions(): queued keyboard actions (confirm / pause / mute / restart)
 * - slotRects: the inventory slot rectangles render.js laid out (set by the game)
 * - toLogical(clientX, clientY): canvas pixels to logical game coordinates
 */
export function createInput(canvas, hooks) {
  let queued = 0;
  let tabIndex = -1;

  function logicalFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    return hooks.toLogical(event.clientX - rect.left, event.clientY - rect.top);
  }

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = logicalFromEvent(event);
    hooks.onHover(hotspotAt(x, y));
  });

  canvas.addEventListener('mouseleave', () => hooks.onHover(null));

  canvas.addEventListener('click', (event) => {
    const { x, y } = logicalFromEvent(event);
    const slot = slotAt(x, y, hooks.slotRects);
    if (slot >= 0) {
      hooks.onSelectSlot(slot);
      return;
    }
    const spot = hotspotAt(x, y);
    if (spot) hooks.onUse(spot);
    else hooks.onDeselect();
  });

  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    hooks.onDeselect();
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.key === 'Tab') {
      event.preventDefault();
      tabIndex = (tabIndex + 1) % HOTSPOTS.length;
      hooks.onHover(HOTSPOTS[tabIndex]);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const spot = tabIndex >= 0 ? HOTSPOTS[tabIndex] : HOTSPOTS[3];
      hooks.onUse(spot);
      return;
    }
    if (event.key === 'Escape') {
      hooks.onDeselect();
      tabIndex = -1;
      return;
    }
    if (event.key >= '1' && event.key <= '9') {
      hooks.onSelectSlot(Number(event.key) - 1);
      return;
    }
    if (event.key === 'm' || event.key === 'M') queued |= ACTION_MUTE;
    if (event.key === 'r' || event.key === 'R') queued |= ACTION_RESTART;
    if (event.key === 'p' || event.key === 'P') queued |= ACTION_PAUSE;
  });

  return {
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
  };
}

/** Re-exported for the game loop so it can ask the state to use a hotspot. */
export { requestUse, selectItem };
