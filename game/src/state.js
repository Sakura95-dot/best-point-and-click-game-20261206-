// The game's state and its rules: where Mara stands, what she carries, what she has
// done, and what happens when she uses something on something. The renderer only
// paints this state; the input only asks it to act. Puzzles are solved from the
// story: oil from the cupboard, the cat from behind the curtain (which earns
// Bram's flint), the dry wick, then the spark.

import { HOTSPOTS, MARA, STARTING_ITEMS } from './config.js';
import { bramLine, lookLine, useLine, STORY_LINES } from './dialogue.js';

/** The three puzzle steps, in story order: dry wick, full tank, spark. */
export const PUZZLE_STEPS = ['wickDry', 'oilFilled', 'lit'];

export function createGameState() {
  return {
    /** Mara's position on the floor line; she walks toward `walkTarget` when set. */
    maraX: 640,
    maraFacing: -1,
    walkTarget: null,
    /** The hotspot Mara is walking to use; the action fires when she arrives. */
    pendingAction: null,
    /** Inventory item ids, in slot order. */
    inventory: [...STARTING_ITEMS],
    /** The selected inventory item id, or null. */
    selected: null,
    /** Progress flags: the story Bram remembers. */
    flags: {
      metBram: false,
      oilFound: false,
      catFound: false,
      flintGiven: false,
      wickDry: false,
      oilFilled: false,
      lit: false,
    },
    /** The line shown in the dialogue bar. */
    dialogue: 'The storm is coming in off the Grey Sea. The great lantern must burn tonight.',
    /** The hotspot under the mouse, for the cursor and the label. */
    hovered: null,
    /** Counts of interactions, for the win screen. */
    moves: 0,
    /** Seconds played, counted while the game runs. */
    elapsed: 0,
    /** True once the lantern is lit. */
    won: false,
  };
}

/** The hotspot whose rectangle holds (x, y) in logical coordinates, or null. */
export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

/** The inventory slot index at (x, y), or -1. Slots are laid out by render.js. */
export function slotAt(x, y, slots) {
  for (let i = 0; i < slots.length; i += 1) {
    const s = slots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return i;
  }
  return -1;
}

/**
 * Ask Mara to use hotspot `spot`: she walks to its floor position first, then the
 * action fires. With an item selected, that item is used on the hotspot.
 */
export function requestUse(state, spot) {
  state.walkTarget = spot.floorX;
  state.pendingAction = { spotId: spot.id, itemId: state.selected };
  state.hovered = null;
}

/** Walk Mara toward her target for `dt` seconds; returns true when she arrives. */
export function walkStep(state, dt) {
  if (state.walkTarget === null) return true;
  const dx = state.walkTarget - state.maraX;
  const step = MARA.walkSpeed * dt;
  if (Math.abs(dx) <= step) {
    state.maraX = state.walkTarget;
    state.walkTarget = null;
    state.maraFacing = dx < 0 ? -1 : 1;
    return true;
  }
  state.maraX += Math.sign(dx) * step;
  state.maraFacing = dx < 0 ? -1 : 1;
  return false;
}

/**
 * Fire the pending action once Mara has arrived. Returns the sound to play:
 * 'pickup' when an item is gained, 'success' when the lantern lights, 'click' else.
 */
export function firePendingAction(state) {
  const action = state.pendingAction;
  if (!action) return 'none';
  state.pendingAction = null;
  state.moves += 1;
  const flags = state.flags;

  if (action.itemId) {
    const line = useLine(action.itemId, action.spotId, flags);
    state.dialogue = line;
    if (action.spotId === 'lantern' && action.itemId === 'rag' && !flags.wickDry) flags.wickDry = true;
    if (action.spotId === 'lantern' && action.itemId === 'oil' && flags.wickDry && !flags.oilFilled) flags.oilFilled = true;
    if (action.spotId === 'lantern' && action.itemId === 'flint' && flags.wickDry && flags.oilFilled && !flags.lit) {
      flags.lit = true;
      state.won = true;
      state.dialogue = STORY_LINES.lit;
      return 'success';
    }
    return 'click';
  }

  // No item selected: look, talk, or trigger a story beat.
  switch (action.spotId) {
    case 'cupboard':
      if (!flags.oilFound) {
        flags.oilFound = true;
        state.inventory.push('oil');
        state.dialogue = STORY_LINES.oilFound;
        return 'pickup';
      }
      break;
    case 'curtain':
      if (!flags.catFound) {
        // Finding Pip is the favour Bram remembers: talk to him and he hands over the flint.
        flags.catFound = true;
        state.dialogue = STORY_LINES.catFound;
        return 'click';
      }
      break;
    case 'bram':
      flags.metBram = true;
      state.dialogue = bramLine(flags);
      if (flags.catFound && !flags.flintGiven) {
        flags.flintGiven = true;
        state.inventory.push('flint');
        state.dialogue = `${STORY_LINES.flintGiven}`;
        return 'pickup';
      }
      return 'click';
    default:
      break;
  }
  state.dialogue = lookLine(action.spotId, flags);
  return 'click';
}

/** Select (or toggle off) an inventory item. */
export function selectItem(state, itemId) {
  state.selected = state.selected === itemId ? null : itemId;
}

/** Start over from the beginning. */
export function resetGame(state) {
  const fresh = createGameState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}
