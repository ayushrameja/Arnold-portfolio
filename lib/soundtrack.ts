/**
 * Background soundtrack: one track, looped with no gap, with its drop lined up to a moment on screen.
 *
 * - Decoded once into an AudioBuffer and played by a looping AudioBufferSourceNode (a plain
 *   `<audio loop>` clicks at the loop point because of MP3 padding).
 * - `play(dropAt)` starts the track at whatever offset makes DROP_S land at `dropAt`
 *   (a performance.now() timestamp). If it is already playing and off by more than a frame or two,
 *   it crossfades to a correctly-aligned copy, so a late re-cue never jumps audibly.
 * - Browsers block sound until the visitor interacts. `tryAutoplay()` asks anyway (some browsers
 *   allow it for sites you visit often); otherwise the caller starts it on the first interaction.
 */
export type Soundtrack = {
  load: () => Promise<AudioBuffer>;
  tryAutoplay: () => Promise<boolean>;
  play: (dropAt: number | null) => Promise<void>;
  pause: () => void;
  dispose: () => void;
};

/** Where the beat drops in "Close To Me" (measured from the bass energy: it jumps ~30 dB here). */
export const DROP_S = 26.17;
const VOLUME = 0.55;
const XFADE_S = 0.25;
const TOLERANCE_S = 0.04;

type Voice = {
  src: AudioBufferSourceNode;
  gain: GainNode;
  at: number;
  offset: number;
};

export function createSoundtrack(url: string): Soundtrack {
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  const ctx = new Ctx();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  let buffer: Promise<AudioBuffer> | null = null;
  let voice: Voice | null = null;
  let wanted = false;

  const load = () =>
    (buffer ??= fetch(url)
      .then((r) => r.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data)));

  const ramp = (to: number, seconds: number) => {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(to, now + seconds);
  };

  /** Start a voice so that the drop plays at context time `dropCtx`; fade any old voice out. */
  const startVoice = (buf: AudioBuffer, dropCtx: number) => {
    const now = ctx.currentTime + 0.02;
    let offset = DROP_S - (dropCtx - now);
    let at = now;
    if (offset < 0) {
      at = now - offset; // the drop is further away than the intro is long: wait, then start at 0
      offset = 0;
    }
    const gain = ctx.createGain();
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(gain).connect(master);
    if (voice) {
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(1, at + XFADE_S);
      const old = voice;
      old.gain.gain.setValueAtTime(1, at);
      old.gain.gain.linearRampToValueAtTime(0, at + XFADE_S);
      old.src.stop(at + XFADE_S + 0.05);
    }
    src.start(at, offset % buf.duration);
    voice = { src, gain, at, offset };
  };

  const onVisibility = () => {
    if (document.hidden) void ctx.suspend();
    else if (wanted) void ctx.resume();
  };
  document.addEventListener("visibilitychange", onVisibility);

  return {
    load,

    async tryAutoplay() {
      // Without a prior click this usually stays "suspended"; give it a moment to say yes.
      void ctx.resume();
      await new Promise((r) => setTimeout(r, 250));
      return ctx.state === "running";
    },

    async play(dropAt) {
      wanted = true;
      const resumed = ctx.resume(); // call inside the click, before awaiting the network
      const buf = await load();
      await resumed;
      if (!wanted) return;

      if (dropAt !== null) {
        const dropCtx = ctx.currentTime + (dropAt - performance.now()) / 1000;
        // Is the current voice already lined up? (when its drop will play, in context time)
        const current = voice ? voice.at + (DROP_S - voice.offset) : null;
        if (current === null || Math.abs(current - dropCtx) > TOLERANCE_S) {
          startVoice(buf, dropCtx);
        }
        const lead = Math.max(0, dropCtx - ctx.currentTime);
        ramp(VOLUME, Math.min(1.6, Math.max(0.15, lead * 0.6)));
      } else {
        if (!voice) startVoice(buf, ctx.currentTime + 1.5); // turned on late: drop in 1.5 s
        ramp(VOLUME, 0.8);
      }
    },

    pause() {
      wanted = false;
      ramp(0, 0.5);
      window.setTimeout(() => {
        if (!wanted) void ctx.suspend();
      }, 550);
    },

    dispose() {
      document.removeEventListener("visibilitychange", onVisibility);
      voice?.src.stop();
      void ctx.close();
    },
  };
}
