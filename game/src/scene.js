// scene.js — draws the hand-painted coast at dusk: sky, sea, rocks,
// lighthouse, cottage, keeper, chest, gull, and the lit lamp.
// One job: everything the player sees, given the game state and time.

import { W, H, COLORS, TITLE, SUBTITLE, HOTSPOTS, INV, DIALOG } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function sky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 440);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(0.45, COLORS.skyMid);
  g.addColorStop(0.85, COLORS.skyLow);
  g.addColorStop(1, COLORS.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 442);
  // Low sun, half sunk toward the sea.
  const sg = ctx.createRadialGradient(985, 392, 8, 985, 392, 130);
  sg.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
  sg.addColorStop(0.35, 'rgba(255, 170, 90, 0.55)');
  sg.addColorStop(1, 'rgba(255, 140, 60, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(830, 240, 320, 320);
  ctx.fillStyle = '#ffdf9e';
  ctx.beginPath();
  ctx.arc(985, 392, 42, 0, Math.PI * 2);
  ctx.fill();
  // Slow clouds, pink underneath.
  ctx.fillStyle = 'rgba(255, 190, 150, 0.28)';
  const drift = (t * 6) % 200;
  ellipse(ctx, 180 + drift * 0.4, 120, 130, 20);
  ellipse(ctx, 260 + drift * 0.4, 132, 100, 16);
  ellipse(ctx, 700 - drift * 0.3, 84, 150, 18);
  ellipse(ctx, 790 - drift * 0.3, 96, 110, 14);
  ellipse(ctx, 1120 + drift * 0.2, 150, 120, 16);
  // Early stars up high.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  const stars = [[60, 40], [150, 90], [330, 46], [520, 70], [640, 36], [900, 60], [1180, 44], [1060, 110]];
  for (const [sx, sy] of stars) {
    const tw = 0.5 + 0.5 * Math.sin(t * 2 + sx);
    ctx.globalAlpha = 0.35 + 0.45 * tw;
    ctx.fillRect(sx, sy, 3, 3);
  }
  ctx.globalAlpha = 1;
}

function sea(ctx, t) {
  const g = ctx.createLinearGradient(0, 440, 0, 612);
  g.addColorStop(0, '#e08a4e');
  g.addColorStop(0.18, COLORS.seaLight);
  g.addColorStop(1, COLORS.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 440, W, 172);
  // Sun glitter: broken dashes under the sun.
  ctx.fillStyle = 'rgba(255, 214, 140, 0.75)';
  for (let i = 0; i < 9; i++) {
    const y = 452 + i * 17;
    const wob = Math.sin(t * 1.4 + i * 1.7) * 14;
    const w = 150 - i * 12;
    ctx.fillRect(985 - w / 2 + wob, y, w, 3);
  }
  // Rolling wave lines.
  ctx.strokeStyle = 'rgba(190, 230, 255, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 478 + row * 34;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.6 + row * 2.1) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Foam where the sea meets the shore.
  ctx.fillStyle = 'rgba(240, 248, 255, 0.5)';
  for (let x = 0; x < W; x += 26) {
    const yy = 606 + Math.sin(x * 0.03 + t * 2.2) * 3;
    ellipse(ctx, x, yy, 12, 3);
  }
}

function rocks(ctx) {
  ctx.fillStyle = COLORS.rock;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.lineTo(0, 720);
  ctx.lineTo(W, 720);
  ctx.lineTo(W, 632);
  ctx.lineTo(1080, 618);
  ctx.lineTo(900, 636);
  ctx.lineTo(700, 622);
  ctx.lineTo(480, 640);
  ctx.lineTo(240, 626);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
  // Warm rim light on the rocks.
  ctx.fillStyle = COLORS.rockHi;
  const bumps = [[90, 668, 70, 22], [330, 682, 90, 24], [560, 664, 80, 20], [760, 684, 95, 22], [1150, 668, 80, 20]];
  for (const [x, y, rx, ry] of bumps) ellipse(ctx, x, y, rx, ry);
  // Pebbles and shells.
  ctx.fillStyle = '#a98a68';
  const peb = [[150, 700, 5], [420, 706, 4], [700, 700, 6], [880, 706, 4], [1210, 700, 5], [240, 708, 4]];
  for (const [x, y, r] of peb) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  // Patches of sand.
  ctx.fillStyle = COLORS.sand;
  ellipse(ctx, 620, 700, 120, 12);
  ellipse(ctx, 1050, 706, 110, 10);
}

function lighthouse(ctx, state, t) {
  const x0 = 236; // left edge of tower base
  // Tower: tapered, cream with terracotta bands.
  ctx.fillStyle = COLORS.towerCream;
  ctx.beginPath();
  ctx.moveTo(x0, 640);
  ctx.lineTo(x0 + 14, 208);
  ctx.lineTo(x0 + 104, 208);
  ctx.lineTo(x0 + 118, 640);
  ctx.closePath();
  ctx.fill();
  // Bands.
  ctx.fillStyle = COLORS.towerBand;
  ctx.beginPath();
  ctx.moveTo(x0 + 6, 470); ctx.lineTo(x0 + 9, 400); ctx.lineTo(x0 + 109, 400); ctx.lineTo(x0 + 112, 470); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x0 + 10, 300); ctx.lineTo(x0 + 12, 250); ctx.lineTo(x0 + 106, 250); ctx.lineTo(x0 + 108, 300); ctx.closePath(); ctx.fill();
  // Weathering streaks.
  ctx.strokeStyle = 'rgba(120, 80, 50, 0.25)';
  ctx.lineWidth = 3;
  for (const [sx, sy, len] of [[270, 330, 60], [320, 360, 80], [290, 520, 70], [335, 540, 50]]) {
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 4, sy + len); ctx.stroke();
  }
  // Small round window.
  ctx.fillStyle = COLORS.towerDark;
  ctx.beginPath(); ctx.arc(295, 350, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = state.lampLit ? COLORS.lampGlass : '#3a2f4a';
  ctx.beginPath(); ctx.arc(295, 350, 9, 0, Math.PI * 2); ctx.fill();
  // Gallery railing.
  ctx.fillStyle = COLORS.towerDark;
  ctx.fillRect(x0 + 4, 196, 126, 12);
  ctx.fillRect(x0 + 8, 178, 6, 20); ctx.fillRect(x0 + 38, 178, 6, 20);
  ctx.fillRect(x0 + 68, 178, 6, 20); ctx.fillRect(x0 + 98, 178, 6, 20);
  ctx.fillRect(x0 + 124, 178, 6, 20);
  // Lamp room: glass panes glowing when lit.
  ctx.fillStyle = state.lampLit ? COLORS.lampGlass : '#4a3a5e';
  ctx.fillRect(x0 + 22, 132, 90, 48);
  ctx.fillStyle = COLORS.towerDark;
  ctx.fillRect(x0 + 22, 132, 90, 5);
  ctx.fillRect(x0 + 22, 175, 90, 5);
  for (const px of [44, 66, 88]) ctx.fillRect(x0 + px, 132, 5, 48);
  // Lamp glow + sweeping beam when lit.
  if (state.lampLit) {
    const glow = ctx.createRadialGradient(307, 156, 6, 307, 156, 120);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.9)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(180, 30, 260, 260);
    const ang = Math.sin(t * 0.7) * 0.5;
    ctx.save();
    ctx.translate(307, 156);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 900, 0);
    beam.addColorStop(0, 'rgba(255, 240, 180, 0.55)');
    beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8); ctx.lineTo(900, -70); ctx.lineTo(900, 70); ctx.lineTo(0, 8);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Roof cap.
  ctx.fillStyle = '#8a2f22';
  ctx.beginPath();
  ctx.moveTo(x0 + 16, 132); ctx.lineTo(x0 + 59, 104); ctx.lineTo(x0 + 102, 132); ctx.closePath(); ctx.fill();
  ctx.fillStyle = COLORS.brass;
  ctx.beginPath(); ctx.arc(x0 + 59, 100, 5, 0, Math.PI * 2); ctx.fill();
  // Wooden door at the base (hotspot 1).
  const d = HOTSPOTS.door;
  ctx.fillStyle = COLORS.woodDark;
  rr(ctx, d.x - 4, d.y - 6, d.w + 8, d.h + 6, 8); ctx.fill();
  ctx.fillStyle = COLORS.wood;
  rr(ctx, d.x, d.y, d.w, d.h, 6); ctx.fill();
  ctx.strokeStyle = COLORS.woodDark; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(d.x + d.w / 2, d.y + 4); ctx.lineTo(d.x + d.w / 2, d.y + d.h - 4); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (const yy of [d.y + 26, d.y + 58, d.y + 90]) {
    ctx.beginPath(); ctx.moveTo(d.x + 8, yy); ctx.lineTo(d.x + d.w - 8, yy); ctx.stroke();
  }
  ctx.fillStyle = COLORS.brass;
  ctx.beginPath(); ctx.arc(d.x + d.w - 18, d.y + 62, 6, 0, Math.PI * 2); ctx.fill();
  // Brass keyhole glints when the key is needed.
  if (!state.hasLens && state.screen === 'play') {
    ctx.fillStyle = `rgba(255, 220, 120, ${0.5 + 0.4 * Math.sin(t * 3)})`;
    ctx.fillRect(d.x + d.w - 21, d.y + 74, 6, 10);
  }
}

function cottage(ctx, state, t) {
  // Keeper's stone cottage hugging the tower, with the telescope on its sill.
  ctx.fillStyle = '#7a6a58';
  ctx.beginPath();
  ctx.moveTo(392, 640);
  ctx.lineTo(392, 500);
  ctx.lineTo(560, 500);
  ctx.lineTo(560, 640);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3a28';
  ctx.beginPath();
  ctx.moveTo(384, 502); ctx.lineTo(476, 448); ctx.lineTo(568, 502); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a2f22';
  ctx.fillRect(520, 452, 26, 34);
  // Lit window (hotspot 2 lives here).
  const w = HOTSPOTS.telescope;
  ctx.fillStyle = COLORS.woodDark;
  rr(ctx, w.x - 6, w.y - 6, 86, 76, 4); ctx.fill();
  const flick = 0.85 + 0.15 * Math.sin(t * 5 + 1);
  ctx.fillStyle = `rgba(255, 214, 130, ${flick})`;
  ctx.fillRect(w.x, w.y, 74, 64);
  ctx.fillStyle = COLORS.woodDark;
  ctx.fillRect(w.x + 34, w.y, 6, 64);
  ctx.fillRect(w.x, w.y + 29, 74, 6);
  // The telescope on the windowsill, brass tube pointing at the sea.
  ctx.save();
  ctx.translate(w.x + 60, w.y + 72);
  ctx.rotate(-0.28);
  ctx.fillStyle = COLORS.brass;
  rr(ctx, -6, -9, 96, 18, 9); ctx.fill();
  ctx.fillStyle = '#8a6420';
  rr(ctx, 84, -12, 22, 24, 8); ctx.fill();
  ctx.fillStyle = COLORS.towerDark;
  rr(ctx, -16, -7, 14, 14, 5); ctx.fill();
  ctx.restore();
  // Tripod legs under the sill.
  ctx.strokeStyle = COLORS.woodDark; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w.x + 78, w.y + 78); ctx.lineTo(w.x + 66, w.y + 108);
  ctx.moveTo(w.x + 84, w.y + 78); ctx.lineTo(w.x + 96, w.y + 108);
  ctx.stroke();
  // Windowsill.
  ctx.fillStyle = '#4a2e18';
  ctx.fillRect(w.x - 10, w.y + 66, 104, 10);
}

function keeper(ctx, state, t) {
  // Old Bram, the keeper: navy coat, yellow sou'wester, grey beard, lantern.
  const bob = Math.sin(t * 1.8) * 2;
  const kx = 648, ky = 560 + bob;
  ctx.save();
  ctx.translate(kx, ky);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 82, 46, 8);
  // Coat.
  ctx.fillStyle = COLORS.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(-26, 78); ctx.lineTo(-20, -6); ctx.lineTo(20, -6); ctx.lineTo(28, 78);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c2f47';
  ctx.fillRect(-26, 20, 54, 8);
  // Brass buttons.
  ctx.fillStyle = COLORS.brass;
  for (const by of [2, 18, 34, 50]) { ctx.beginPath(); ctx.arc(0, by, 3, 0, Math.PI * 2); ctx.fill(); }
  // Legs and boots.
  ctx.fillStyle = '#22303e';
  ctx.fillRect(-18, 76, 14, 12); ctx.fillRect(6, 76, 14, 12);
  ctx.fillStyle = '#1a1a1a';
  rr(ctx, -20, 86, 18, 8, 3); ctx.fill();
  rr(ctx, 4, 86, 18, 8, 3); ctx.fill();
  // Arm holding the lantern out to the side.
  ctx.strokeStyle = COLORS.keeperCoat; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(18, 6); ctx.lineTo(44, 26); ctx.stroke();
  // Lantern.
  ctx.fillStyle = COLORS.towerDark;
  rr(ctx, 38, 26, 22, 30, 4); ctx.fill();
  const lf = state.lampLit ? 1 : 0.55 + 0.2 * Math.sin(t * 4);
  ctx.fillStyle = `rgba(255, 214, 130, ${lf})`;
  ctx.fillRect(43, 32, 12, 18);
  ctx.fillStyle = COLORS.brass;
  ctx.fillRect(42, 22, 14, 5);
  // Head, beard, sou'wester hat.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath(); ctx.arc(0, -26, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath(); ctx.arc(0, -14, 13, 0, Math.PI); ctx.fill();
  ctx.fillStyle = COLORS.keeperHat;
  ctx.beginPath(); ctx.arc(0, -32, 18, Math.PI, 0); ctx.fill();
  ctx.fillRect(-24, -34, 48, 7);
  // Eyes looking toward the sea.
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(5, -28, 3, 3); ctx.fillRect(12, -28, 3, 3);
  ctx.restore();
}

function chestAndKey(ctx, state, t) {
  const c = HOTSPOTS.chest;
  // Old wooden chest on the shore.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, c.x + c.w / 2, c.y + c.h + 4, c.w / 2 + 8, 8);
  ctx.fillStyle = COLORS.woodDark;
  rr(ctx, c.x, c.y + 22, c.w, c.h - 22, 6); ctx.fill();
  ctx.fillStyle = COLORS.wood;
  rr(ctx, c.x + 4, c.y + 26, c.w - 8, c.h - 30, 5); ctx.fill();
  // Metal bands.
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(c.x + 18, c.y + 22, 10, c.h - 22);
  ctx.fillRect(c.x + c.w - 28, c.y + 22, 10, c.h - 22);
  // Lid: closed, or swung open.
  ctx.save();
  ctx.translate(c.x, c.y + 24);
  if (state.chestOpen) ctx.rotate(-0.9);
  ctx.fillStyle = COLORS.wood;
  rr(ctx, 0, -24, c.w, 26, 10); ctx.fill();
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(18, -24, 10, 26);
  ctx.fillRect(c.w - 28, -24, 10, 26);
  ctx.restore();
  // Lock.
  if (!state.chestOpen) {
    ctx.fillStyle = COLORS.brass;
    rr(ctx, c.x + c.w / 2 - 11, c.y + 18, 22, 20, 4); ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(c.x + c.w / 2 - 2, c.y + 24, 4, 10);
  }
  // The spare lens inside the open chest.
  if (state.chestOpen && !state.hasLens) {
    const gl = 0.6 + 0.4 * Math.sin(t * 3);
    ctx.fillStyle = `rgba(190, 227, 255, ${gl})`;
    ctx.beginPath(); ctx.ellipse(c.x + c.w / 2, c.y + 6, 30, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7aa8c8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(c.x + c.w / 2, c.y + 6, 30, 14, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.moveTo(c.x + c.w / 2 - 14, c.y + 2); ctx.lineTo(c.x + c.w / 2 + 8, c.y - 4); ctx.stroke();
  }
  // The brass key glinting on the rocks, once the telescope has spotted it.
  if (state.keyRevealed && !state.hasKey) {
    const k = HOTSPOTS.keySpot;
    const gl = 0.6 + 0.4 * Math.sin(t * 4);
    ctx.save();
    ctx.translate(k.x + k.w / 2, k.y + k.h / 2);
    ctx.rotate(-0.4);
    ctx.fillStyle = `rgba(255, 220, 120, ${gl})`;
    ctx.beginPath(); ctx.arc(-8, 0, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = COLORS.brass;
    ctx.fillRect(-2, -3, 26, 6);
    ctx.fillRect(20, -3, 5, 12); ctx.fillRect(28, -3, 5, 9);
    ctx.restore();
    ctx.fillStyle = `rgba(255, 240, 180, ${0.4 + 0.3 * Math.sin(t * 4)})`;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('✦', k.x + k.w / 2 - 5, k.y - 6);
  }
}

function gull(ctx, state, t) {
  // A gull circling over the bay; click it and it complains.
  const gx = 828 + Math.sin(t * 0.5) * 60;
  const gy = 178 + Math.sin(t * 0.9) * 18;
  const flap = Math.sin(t * (state.gullStartled ? 14 : 6)) * 0.7;
  state.gullPos = { x: gx, y: gy };
  ctx.save();
  ctx.translate(gx, gy);
  ctx.strokeStyle = COLORS.gull; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-12, -14 - flap * 14, 0, 0);
  ctx.quadraticCurveTo(12, -14 - flap * 14, 26, 0);
  ctx.stroke();
  ctx.fillStyle = COLORS.gull;
  ellipse(ctx, 0, 2, 9, 6);
  ctx.fillStyle = '#e8a33c';
  ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(16, 3); ctx.lineTo(9, 5); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (state.gullStartled) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('Kree! Kree!', gx + 30, gy - 22);
  }
}

function hotspotGlow(ctx, state, t) {
  // Pulsing golden outline on every usable hotspot, brighter on hover.
  const list = [
    { kind: 'rect', ...HOTSPOTS.door },
    { kind: 'rect', ...HOTSPOTS.telescope },
    { kind: 'rect', ...HOTSPOTS.chest },
  ];
  if (state.hasLens) list.push({ kind: 'rect', ...HOTSPOTS.lampRoom });
  if (state.keyRevealed && !state.hasKey) list.push({ kind: 'rect', ...HOTSPOTS.keySpot });
  const pulse = 0.45 + 0.25 * Math.sin(t * 3);
  for (const h of list) {
    const hovered = state.hover === h.label;
    ctx.save();
    ctx.strokeStyle = hovered ? '#ffe9a8' : `rgba(255, 217, 106, ${pulse})`;
    ctx.lineWidth = hovered ? 4 : 2;
    ctx.setLineDash([8, 6]);
    rr(ctx, h.x - 8, h.y - 8, h.w + 16, h.h + 16, 10);
    ctx.stroke();
    ctx.restore();
  }
  // Gull ring.
  const g = state.gullPos || { x: 828, y: 178 };
  ctx.save();
  ctx.strokeStyle = state.hover === HOTSPOTS.gull.label ? '#ffe9a8' : `rgba(255, 217, 106, ${pulse})`;
  ctx.lineWidth = state.hover === HOTSPOTS.gull.label ? 3 : 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.arc(g.x, g.y, 44, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // Hover label.
  if (state.hover) {
    ctx.font = 'bold 15px Georgia, serif';
    const tw = ctx.measureText(state.hover).width;
    const mx = state.mouse.x, my = state.mouse.y;
    ctx.fillStyle = 'rgba(20, 14, 40, 0.9)';
    rr(ctx, mx + 14, my - 30, tw + 20, 26, 6); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(state.hover, mx + 24, my - 12);
  }
}

function dialogueBox(ctx, state) {
  if (!state.dialogue) return;
  const d = DIALOG;
  ctx.fillStyle = COLORS.dialogBg;
  rr(ctx, d.x, d.y, d.w, d.h, 10); ctx.fill();
  ctx.strokeStyle = COLORS.dialogBorder; ctx.lineWidth = 2;
  rr(ctx, d.x, d.y, d.w, d.h, 10); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, state.dialogue, d.x + 18, d.y + 28, d.w - 36, 22);
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lh;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}

function inventoryBar(ctx, state) {
  ctx.fillStyle = COLORS.invBg;
  rr(ctx, INV.x, INV.y, INV.w, INV.h, 10); ctx.fill();
  ctx.strokeStyle = COLORS.dialogBorder; ctx.lineWidth = 2;
  rr(ctx, INV.x, INV.y, INV.w, INV.h, 10); ctx.stroke();
  ctx.fillStyle = '#cbb98a';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('SATCHEL', INV.x + 12, INV.y + 20);
  const items = state.inventory.map((id) => ({ id, ...{ oil: { name: 'Oil can', color: '#3f6b4f' }, key: { name: 'Brass key', color: '#d9a441' }, lens: { name: 'Spare lens', color: '#bfe3ff' } }[id] }));
  items.forEach((item, i) => {
    const sx = INV.x + 92 + i * (INV.slot + INV.gap);
    const sy = INV.y + 6;
    const selected = state.selected === item.id;
    ctx.fillStyle = selected ? '#4a3410' : 'rgba(255,255,255,0.08)';
    rr(ctx, sx, sy, INV.slot - 8, INV.h - 12, 8); ctx.fill();
    ctx.strokeStyle = selected ? COLORS.invSel : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = selected ? 3 : 1;
    rr(ctx, sx, sy, INV.slot - 8, INV.h - 12, 8); ctx.stroke();
    drawItemIcon(ctx, item.id, sx + 24, sy + 22);
    ctx.fillStyle = selected ? COLORS.invSel : '#e8dcc0';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.name, sx + 24, sy + INV.h - 18);
    ctx.textAlign = 'left';
  });
}

export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'oil') {
    ctx.fillStyle = '#3f6b4f';
    rr(ctx, -12, -8, 24, 16, 4); ctx.fill();
    ctx.fillStyle = '#2c4f38';
    ctx.fillRect(-14, -12, 8, 6);
    ctx.strokeStyle = '#9db8a4'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(10, -6); ctx.quadraticCurveTo(18, -12, 16, -2); ctx.stroke();
  } else if (id === 'key') {
    ctx.fillStyle = COLORS.brass;
    ctx.beginPath(); ctx.arc(-8, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-2, -2, 20, 4);
    ctx.fillRect(14, -2, 4, 9); ctx.fillRect(20, -2, 4, 7);
  } else if (id === 'lens') {
    ctx.fillStyle = 'rgba(190, 227, 255, 0.95)';
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7aa8c8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(-7, -2); ctx.lineTo(5, -5); ctx.stroke();
  }
  ctx.restore();
}

function titleScreen(ctx, state, t) {
  ctx.fillStyle = 'rgba(20, 10, 40, 0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.title;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.fillText(TITLE, W / 2, 250);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd9a0';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText(SUBTITLE, W / 2, 296);
  const bob = Math.sin(t * 2) * 5;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('— Click to begin —', W / 2, 380 + bob);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#e8dcc0';
  ctx.fillText('Point and click to explore. Find the key, open the chest, light the lamp.', W / 2, 420);
  ctx.textAlign = 'left';
}

function endingScreen(ctx, state, t) {
  ctx.fillStyle = 'rgba(10, 8, 30, 0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 16;
  ctx.fillText('The light is back.', W / 2, 300);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f5ead0';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('The beam sweeps the bay, and every ship out there knows the way home.', W / 2, 348);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('The Last Lighthouse Keeper keeps his watch.', W / 2, 384);
  const bob = Math.sin(t * 2) * 5;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— Click anywhere to keep watch again —', W / 2, 452 + bob);
  ctx.textAlign = 'left';
}

export function draw(ctx, state, t) {
  sky(ctx, t);
  sea(ctx, t);
  rocks(ctx);
  lighthouse(ctx, state, t);
  cottage(ctx, state, t);
  chestAndKey(ctx, state, t);
  keeper(ctx, state, t);
  gull(ctx, state, t);
  if (state.screen === 'play') {
    hotspotGlow(ctx, state, t);
    inventoryBar(ctx, state);
    dialogueBox(ctx, state);
  } else if (state.screen === 'title') {
    titleScreen(ctx, state, t);
  } else if (state.screen === 'ending') {
    inventoryBar(ctx, state);
    endingScreen(ctx, state, t);
  }
}
