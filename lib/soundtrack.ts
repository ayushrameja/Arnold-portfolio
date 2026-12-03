/**
 * Background soundtrack: one track, looped with no gap, faded in and out.
 *
 * Plain `<audio loop>` leaves a small click/gap at the loop point (MP3 encoder padding), so the
 * track is decoded once into an AudioBuffer and played by a looping AudioBufferSourceNode instead.
 * Browsers only allow sound after a click, so nothing is fetched until the first `play()`.
 */
export type Soundtrack = {
  play: () => Promise<void>;
  pause: () => void;
  dispose: () => void;
};

const VOLUME = 0.55;
const FADE_IN_S = 1.6;
const FADE_OUT_S = 0.6;

export function createSoundtrack(src: string): Soundtrack {
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  const ctx = new Ctx();
  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.connect(ctx.destination);

  let buffer: Promise<AudioBuffer> | null = null;
  let source: AudioBufferSourceNode | null = null;
  let wanted = false;

  const load = () =>
    (buffer ??= fetch(src)
      .then((r) => r.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data)));

  // Pause with the tab; pick up again when it comes back (if it was playing)
  const onVisibility = () => {
    if (document.hidden) void ctx.suspend();
    else if (wanted) void ctx.resume();
  };
  document.addEventListener("visibilitychange", onVisibility);

  return {
    async play() {
      wanted = true;
      await ctx.resume(); // must run inside the click, before any await on the network
      const buf = await load();
      if (!wanted) return;
      if (!source) {
        source = ctx.createBufferSource();
        source.buffer = buf;
        source.loop = true;
        source.connect(gain);
        source.start();
      }
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(VOLUME, now + FADE_IN_S);
    },
    pause() {
      wanted = false;
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + FADE_OUT_S);
      window.setTimeout(
        () => {
          if (!wanted) void ctx.suspend();
        },
        FADE_OUT_S * 1000 + 50,
      );
    },
    dispose() {
      document.removeEventListener("visibilitychange", onVisibility);
      source?.stop();
      void ctx.close();
    },
  };
}
