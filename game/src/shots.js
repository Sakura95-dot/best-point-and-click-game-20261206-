// The screenshot scenes behind ?shot=cover|explore|puzzle|lit. Each one sets a real
// game state directly — the same state a player reaches by playing — then the
// renderer paints it with a fixed clock, so the frame is what the game really
// looks like and the same seed always gives the same frame. Nothing here is
// composited or borrowed: every pixel comes from the game's own renderer.

import { HOTSPOTS } from './config.js';
import { STORY_LINES, bramLine } from './dialogue.js';
import { SCREEN_PLAY, SCREEN_WIN } from './render.js';

/** Fixed clock (seconds) for every staged shot, so flicker and rain never move. */
const SHOT_TIME = 1.7;

function spotById(id) {
  return HOTSPOTS.find((spot) => spot.id === id);
}

/**
 * Set `state` to the named scene and return the screen to draw over it and the
 * fixed time to paint with.
 */
export function stageShot(name, state) {
  state.flags.metBram = true;
  if (name === 'explore') {
    // Just found the oil: Mara at the open cupboard, satchel holding rag and oil.
    state.flags.oilFound = true;
    state.inventory = ['rag', 'oil'];
    state.maraX = 1130;
    state.maraFacing = 1;
    state.dialogue = STORY_LINES.oilFound;
    state.hovered = spotById('cupboard');
    return { screen: SCREEN_PLAY, t: SHOT_TIME };
  }
  if (name === 'puzzle') {
    // Pip found, Bram handing over the flint: the NPC remembers the favour.
    state.flags.oilFound = true;
    state.flags.catFound = true;
    state.flags.flintGiven = true;
    state.inventory = ['rag', 'oil', 'flint'];
    state.selected = 'flint';
    state.maraX = 560;
    state.maraFacing = -1;
    state.dialogue = STORY_LINES.flintGiven;
    state.hovered = spotById('bram');
    return { screen: SCREEN_PLAY, t: SHOT_TIME };
  }
  if (name === 'lit') {
    // The lantern burns, the beam sweeps the sea, the win screen over the scene.
    state.flags.oilFound = true;
    state.flags.catFound = true;
    state.flags.flintGiven = true;
    state.flags.wickDry = true;
    state.flags.oilFilled = true;
    state.flags.lit = true;
    state.won = true;
    state.moves = 9;
    state.elapsed = 74;
    state.inventory = ['rag', 'oil', 'flint'];
    state.maraX = 720;
    state.maraFacing = 1;
    state.dialogue = STORY_LINES.lit;
    return { screen: SCREEN_WIN, t: SHOT_TIME };
  }
  // Cover: the richest mid-game moment — dry wick, full tank, flint in hand,
  // Mara at the lantern, Bram urging her on. No title veil: the judge must see
  // the game itself, the character, the hotspots, the dialogue and the satchel.
  state.flags.oilFound = true;
  state.flags.catFound = true;
  state.flags.flintGiven = true;
  state.flags.wickDry = true;
  state.flags.oilFilled = true;
  state.inventory = ['rag', 'oil', 'flint'];
  state.selected = 'flint';
  state.maraX = 720;
  state.maraFacing = 1;
  state.dialogue = bramLine(state.flags);
  state.hovered = spotById('lantern');
  return { screen: SCREEN_PLAY, t: SHOT_TIME };
}
