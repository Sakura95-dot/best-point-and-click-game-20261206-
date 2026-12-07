// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between
// four screens: title, play, paused and win.
//
// ?shot=cover|explore|puzzle|lit (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for a screenshot.
// ?seed=N fixes the fire and rain. Clicking the title screen starts the game.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createGameState, firePendingAction, requestUse, resetGame, selectItem, walkStep } from './state.js';
import { createAudio } from './audio.js';
import { ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer, getSlotRects, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createGameState();
const random = createRandom(seed);
const audio = createAudio();
const renderer = createRenderer(canvas);

// A handle for play-testing: the test script reads window.__mara.state.
window.__mara = { state, random };

function runShot(name) {
  const scene = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen, scene.t);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    resetGame(state);
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Light the great lantern before the storm reaches the ships.');
  }

  const input = createInput(canvas, {
    toLogical: (px, py) => renderer.toLogical(px, py),
    get slotRects() {
      return getSlotRects();
    },
    onHover(spot) {
      state.hovered = spot;
      canvas.style.cursor = spot ? (state.selected ? 'crosshair' : 'pointer') : 'default';
    },
    onUse(spot) {
      audio.unlock();
      if (screen === SCREEN_TITLE) {
        startGame();
        return;
      }
      if (screen !== SCREEN_PLAY) return;
      audio.play('click');
      requestUse(state, spot);
    },
    onSelectSlot(index) {
      audio.unlock();
      if (screen !== SCREEN_PLAY) return;
      const itemId = state.inventory[index];
      if (!itemId) return;
      selectItem(state, itemId);
      audio.play('click');
    },
    onDeselect() {
      if (state.selected) {
        state.selected = null;
        audio.play('click');
      }
    },
  });

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Muted.' : 'Sound on.');
    }
    if (actions & ACTION_RESTART && (screen === SCREEN_WIN || screen === SCREEN_PAUSED)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function step() {
    state.elapsed += STEP;
    if (walkStep(state, STEP) && state.pendingAction) {
      const sound = firePendingAction(state);
      if (sound !== 'none') audio.play(sound);
      if (state.won) {
        screen = SCREEN_WIN;
        announce('The light is lit. The ships are safe tonight.');
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    // The title screen idles the fire and rain behind its veil.
    renderer.draw(state, screen, now / 1000);
  }

  // Leaving the tab pauses a running game rather than letting the storm wait unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  canvas.addEventListener('click', () => {
    if (screen === SCREEN_TITLE) startGame();
  });

  announce('Mara and the Last Lantern. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
