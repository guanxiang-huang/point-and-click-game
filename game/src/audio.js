// The Lantern Before Dawn — synthesised sound effects (WebAudio, no audio files).
// Every sound is a few oscillators and a gain envelope; nothing is fetched.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = null) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol = 0.08, when = 0, lowpass = 1200) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  get muted() { return muted; },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  unlock() { ensure(); },
  click() { tone(660, 0.07, 'triangle', 0.07); },
  step() { noise(0.05, 0.03, 0, 500); },
  pickup() { tone(523, 0.12, 'sine', 0.1); tone(784, 0.16, 'sine', 0.1, 0.09); },
  error() { tone(196, 0.16, 'square', 0.05, 0, 155); },
  unlockDoor() { noise(0.12, 0.1, 0, 900); tone(220, 0.18, 'triangle', 0.09, 0.05, 330); },
  catchFirefly() { tone(880, 0.1, 'sine', 0.09); tone(1174, 0.14, 'sine', 0.09, 0.08); tone(1568, 0.2, 'sine', 0.08, 0.16); },
  clockTick() { tone(1200, 0.04, 'square', 0.04); },
  safeOpen() { tone(330, 0.12, 'triangle', 0.1); tone(494, 0.12, 'triangle', 0.1, 0.1); tone(659, 0.22, 'triangle', 0.1, 0.2); },
  matchStrike() { noise(0.18, 0.12, 0, 3200); tone(180, 0.25, 'sawtooth', 0.04, 0.05, 90); },
  lanternLit() {
    tone(262, 0.3, 'sine', 0.1);
    tone(330, 0.3, 'sine', 0.1, 0.12);
    tone(392, 0.3, 'sine', 0.1, 0.24);
    tone(523, 0.5, 'sine', 0.11, 0.36);
    tone(659, 0.6, 'sine', 0.09, 0.48);
    tone(784, 0.7, 'sine', 0.08, 0.6);
  },
  meow() { tone(620, 0.22, 'sine', 0.08, 0, 880); tone(880, 0.18, 'sine', 0.06, 0.2, 700); },
};
