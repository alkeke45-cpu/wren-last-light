// The loop: fixed-step updates, canvas scaling, and the frame. A staged shot
// (?shot=...) poses the scene once and never updates it, so screenshots are frozen
// renders; live play runs the world at 60 fixed steps a second. window.__game is the
// playtest hook (state, world, audio); window.__shotReady tells the screenshot driver
// the first frame is painted.
import { FIELD, STEP } from './config.js';
import { makeRandom } from './random.js';
import { createAudio } from './audio.js';
import { createWorld } from './world.js';
import { draw } from './render.js';
import { createInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');
const random = makeRandom(Number.isFinite(seed) ? seed : 7);
const audio = createAudio();
const world = createWorld(random, audio);
const input = createInput(canvas, world, audio);
const state = world.state;

let staged = false;
if (shot) {
  staged = applyShot(world, shot);
}

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
let acc = 0;
let ready = false;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!staged && state.screen === 'play') {
    acc += dt;
    while (acc >= STEP) {
      world.step(STEP);
      acc -= STEP;
    }
  }
  draw(ctx, world, audio, now, input.mouse);
  const line = world.currentLine();
  status.textContent = line ? `${line.who}: ${line.text}` : `Gullrock Lighthouse. Score ${state.score}.`;
  if (!ready) {
    ready = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

window.__game = { state, world, audio, canvas };
requestAnimationFrame(frame);
