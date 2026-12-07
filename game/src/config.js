// config.js — numbers and copy for The Last Lighthouse Keeper.
// One job: every tunable value and every line of text lives here.

export const W = 1280;
export const H = 720;

export const COLORS = {
  skyTop: '#2b1e4a',
  skyMid: '#7a3a6e',
  skyLow: '#ff7e3d',
  horizon: '#ffb36b',
  seaDeep: '#123a5c',
  seaLight: '#2a7a9e',
  rock: '#3a2f2e',
  rockHi: '#6b4a3a',
  sand: '#8a6a4a',
  towerCream: '#f2e3c6',
  towerBand: '#b5502e',
  towerDark: '#2e2a33',
  lampGlass: '#ffe9a8',
  wood: '#6e4526',
  woodDark: '#4a2e18',
  brass: '#d9a441',
  keeperCoat: '#274060',
  keeperHat: '#e8b93c',
  gull: '#f5f2ea',
  dialogBg: 'rgba(20, 14, 40, 0.88)',
  dialogBorder: '#d9a441',
  invBg: 'rgba(20, 14, 40, 0.82)',
  invSel: '#ffd76a',
  title: '#ffe9a8',
};

export const TITLE = 'The Last Lighthouse Keeper';
export const SUBTITLE = 'A point-and-click tale of one lamp, one key, and the coming dark.';

export const DIALOGUE = {
  intro: 'Bram: The lamp has been dark for three nights. Dusk is coming — I have to light her.',
  doorLocked:
    'Bram: The tower door sticks in the damp. The lamp room is up top — but first I need the spare lens.',
  doorWithLens:
    'Bram: Lens in hand, oil in the can. Up the tower now, before full dark.',
  telescope:
    'Bram: Through the scope… something glints by the old chest. The brass key!',
  telescopeAgain:
    'Bram: The scope shows the whole bay. The key is by the chest — I saw it glint.',
  chestLocked: 'Bram: Locked tight. The brass key must be around here somewhere.',
  chestNeedSelect: 'Bram: I have the key — I should pick it from my satchel first.',
  chestOpen:
    'Bram: The key turns! Inside — the spare lens, still wrapped in oilcloth.',
  keyPickup: 'Bram: Got it. Brass, still warm from the sun.',
  lensPickup: 'Bram: The lens! Now up the tower, quick.',
  gull: 'Bram: That gull has been laughing at me all week.',
  lampRoom: 'Bram: The lamp room is dark. The lens belongs here.',
  ending: 'The light sweeps the sea again. The Last Lighthouse Keeper keeps his watch.',
  restart: 'Click anywhere to keep watch again.',
};

// Hotspot rectangles in logical 1280x720 coordinates.
export const HOTSPOTS = {
  door: { x: 256, y: 522, w: 92, h: 118, label: 'Tower door' },
  telescope: { x: 420, y: 512, w: 150, h: 108, label: 'Telescope on the sill' },
  chest: { x: 978, y: 566, w: 152, h: 88, label: 'Old wooden chest' },
  lampRoom: { x: 262, y: 132, w: 84, h: 74, label: 'Lamp room' },
  keySpot: { x: 930, y: 618, w: 60, h: 34, label: 'Something glints…' },
  gull: { cx: 828, cy: 178, r: 52, label: 'A laughing gull' },
};

export const ITEMS = {
  oil: { id: 'oil', name: 'Oil can', color: '#3f6b4f' },
  key: { id: 'key', name: 'Brass key', color: '#d9a441' },
  lens: { id: 'lens', name: 'Spare lens', color: '#bfe3ff' },
};

// Inventory bar geometry.
export const INV = { x: 24, y: 648, w: 300, h: 56, slot: 56, gap: 12 };
export const DIALOG = { x: 340, y: 636, w: 916, h: 68 };
