// input.js — pointer input: hover feedback, hotspot hit-testing, inventory clicks.
// One job: turn mouse position and clicks into game actions.

import { HOTSPOTS, INV } from './config.js';

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function inCircle(x, y, c) {
  const dx = x - c.cx;
  const dy = y - c.cy;
  return dx * dx + dy * dy <= c.r * c.r;
}

// What, if anything, sits under the pointer right now.
export function hitAt(state, x, y) {
  if (state.screen !== 'play') return null;
  if (inRect(x, y, HOTSPOTS.door)) return { type: 'door' };
  if (inRect(x, y, HOTSPOTS.telescope)) return { type: 'telescope' };
  if (inRect(x, y, HOTSPOTS.chest)) return { type: 'chest' };
  if (state.hasLens && inRect(x, y, HOTSPOTS.lampRoom)) return { type: 'lampRoom' };
  if (state.keyRevealed && !state.hasKey && inRect(x, y, HOTSPOTS.keySpot)) return { type: 'key' };
  const g = state.gullPos || { x: 828, y: 178 };
  if (inCircle(x, y, { cx: g.x, cy: g.y, r: 48 })) return { type: 'gull' };
  const slot = inventorySlotAt(state, x, y);
  if (slot) return { type: 'item', id: slot };
  return null;
}

function inventorySlotAt(state, x, y) {
  if (y < INV.y || y > INV.y + INV.h) return null;
  for (let i = 0; i < state.inventory.length; i++) {
    const sx = INV.x + 92 + i * (INV.slot + INV.gap);
    if (x >= sx && x <= sx + INV.slot - 8) return state.inventory[i];
  }
  return null;
}

export function hoverLabel(state, x, y) {
  const hit = hitAt(state, x, y);
  if (!hit) return null;
  if (hit.type === 'door') return HOTSPOTS.door.label;
  if (hit.type === 'telescope') return HOTSPOTS.telescope.label;
  if (hit.type === 'chest') return HOTSPOTS.chest.label;
  if (hit.type === 'lampRoom') return HOTSPOTS.lampRoom.label;
  if (hit.type === 'key') return HOTSPOTS.keySpot.label;
  if (hit.type === 'gull') return HOTSPOTS.gull.label;
  if (hit.type === 'item') {
    return { oil: 'Oil can', key: 'Brass key', lens: 'Spare lens' }[hit.id] || hit.id;
  }
  return null;
}

// Convert a DOM pointer event into logical canvas coordinates.
export function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

export function attachInput(canvas, game) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(canvas, event);
    game.onHover(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(canvas, event);
    game.onClick(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => game.onHover(-1, -1));
}
