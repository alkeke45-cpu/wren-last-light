// The game's rules and state, with no drawing and no browser in it: Wren's walk,
// the hotspots, the two inventory objects, the dialogue queue, the puzzle chain
// (oil the lamp, key the fuse box, strike the flint) and the score. step() advances
// one fixed step; act() is what a click means once Wren arrives.
import { FIELD, WALK, SCORE, RANKS, FLEET_STEP_S, FLEET_LEAGUES, HOTSPOTS, STAND_X, BEST_KEY } from './config.js';
import { LINES } from './dialogue.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export const ITEM_OIL = 'oil';
export const ITEM_KEY = 'key';

export function createWorld(random, audio) {
  const state = {
    screen: SCREEN_TITLE,
    // Wren: x on the floor, facing 1 (right) or -1 (left), walk target or null.
    wren: { x: 640, facing: 1, walkTo: null, bob: 0, moving: false },
    hover: null, // hotspot id under the cursor, or null
    selected: null, // inventory item id selected, or null
    inventory: [], // item ids carried, in pickup order
    dialogue: [], // queued {who, text} lines; the first shows
    dialogueOpen: false,
    // Puzzle flags.
    oilTaken: false,
    keyTaken: false,
    lampOiled: false,
    fuseOpen: false,
    powerOn: false,
    lampLit: false,
    winPending: false, // the lamp is lit; the win screen waits for the dialogue to close
    gullMet: false,
    // Run stats.
    elapsed: 0,
    clicks: 0,
    stepsSolved: 0,
    fleetStep: 0,
    score: SCORE.start,
    rank: '',
    best: 0,
    // Idle life: gull head bob phase, dust motes.
    idle: 0,
    motes: [],
    // A click Wren is still walking toward: {kind:'hotspot'|'floor', id, x}.
    pending: null,
  };
  for (let i = 0; i < 26; i += 1) {
    state.motes.push({ x: random() * FIELD.width, y: random() * 540, r: 0.6 + random() * 1.8, s: 4 + random() * 9, p: random() * 6.28 });
  }
  try {
    state.best = Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    state.best = 0;
  }

  function fleetLabel() {
    if (state.lampLit) return 'The fleet is safe';
    return `Fleet: ${FLEET_LEAGUES[Math.min(state.fleetStep, FLEET_LEAGUES.length - 1)]}`;
  }

  function say(lines) {
    state.dialogue = lines.slice();
    state.dialogueOpen = state.dialogue.length > 0;
  }

  function advanceDialogue() {
    if (!state.dialogueOpen) return false;
    state.dialogue.shift();
    if (state.dialogue.length === 0) {
      state.dialogueOpen = false;
      if (state.winPending) {
        state.winPending = false;
        finishWin();
      }
    }
    return true;
  }

  function currentLine() {
    return state.dialogueOpen ? state.dialogue[0] : null;
  }

  function solvedStep() {
    state.stepsSolved += 1;
    state.score += SCORE.stepBonus;
  }

  function walkTo(x) {
    const target = Math.max(60, Math.min(FIELD.width - 60, x));
    state.wren.walkTo = target;
    state.wren.facing = target >= state.wren.x ? 1 : -1;
    state.wren.moving = true;
  }

  function hotspotAt(x, y) {
    for (const [id, r] of Object.entries(HOTSPOTS)) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return id;
    }
    return null;
  }

  function hasItem(id) {
    return state.inventory.includes(id);
  }

  function takeItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
    state.selected = id;
    audio.pickup();
  }

  // --- the puzzle: what happens when Wren arrives at a hotspot ---
  function arrive(id) {
    state.pending = null;
    if (id === 'gull') {
      audio.caw();
      if (state.lampLit) say(LINES.gullLit);
      else if (state.powerOn) say(LINES.gullAfterPower);
      else if (state.lampOiled) say(LINES.gullAfterOil);
      else if (state.gullMet) say(LINES.gullIdle);
      else {
        state.gullMet = true;
        say(LINES.gullFirst);
      }
      return;
    }
    if (id === 'workbench') {
      if (state.oilTaken) {
        say(LINES.benchEmpty);
        return;
      }
      state.oilTaken = true;
      takeItem(ITEM_OIL);
      say(LINES.oilTaken);
      return;
    }
    if (id === 'keyHook') {
      if (state.keyTaken) {
        say(LINES.hookEmpty);
        return;
      }
      state.keyTaken = true;
      takeItem(ITEM_KEY);
      say(LINES.keyTaken);
      return;
    }
    if (id === 'lamp') {
      if (state.lampLit) {
        say(LINES.lampLit);
        return;
      }
      if (state.selected === ITEM_OIL) {
        state.selected = null;
        state.lampOiled = true;
        audio.pour();
        solvedStep();
        say(LINES.useOilOnLamp.concat(LINES.lampOiled));
        return;
      }
      if (state.selected === ITEM_KEY) {
        say(LINES.keyOnLamp);
        return;
      }
      if (!state.lampOiled) {
        say(LINES.lampDry);
        return;
      }
      if (!state.powerOn) {
        say(LINES.lampNeedsPower);
        return;
      }
      // Oiled and powered: strike the flint. The win screen waits for the line to close.
      state.lampLit = true;
      state.winPending = true;
      audio.strike();
      audio.win();
      audio.stopHum();
      solvedStep();
      say(LINES.lampLit);
      return;
    }
    if (id === 'fuseBox') {
      if (state.selected === ITEM_OIL) {
        say(LINES.oilOnFuse);
        return;
      }
      if (state.selected === ITEM_KEY) {
        if (state.fuseOpen) {
          say(LINES.fuseOpened);
          return;
        }
        state.selected = null;
        state.fuseOpen = true;
        audio.clunk();
        solvedStep();
        say(LINES.useKeyOnFuse.concat(LINES.fuseOpened));
        return;
      }
      if (!state.fuseOpen) {
        say(LINES.fuseLocked);
        return;
      }
      if (!state.powerOn) {
        state.powerOn = true;
        audio.clunk();
        audio.startHum();
        say(LINES.fusePowered);
        return;
      }
      say(LINES.lampPowered);
      return;
    }
    if (id === 'window') {
      if (state.selected === ITEM_OIL) say(LINES.oilOnWindow);
      else if (state.selected === ITEM_KEY) say(LINES.keyOnWindow);
      else if (state.lampLit) say(LINES.windowLit);
      else say(LINES.window);
      return;
    }
    if (id === 'door') {
      say(LINES.door);
      return;
    }
  }

  function finishWin() {
    const timePenalty = Math.floor(state.elapsed) * SCORE.perSecond;
    const clickPenalty = state.clicks * SCORE.perClick;
    state.score = SCORE.start + state.stepsSolved * SCORE.stepBonus - timePenalty - clickPenalty;
    state.rank = RANKS.find((r) => state.score >= r.min)?.name ?? RANKS[RANKS.length - 1].name;
    if (state.score > state.best) {
      state.best = state.score;
      try {
        window.localStorage.setItem(BEST_KEY, String(state.best));
      } catch {
        /* storage unavailable: the score still shows */
      }
    }
    state.screen = SCREEN_WIN;
  }

  // --- input: what a click at logical (x, y) means ---
  function clickAt(x, y) {
    if (state.screen !== SCREEN_PLAY) return;
    state.clicks += 1;
    audio.click();
    if (state.dialogueOpen) {
      advanceDialogue();
      return;
    }
    // The inventory strip: y 648..712, two slots.
    if (y >= 648 && y <= 712) {
      const slot = inventorySlotAt(x);
      if (slot) {
        state.selected = state.selected === slot ? null : slot;
        audio.click();
      }
      return;
    }
    const id = hotspotAt(x, y);
    if (id) {
      state.pending = { kind: 'hotspot', id, x: STAND_X[id] };
      walkTo(STAND_X[id]);
      return;
    }
    if (y >= FIELD.floorY - 40 && y <= FIELD.height) {
      state.pending = { kind: 'floor', id: null, x };
      walkTo(x);
    }
  }

  function inventorySlotAt(x) {
    const slots = inventorySlots();
    for (const s of slots) {
      if (x >= s.x && x <= s.x + s.w) return s.id;
    }
    return null;
  }

  function inventorySlots() {
    // Two slots centred in the strip; each 120 wide.
    const out = [];
    const names = state.inventory;
    names.forEach((id, i) => {
      out.push({ id, x: 540 + i * 140, y: 654, w: 120, h: 58 });
    });
    return out;
  }

  function startGame() {
    state.screen = SCREEN_PLAY;
    state.elapsed = 0;
    state.clicks = 0;
    state.stepsSolved = 0;
    state.score = SCORE.start;
    audio.unlock();
    say(LINES.intro);
  }

  function reset() {
    const keepBest = state.best;
    const fresh = createWorld(random, audio);
    Object.assign(state, fresh);
    state.best = keepBest;
    state.screen = SCREEN_TITLE;
  }

  function step(dt) {
    if (state.screen !== SCREEN_PLAY) return;
    state.elapsed += dt;
    state.idle += dt;
    state.fleetStep = Math.min(FLEET_LEAGUES.length - 1, Math.floor(state.elapsed / FLEET_STEP_S));
    const w = state.wren;
    if (w.walkTo !== null) {
      const dx = w.walkTo - w.x;
      const stepLen = WALK.speed * dt;
      if (Math.abs(dx) <= Math.max(stepLen, WALK.arrive)) {
        w.x = w.walkTo;
        w.walkTo = null;
        w.moving = false;
        w.bob = 0;
        if (state.pending) {
          const p = state.pending;
          if (p.kind === 'hotspot') arrive(p.id);
          state.pending = null;
        }
      } else {
        w.x += Math.sign(dx) * stepLen;
        w.facing = dx > 0 ? 1 : -1;
        w.bob += dt * 11;
        if (Math.floor(w.bob) % 2 === 0 && Math.floor((w.bob - dt * 11)) % 2 !== 0) audio.step();
      }
    }
  }

  return {
    state,
    fleetLabel,
    say,
    advanceDialogue,
    currentLine,
    hotspotAt,
    inventorySlots,
    clickAt,
    startGame,
    reset,
    step,
    hasItem,
  };
}
