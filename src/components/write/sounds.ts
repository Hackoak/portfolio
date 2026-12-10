/**
 * The typewriter's sounds, synthesised on the spot (no audio files): a key
 * strike, the space bar, the carriage return with its bell, paper folding, a
 * wax seal, and a whoosh for the envelope leaving.
 */
let ctx: AudioContext | null = null;
const audio = () => {
  try {
    ctx = ctx || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
};

/** A burst of decaying noise through a filter. */
function noise(a: AudioContext, at: number, dur: number, type: BiquadFilterType, freq: number, q: number, gain: number, decay = 3) {
  const n = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, n, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start(at);
}

/** A short pitched tone that slides from one frequency to another. */
function tone(a: AudioContext, at: number, wave: OscillatorType, from: number, to: number, dur: number, gain: number) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = wave;
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + dur);
  g.gain.setValueAtTime(1e-4, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.004);
  g.gain.exponentialRampToValueAtTime(1e-4, at + dur);
  o.connect(g).connect(a.destination);
  o.start(at);
  o.stop(at + dur + 0.02);
}

export const sounds = {
  key() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    noise(a, t, 0.018, "bandpass", 1300 + Math.random() * 300, 1.2, 0.35);
    tone(a, t, "sine", 170, 70, 0.05, 0.22);
    noise(a, t + 0.022, 0.03, "bandpass", 2600 + Math.random() * 600, 1.6, 0.5, 4);
  },
  space() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    noise(a, t, 0.03, "lowpass", 900, 0.8, 0.4);
    tone(a, t, "sine", 120, 55, 0.07, 0.25);
  },
  back() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    noise(a, t, 0.02, "bandpass", 1700, 1, 0.3);
    noise(a, t + 0.03, 0.015, "highpass", 3000, 0.7, 0.18);
  },
  ret() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    for (let i = 0; i < 9; i++) noise(a, t + i * 0.022, 0.012, "bandpass", 2200 + i * 60, 2, 0.16);
    noise(a, t + 0.22, 0.05, "lowpass", 700, 0.7, 0.45);
    tone(a, t + 0.22, "sine", 140, 60, 0.08, 0.25);
  },
  bell() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    tone(a, t, "sine", 2093, 2088, 1.2, 0.11);
    tone(a, t, "sine", 4186, 4180, 0.5, 0.025);
  },
  fold() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    noise(a, t, 0.28, "bandpass", 1500, 0.5, 0.16, 1.5);
    noise(a, t + 0.3, 0.05, "lowpass", 800, 0.7, 0.2);
  },
  seal() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    tone(a, t, "sine", 110, 45, 0.16, 0.45);
    noise(a, t, 0.04, "lowpass", 500, 0.7, 0.35);
  },
  whoosh() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    const n = Math.floor(a.sampleRate * 0.7);
    const buf = a.createBuffer(1, n, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.2);
    const src = a.createBufferSource();
    src.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 0.9;
    f.frequency.setValueAtTime(300, t);
    f.frequency.exponentialRampToValueAtTime(2400, t + 0.6);
    const g = a.createGain();
    g.gain.setValueAtTime(1e-4, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.25);
    g.gain.exponentialRampToValueAtTime(1e-4, t + 0.7);
    src.connect(f).connect(g).connect(a.destination);
    src.start(t);
  },
};
export type Sound = keyof typeof sounds;
