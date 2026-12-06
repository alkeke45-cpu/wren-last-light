// Mouse and keyboard: turns canvas pixels into logical field coordinates, tracks the
// hotspot under the cursor (so the cursor says what answers back), and dispatches
// clicks to the world — or to the title / win-screen buttons. Nothing here knows how
// the scene is painted; it only knows the button rects render.js exports.
import { FIELD } from './config.js';
import { SCREEN_TITLE, SCREEN_WIN, SCREEN_PLAY } from './world.js';
import { TITLE_BEGIN, WIN_AGAIN } from './render.js';

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function createInput(canvas, world, audio) {
  const mouse = { x: FIELD.width / 2, y: FIELD.height / 2, inside: false };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function updateHover() {
    const s = world.state;
    if (s.screen !== SCREEN_PLAY || s.dialogueOpen) {
      s.hover = null;
      canvas.style.cursor = 'default';
      return;
    }
    if (!mouse.inside) {
      s.hover = null;
      canvas.style.cursor = 'default';
      return;
    }
    const id = world.hotspotAt(mouse.x, mouse.y);
    s.hover = id;
    const overInventory = mouse.y >= 648 && mouse.y <= 712;
    canvas.style.cursor = id || overInventory ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toLogical(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    updateHover();
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
    updateHover();
  });

  canvas.addEventListener('mousedown', (event) => {
    const p = toLogical(event);
    const s = world.state;
    audio.unlock();
    if (s.screen === SCREEN_TITLE) {
      if (inRect(p.x, p.y, TITLE_BEGIN)) world.startGame();
      return;
    }
    if (s.screen === SCREEN_WIN) {
      if (inRect(p.x, p.y, WIN_AGAIN)) world.reset();
      return;
    }
    world.clickAt(p.x, p.y);
    updateHover();
  });

  window.addEventListener('keydown', (event) => {
    const s = world.state;
    if (event.key === 'm' || event.key === 'M') {
      audio.toggleMute();
      return;
    }
    if (s.screen !== SCREEN_PLAY) {
      if ((event.key === 'Enter' || event.key === ' ') && s.screen === SCREEN_TITLE) world.startGame();
      if ((event.key === 'Enter' || event.key === ' ') && s.screen === SCREEN_WIN) world.reset();
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (s.dialogueOpen) world.advanceDialogue();
      return;
    }
    if (event.key === 'Escape') {
      if (s.dialogueOpen) world.advanceDialogue();
      else {
        s.selected = null;
        s.hover = null;
      }
    }
    if (event.key === '1') s.selected = world.hasItem('oil') ? (s.selected === 'oil' ? null : 'oil') : s.selected;
    if (event.key === '2') s.selected = world.hasItem('key') ? (s.selected === 'key' ? null : 'key') : s.selected;
  });

  return { mouse, updateHover };
}
