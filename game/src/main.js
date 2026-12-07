// main.js — boot and main loop. One job: wire canvas, input and game
// together, run the frame loop, and honour ?shot= / ?selftest=1.

import { W, H } from './config.js';
import { createGame } from './game.js';
import { attachInput } from './input.js';
import { draw } from './scene.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = createGame();
window.__game = game;

attachInput(canvas, game);

// Cursor: pointer hand over anything clickable.
canvas.addEventListener('pointermove', () => {
  canvas.style.cursor = game.state.hover ? 'pointer' : 'default';
});

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const selftest = params.get('selftest') === '1';

let start = null;
function frame(ts) {
  if (start === null) start = ts;
  const t = (ts - start) / 1000;
  draw(ctx, game.state, t);
  requestAnimationFrame(frame);
}

if (shot === 'title') {
  // Title screen over the live scene; nothing to preset.
} else if (shot === 'explore' || shot === 'puzzle' || shot === 'ending') {
  game.applyShot(shot);
}

requestAnimationFrame(frame);

if (selftest) {
  // Let one frame paint, then drive the real click path.
  setTimeout(() => {
    const { results, passed, total } = game.selfTest();
    const lines = results.map((r) => `${r.ok ? 'PASS' : 'FAIL'} ${r.name}`);
    lines.push(`selftest: ${passed}/${total} passed`);
    const text = lines.join('\n');
    const pre = document.getElementById('selftest');
    pre.textContent = text;
    pre.style.display = 'block';
    document.title = `selftest ${passed}/${total}`;
    window.__selftest = text;
  }, 300);
}
