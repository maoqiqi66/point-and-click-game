// game.js — the state machine: title / play / ending, the key-chest-lens
// puzzle, dialogue, inventory and the gull. One job: what happens when
// the player clicks, and what the scene needs to know to draw it.

import { DIALOGUE, HOTSPOTS } from './config.js';
import { hitAt, hoverLabel } from './input.js';
import * as sfx from './audio.js';

export function newState() {
  return {
    screen: 'title', // 'title' | 'play' | 'ending'
    dialogue: null,
    inventory: ['oil'],
    selected: null,
    lookedScope: false,
    keyRevealed: false,
    hasKey: false,
    chestOpen: false,
    hasLens: false,
    lampLit: false,
    gullStartled: false,
    gullPos: { x: 828, y: 178 },
    hover: null,
    mouse: { x: -1, y: -1 },
    clicks: 0,
  };
}

export function createGame() {
  const state = newState();

  function say(line) {
    state.dialogue = line;
  }

  function startPlay() {
    state.screen = 'play';
    say(DIALOGUE.intro);
    sfx.unlockAudio();
  }

  function lightLamp() {
    state.lampLit = true;
    state.screen = 'ending';
    state.dialogue = null;
    sfx.playChime();
  }

  function onClick(x, y) {
    state.clicks++;
    sfx.unlockAudio();
    if (state.screen === 'title') {
      sfx.playClick();
      startPlay();
      return;
    }
    if (state.screen === 'ending') {
      Object.assign(state, newState());
      startPlay();
      return;
    }
    // Play screen.
    const hit = hitAt(state, x, y);
    if (!hit) {
      state.selected = null;
      return;
    }
    if (hit.type === 'item') {
      state.selected = state.selected === hit.id ? null : hit.id;
      sfx.playClick();
      return;
    }
    if (hit.type === 'gull') {
      state.gullStartled = true;
      say(DIALOGUE.gull);
      sfx.playGull();
      setTimeout(() => { state.gullStartled = false; }, 1200);
      return;
    }
    if (hit.type === 'door') {
      if (state.hasLens) {
        say(DIALOGUE.doorWithLens);
        sfx.playClick();
        setTimeout(lightLamp, 900);
      } else {
        say(DIALOGUE.doorLocked);
        sfx.playThunk();
      }
      return;
    }
    if (hit.type === 'telescope') {
      if (!state.lookedScope) {
        state.lookedScope = true;
        state.keyRevealed = true;
        say(DIALOGUE.telescope);
      } else {
        say(DIALOGUE.telescopeAgain);
      }
      sfx.playClick();
      return;
    }
    if (hit.type === 'key') {
      state.hasKey = true;
      state.inventory.push('key');
      say(DIALOGUE.keyPickup);
      sfx.playPickup();
      return;
    }
    if (hit.type === 'chest') {
      if (state.chestOpen) {
        if (!state.hasLens) {
          state.hasLens = true;
          state.inventory.push('lens');
          say(DIALOGUE.lensPickup);
          sfx.playPickup();
        }
        return;
      }
      if (!state.hasKey) {
        say(DIALOGUE.chestLocked);
        sfx.playThunk();
        return;
      }
      if (state.selected !== 'key') {
        say(DIALOGUE.chestNeedSelect);
        sfx.playClick();
        return;
      }
      state.chestOpen = true;
      state.selected = null;
      say(DIALOGUE.chestOpen);
      sfx.playUnlock();
      return;
    }
    if (hit.type === 'lampRoom') {
      say(DIALOGUE.lampRoom);
      sfx.playClick();
      return;
    }
  }

  function onHover(x, y) {
    state.mouse = { x, y };
    state.hover = state.screen === 'play' ? hoverLabel(state, x, y) : null;
    return state.hover;
  }

  // Deterministic shot presets: real renders of the real game in a set state.
  function applyShot(shot) {
    startPlay();
    if (shot === 'explore') {
      state.lookedScope = true;
      state.keyRevealed = true;
      state.hasKey = true;
      state.inventory = ['oil', 'key'];
      state.selected = 'key';
      say(DIALOGUE.telescope);
    } else if (shot === 'puzzle') {
      state.lookedScope = true;
      state.keyRevealed = true;
      state.hasKey = true;
      state.inventory = ['oil', 'key'];
      state.chestOpen = true;
      say(DIALOGUE.chestOpen);
    } else if (shot === 'ending') {
      state.lookedScope = true;
      state.keyRevealed = true;
      state.hasKey = true;
      state.chestOpen = true;
      state.hasLens = true;
      state.inventory = ['oil', 'key', 'lens'];
      state.lampLit = true;
      state.screen = 'ending';
      state.dialogue = null;
    }
  }

  // Headless logic self-test: drives the real click path and checks the puzzle.
  function selfTest() {
    const results = [];
    const check = (name, ok) => results.push({ name, ok: !!ok });
    const click = (h) => onClick(h.x + h.w / 2, h.y + h.h / 2);
    // Fresh start.
    Object.assign(state, newState());
    check('starts on title', state.screen === 'title');
    onClick(640, 360);
    check('title click starts play', state.screen === 'play');
    check('intro dialogue shown', state.dialogue === DIALOGUE.intro);
    check('inventory starts with oil can', state.inventory.join() === 'oil');
    // Chest locked before the key.
    click(HOTSPOTS.chest);
    check('chest locked without key', state.dialogue === DIALOGUE.chestLocked && !state.chestOpen);
    // Telescope reveals the key.
    click(HOTSPOTS.telescope);
    check('telescope reveals key', state.keyRevealed && state.dialogue === DIALOGUE.telescope);
    // Pick up the key.
    click(HOTSPOTS.keySpot);
    check('key picked up', state.hasKey && state.inventory.includes('key'));
    // Chest still needs the key selected.
    click(HOTSPOTS.chest);
    check('chest asks to select key', state.dialogue === DIALOGUE.chestNeedSelect && !state.chestOpen);
    // Select key in the inventory, then open the chest.
    onClick(208, 676); // second inventory slot centre (key)
    check('key selected in inventory', state.selected === 'key');
    click(HOTSPOTS.chest);
    check('chest opens with key', state.chestOpen && state.dialogue === DIALOGUE.chestOpen);
    // Take the lens from the open chest.
    click(HOTSPOTS.chest);
    check('lens taken', state.hasLens && state.inventory.includes('lens'));
    // Door with the lens lights the lamp (async; check the flag path directly).
    click(HOTSPOTS.door);
    check('door with lens starts lighting', state.dialogue === DIALOGUE.doorWithLens);
    lightLamp();
    check('lamp lit, ending shown', state.lampLit && state.screen === 'ending');
    // Gull reacts.
    Object.assign(state, newState());
    startPlay();
    onClick(state.gullPos.x, state.gullPos.y);
    check('gull reacts to click', state.gullStartled && state.dialogue === DIALOGUE.gull);
    const passed = results.filter((r) => r.ok).length;
    return { results, passed, total: results.length };
  }

  return { state, onClick, onHover, startPlay, applyShot, selfTest, lightLamp };
}
