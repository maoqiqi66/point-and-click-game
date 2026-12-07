// audio.js — all sound is synthesized with WebAudio: no audio files.
// One job: waves, gull cries, clicks, unlocks and the lighting chime.

let ctx = null;
let wavesOn = false;

function ac() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function unlockAudio() {
  ac();
  startWaves();
}

function startWaves() {
  const c = ac();
  if (!c || wavesOn) return;
  wavesOn = true;
  try {
    const len = c.sampleRate * 3;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filt = c.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = 420;
    const gain = c.createGain();
    gain.gain.value = 0.035;
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.13;
    const lfoGain = c.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    src.connect(filt);
    filt.connect(gain);
    gain.connect(c.destination);
    src.start();
    lfo.start();
  } catch {
    // Silence is fine; the game plays without sound.
  }
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  const c = ac();
  if (!c) return;
  try {
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // Ignore audio failures.
  }
}

export function playClick() {
  tone(620, 0.07, 'triangle', 0.12);
}

export function playGull() {
  // Two descending cries, like a gull laughing.
  tone(1500, 0.22, 'sawtooth', 0.05, 0, 900);
  tone(1500, 0.2, 'sawtooth', 0.05, 0.24, 850);
}

export function playUnlock() {
  tone(300, 0.06, 'square', 0.1);
  tone(520, 0.08, 'square', 0.1, 0.09);
  tone(780, 0.12, 'triangle', 0.12, 0.18);
}

export function playPickup() {
  tone(880, 0.09, 'sine', 0.12);
  tone(1320, 0.14, 'sine', 0.1, 0.08);
}

export function playChime() {
  // The lamp lights: a rising arpeggio.
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => tone(n, 0.5, 'sine', 0.12, i * 0.12));
  tone(1568, 0.9, 'sine', 0.07, 0.5);
}

export function playThunk() {
  tone(140, 0.12, 'sine', 0.18, 0, 70);
}
