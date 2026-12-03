/**
 * "Blue Hour", an original bass loop composed in code for this site. There is no audio file and no
 * third-party music, so there is nothing to license. Everything is synthesised live with the Web Audio
 * API and scheduled ahead of time, so the loop never drifts and never has a gap.
 *
 *   140 BPM, F minor, half-time.  Fm  -  Ab  -  Eb  -  Db
 *   intro : soft pad + bell arpeggio, then a riser and snare roll into...
 *   drop  : 8 bars of kick, snare, hats, sub and a wobble bass (the part that loops)
 *   break : 4 bars to breathe (pad, sub, bells), a riser, and back into the drop. Forever.
 *
 * start(dropIn) lines the first drop up with a moment in the future (the hero's name kicking up).
 * Browsers only allow sound after a click or tap, so start() must be called from one.
 */

const BPM = 140;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const VOLUME = 0.5;
const LOOKAHEAD_S = 0.25; // schedule this far ahead
const TICK_MS = 50;

// One chord per bar. Roots for the sub/wobble, triads for the pad, an octave up for the bells.
const PROGRESSION = [
  { root: 43.65, pad: [174.61, 207.65, 261.63] }, // Fm
  { root: 51.91, pad: [207.65, 261.63, 311.13] }, // Ab
  { root: 38.89, pad: [155.56, 196.0, 233.08] }, // Eb
  { root: 34.65, pad: [138.59, 174.61, 207.65] }, // Db
];
// Wobble speed per half bar, in LFO cycles per beat (2 = eighths, 3 = triplets, 4 = sixteenths)
const WOBBLE = [
  [2, 2],
  [2, 4],
  [3, 3],
  [1, 4],
];
const DROP_BARS = 8;
const BREAK_BARS = 4;

type Section = {
  kind: "ambient" | "build" | "drop" | "break";
  bar: number;
  last: boolean;
  first: boolean;
};

export type BassLoop = {
  /** Start (or restart) the music so the first drop lands `dropIn` seconds from now. */
  start(dropIn: number): void;
  /** Fade out and pause. */
  stop(): void;
  /** Release the audio device. */
  dispose(): void;
};

export function createBassLoop(): BassLoop {
  const AC: typeof AudioContext =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  const ctx = new AC();

  // master chain: everything -> master -> gentle compressor -> speakers
  const master = ctx.createGain();
  master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 4;
  comp.attack.value = 0.005;
  comp.release.value = 0.2;
  master.connect(comp).connect(ctx.destination);

  // a dotted-eighth echo for the bells, so they shimmer like light on water
  const echo = ctx.createDelay(1);
  echo.delayTime.value = BEAT * 0.75;
  const echoFb = ctx.createGain();
  echoFb.gain.value = 0.32;
  const echoTone = ctx.createBiquadFilter();
  echoTone.type = "lowpass";
  echoTone.frequency.value = 3200;
  echo.connect(echoTone).connect(echoFb).connect(echo);
  echoTone.connect(master);

  // one second of white noise, reused for drums and risers
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  // soft clipper for the wobble's growl
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * 3.2);
  }

  /* ───────────── instruments ───────────── */

  const env = (
    g: GainNode,
    t: number,
    peak: number,
    attack: number,
    hold: number,
    release: number,
  ) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.setValueAtTime(peak, t + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
  };

  const noiseSrc = (t: number, dur: number) => {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur);
    return s;
  };

  const kick = (t: number, level = 0.95) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(165, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.13);
    env(g, t, level, 0.003, 0.02, 0.33);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.4);
  };

  const snare = (t: number, level = 0.38) => {
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1300;
    const g = ctx.createGain();
    env(g, t, level, 0.002, 0.01, 0.18);
    noiseSrc(t, 0.25).connect(hp).connect(g).connect(master);
    const body = ctx.createOscillator();
    body.type = "triangle";
    body.frequency.setValueAtTime(200, t);
    body.frequency.exponentialRampToValueAtTime(150, t + 0.08);
    const bg = ctx.createGain();
    env(bg, t, level * 0.7, 0.002, 0.0, 0.1);
    body.connect(bg).connect(master);
    body.start(t);
    body.stop(t + 0.15);
  };

  const hat = (t: number, open = false) => {
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 8000;
    const g = ctx.createGain();
    env(g, t, open ? 0.06 : 0.045, 0.001, 0, open ? 0.22 : 0.04);
    noiseSrc(t, 0.3).connect(hp).connect(g).connect(master);
  };

  const crash = (t: number) => {
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3500;
    const g = ctx.createGain();
    env(g, t, 0.16, 0.002, 0.05, 1.6);
    noiseSrc(t, 1.8).connect(hp).connect(g).connect(master);
  };

  const riser = (t: number, dur: number) => {
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 3;
    bp.frequency.setValueAtTime(300, t);
    bp.frequency.exponentialRampToValueAtTime(7000, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.2, t + dur);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
    noiseSrc(t, dur + 0.1)
      .connect(bp)
      .connect(g)
      .connect(master);
  };

  const pad = (freqs: number[], t: number, dur: number, level: number) => {
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1100;
    const g = ctx.createGain();
    env(g, t, level, 0.35, Math.max(0, dur - 0.6), 0.6);
    lp.connect(g).connect(master);
    for (const f of freqs) {
      for (const cents of [-8, 8]) {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = f;
        o.detune.value = cents;
        o.connect(lp);
        o.start(t);
        o.stop(t + dur + 0.1);
      }
    }
  };

  const bell = (f: number, t: number, level = 0.05) => {
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.value = f;
    const g = ctx.createGain();
    env(g, t, level, 0.004, 0.02, 0.45);
    o.connect(g);
    g.connect(master);
    g.connect(echo);
    o.start(t);
    o.stop(t + 0.6);
  };

  const sub = (f: number, t: number, dur: number, level = 0.42) => {
    const o = ctx.createOscillator();
    o.frequency.value = f;
    const g = ctx.createGain();
    env(g, t, level, 0.01, Math.max(0, dur - 0.1), 0.08);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.1);
  };

  const wobble = (f: number, t: number, dur: number, cyclesPerBeat: number) => {
    const shaper = ctx.createWaveShaper();
    shaper.curve = curve;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 9;
    lp.frequency.value = 380;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = (cyclesPerBeat * BPM) / 60;
    const depth = ctx.createGain();
    depth.gain.value = 1500;
    lfo.connect(depth).connect(lp.frequency);
    const g = ctx.createGain();
    env(g, t, 0.15, 0.01, Math.max(0, dur - 0.06), 0.05);
    shaper.connect(lp).connect(g).connect(master);
    for (const [type, mult, det] of [
      ["sawtooth", 2, -6],
      ["square", 2, 6],
      ["sawtooth", 4, 0],
    ] as const) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f * mult;
      o.detune.value = det;
      o.connect(shaper);
      o.start(t);
      o.stop(t + dur + 0.08);
    }
    lfo.start(t);
    lfo.stop(t + dur + 0.08);
  };

  /* ───────────── arrangement ───────────── */

  const playBar = (s: Section, t: number, chordIndex: number) => {
    const chord = PROGRESSION[chordIndex % PROGRESSION.length];
    if (s.kind === "ambient" || s.kind === "build" || s.kind === "break") {
      pad(chord.pad, t, BAR, s.kind === "break" ? 0.03 : 0.024);
      // bells: an up-and-down arpeggio in eighths
      const notes = [...chord.pad, chord.pad[0] * 2].map((n) => n * 2);
      for (let i = 0; i < 8; i++) {
        if (s.kind === "ambient" && i % 2) continue;
        bell(
          notes[[0, 1, 2, 3, 2, 1, 2, 3][i]],
          t + i * (BEAT / 2),
          s.kind === "ambient" ? 0.035 : 0.05,
        );
      }
      if (s.kind === "break") sub(chord.root, t, BAR, 0.3);
      if (s.kind === "build" || s.kind === "break") {
        for (let i = 0; i < 8; i++) hat(t + i * (BEAT / 2));
      }
      if (s.last && s.kind !== "ambient") {
        riser(t, BAR);
        // snare roll: quarters, then eighths, then sixteenths
        for (let i = 0; i < 16; i++) {
          const step = i < 4 ? i * 4 : i < 8 ? 16 + (i - 4) * 2 : 24 + (i - 8);
          if (step < 32) snare(t + (step / 32) * BAR, 0.12 + (step / 32) * 0.3);
        }
      }
      return;
    }

    // drop (half-time)
    if (s.first) crash(t);
    kick(t);
    if (s.bar % 2 === 1) kick(t + BEAT * 2.5, 0.8);
    snare(t + BEAT * 2);
    for (let i = 0; i < 8; i++) hat(t + i * (BEAT / 2), i === 7);
    sub(chord.root, t, BAR);
    const [a, b] = WOBBLE[s.bar % WOBBLE.length];
    wobble(chord.root, t, BAR / 2, a);
    wobble(chord.root, t + BAR / 2, BAR / 2, b);
    pad(chord.pad, t, BAR, 0.014);
  };

  /* ───────────── scheduler ───────────── */

  let timer = 0;
  let nextBarAt = 0;
  let introBars = 0;
  let barNo = 0;
  let playing = false;

  const sectionFor = (n: number): Section => {
    if (n < introBars) {
      const build = n >= introBars - 2;
      return {
        kind: build ? "build" : "ambient",
        bar: n,
        last: n === introBars - 1,
        first: n === 0,
      };
    }
    const k = (n - introBars) % (DROP_BARS + BREAK_BARS);
    if (k < DROP_BARS)
      return {
        kind: "drop",
        bar: k,
        last: k === DROP_BARS - 1,
        first: k === 0,
      };
    const b = k - DROP_BARS;
    return {
      kind: "break",
      bar: b,
      last: b === BREAK_BARS - 1,
      first: b === 0,
    };
  };

  const tick = () => {
    while (nextBarAt < ctx.currentTime + LOOKAHEAD_S) {
      // the drop always starts on the first chord, whatever the intro length
      const chord = barNo - introBars;
      playBar(sectionFor(barNo), nextBarAt, ((chord % 4) + 4) % 4);
      nextBarAt += BAR;
      barNo++;
    }
  };

  const onVisibility = () => {
    if (!playing) return;
    if (document.hidden) void ctx.suspend();
    else void ctx.resume();
  };
  document.addEventListener("visibilitychange", onVisibility);

  return {
    start(dropIn: number) {
      void ctx.resume();
      window.clearInterval(timer);
      const now = ctx.currentTime;
      // fade any previous run out quickly, then in
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + 0.05);
      master.gain.linearRampToValueAtTime(VOLUME, now + 1.2);
      introBars = Math.min(6, Math.max(1, Math.round(dropIn / BAR)));
      nextBarAt = now + 0.06 + Math.max(0, dropIn - introBars * BAR);
      barNo = 0;
      playing = true;
      tick();
      timer = window.setInterval(tick, TICK_MS);
    },
    stop() {
      playing = false;
      window.clearInterval(timer);
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + 0.6);
      window.setTimeout(() => {
        if (!playing) void ctx.suspend();
      }, 700);
    },
    dispose() {
      playing = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      void ctx.close();
    },
  };
}
