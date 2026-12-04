"use client";

/* eslint-disable @next/next/no-img-element -- photo layers must stay pixel-aligned (cut-out over hero, gull shadow masked by the cut-out), so they bypass next/image recompression */
/*
 * Concept: "the annotated sky". The photographs are treated the way an analyst treats a chart:
 * measured, plotted and captioned. No frame, no centred title card.
 *
 *   loading : full-bleed night sky. A reticle settles on the moon (the reference point) and a
 *             constellation that reads like a line chart is plotted left to right as the images
 *             load. AKD sits top-left from the first frame; a small readout sits bottom-left.
 *   tilt    : the sky + beach column slides up one screen; the altitude readout counts down to 0.
 *   reveal  : Arnold is already standing on the beach when the tilt lands. His name decodes out of data
 *             glyphs in the bottom-left corner, where the readout was. A captioned leader line
 *             annotates him like a data point.
 *
 * The revealed photo is its own full-frame layer above the tilting column, so the masked seam of
 * the column (and the sky's stars behind it) can never show around his head.
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  animate,
  motion,
  AnimatePresence,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useLenis } from "lenis/react";
import SkyButton from "@/components/SkyButton";
import { createSoundtrack, type Soundtrack } from "@/lib/soundtrack";

const IMAGES = {
  sky: "/assets/hero/sky.jpg",
  hero: "/assets/hero/hero.jpg",
  heroMobile: "/assets/hero/hero-mobile.jpg",
};

// Optional media: each only shows/plays once the file exists in /public/assets/hero.
const MEDIA = {
  // Living photo = the EMPTY beach moving (waves, lights, a gull; starts and ends on beach-plate.jpg, so it loops
  // seamlessly) with the real, still Arnold cut out of hero.jpg on top. His face can never drift or change.
  loop: "/assets/hero/beach-loop.mp4",
  loopMobile: "/assets/hero/beach-loop-mobile.mp4",
  cutout: "/assets/hero/arnold-cutout.webp", // hero.jpg with a transparent background (same 2720x1536 frame)
  cutoutMobile: "/assets/hero/arnold-cutout-mobile.webp", // hero-mobile.jpg, same idea (1536x2720 frame)
};
// Living photo per framing: which files, when the gull passes (s into the loop) and where its shadow crosses the
// face (% of the photo: x from -> to, y, and the shadow's radii).
const LIVING = {
  landscape: {
    video: MEDIA.loop,
    cutout: MEDIA.cutout,
    gull: [1.9, 2.9],
    x: [40, 62],
    y: 22,
    r: "9% 22%",
  },
  portrait: {
    video: MEDIA.loopMobile,
    cutout: MEDIA.cutoutMobile,
    gull: [1.9, 2.9],
    x: [34, 60],
    y: 36,
    r: "17% 9%",
  },
} as const;

const LANDSCAPE = 2720 / 1536;
const PORTRAIT = 1536 / 2720;

const MIN_LOADING_MS = 2600; // loading screen stays at least this long
const TILT_S = 2.2; // camera tilt
const SETTLE_S = 0.5; // the beat after the tilt lands, before the captions start
const SOUNDTRACK_SRC = "/audio/close-to-me.mp3";
const NAME_RISE_S = 0.2; // after the tilt lands, the name starts kicking up behind him
const DROP_CUE_S = NAME_RISE_S + 0.1; // the drop hits as the letters burst up
const UI_AT_S = 1.15; // then the captions and buttons fade in
const SEAM_VH = 14; // sky and beach overlap and blend over this much height
const START_ALT = 38; // "camera altitude" shown while loading, counts to 0 during the tilt

type Phase = "loading" | "tilt" | "reveal";
type Entry = "sound" | "silent";
/** The visitor's "enter with sound / silently" answer. Module scope: it survives moving around the
 *  site (same page load, so the browser still counts the click) but is asked again after a reload. */
let entryChoice: Entry | null = null;
/** True once the intro has played in this page load: coming back to the home page (Go back, the
 *  logo) shows the hero as it ended instead of playing the whole intro again. */
let introPlayed = false;
const EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];
const OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** The loading constellation, in % of the frame. Reads left to right like a rising line chart. */
const NODES: [number, number][] = [
  [14, 76],
  [27, 69],
  [38, 73],
  [52, 62],
  [64, 66],
  [77, 54],
  [88, 48],
];
const NODE_X0 = NODES[0][0];
const NODE_SPAN = NODES[NODES.length - 1][0] - NODE_X0;

const VANCOUVER_TIME = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Vancouver",
  hour: "numeric",
  minute: "2-digit",
});

const MONO = "font-mono text-[10.5px] uppercase tracking-[0.2em]";
const SHADOW: CSSProperties = { textShadow: "0 1px 12px rgba(3,6,14,.7)" };
const FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

function preload(src: string) {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

/**
 * Lays a box out exactly like `object-fit: cover` would lay out the photo, so anything placed
 * inside it (reticle, leader line) stays pinned to a spot in the picture at every window size.
 * Uses container units of the hero section.
 */
function Cover({
  ratio,
  x = 50,
  y = 50,
  children,
}: {
  ratio: number;
  x?: number;
  y?: number;
  children: ReactNode;
}) {
  return (
    <div
      className="absolute"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: `max(100cqw, calc(100cqh * ${ratio.toFixed(5)}))`,
        aspectRatio: ratio.toFixed(5),
        transform: `translate(-${x}%, -${y}%)`,
      }}
    >
      {children}
    </div>
  );
}

/** A few dozen soft points that twinkle over the sky (positions fixed, rounded for hydration). */
function Twinkles({ count = 40 }: { count?: number }) {
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = (n: number) => {
          const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
          return x - Math.floor(x);
        };
        const size = (1 + r(3) * 1.8).toFixed(2);
        return {
          left: `${(r(1) * 100).toFixed(2)}%`,
          top: `${(r(2) * 62).toFixed(2)}%`,
          size: `${size}px`,
          glow: `0 0 ${(Number(size) * 3).toFixed(1)}px rgba(255,255,255,.8)`,
          delay: `${(r(4) * 5).toFixed(2)}s`,
          dur: `${(2.5 + r(5) * 3.5).toFixed(2)}s`,
        };
      }),
    [count],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {stars.map((s, i) => (
        <span
          key={i}
          className="akd-twinkle absolute rounded-full bg-white"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animationDelay: s.delay,
            animationDuration: s.dur,
            boxShadow: s.glow,
          }}
        />
      ))}
    </div>
  );
}

/** Where a node sits on the 0..1 loading progress (the first star lands at 12%). */
const AT = (x: number) => 0.12 + (0.88 * (x - NODE_X0)) / NODE_SPAN;

function Node({
  x,
  y,
  progress,
  last,
}: {
  x: number;
  y: number;
  progress: MotionValue<number>;
  last: boolean;
}) {
  const at = AT(x);
  const opacity = useTransform(progress, [at - 0.015, at], [0, 1]);
  const scale = useTransform(
    progress,
    [at - 0.005, at, at + 0.07],
    [0.4, 2.2, 1],
  );
  return (
    <motion.span
      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: last ? 7 : 5,
        height: last ? 7 : 5,
        opacity,
        scale,
        boxShadow: "0 0 14px 2px rgba(255,214,200,.75)",
      }}
    />
  );
}

/** A shooting star that streaks in from the upper right and lands on its node as loading reaches it. */
function ShootingStar({
  x,
  y,
  progress,
}: {
  x: number;
  y: number;
  progress: MotionValue<number>;
}) {
  const at = AT(x);
  const t = useTransform(progress, [at - 0.12, at], [0, 1]);
  const dx = useTransform(t, (v) => (1 - v) * 260);
  const dy = useTransform(t, (v) => -(1 - v) * 170);
  const opacity = useTransform(t, [0, 0.08, 0.9, 1], [0, 1, 1, 0]);
  const tail = useTransform(t, [0, 0.7, 1], [0.35, 1, 0.1]);
  return (
    <motion.span
      className="absolute"
      style={{ left: `${x}%`, top: `${y}%`, x: dx, y: dy, opacity }}
    >
      {/* the tail points back along the path (up and to the right) */}
      <motion.span
        className="absolute left-0 top-0 h-[1.5px] w-[140px] origin-left rounded-full bg-gradient-to-r from-white via-[#ffd6c8]/60 to-transparent"
        style={{ rotate: -33, scaleX: tail }}
      />
      <span className="absolute -left-[2.5px] -top-[2.5px] h-[5px] w-[5px] rounded-full bg-white shadow-[0_0_12px_3px_rgba(255,220,210,.9)]" />
    </motion.span>
  );
}

/** The line from one star to the next, drawn while the next star is on its way. */
function Segment({
  a,
  b,
  progress,
}: {
  a: [number, number];
  b: [number, number];
  progress: MotionValue<number>;
}) {
  const pathLength = useTransform(progress, [AT(a[0]), AT(b[0])], [0, 1]);
  return (
    <motion.line
      x1={a[0]}
      y1={a[1]}
      x2={b[0]}
      y2={b[1]}
      stroke="rgba(255,255,255,.6)"
      strokeWidth="1"
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
      style={{ pathLength }}
    />
  );
}

/** Loading progress as a constellation: stars shoot in one by one and the line is drawn between them. */
function Constellation({ progress }: { progress: MotionValue<number> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {NODES.slice(1).map((b, i) => (
          <Segment key={i} a={NODES[i]} b={b} progress={progress} />
        ))}
      </svg>
      {NODES.map(([x, y], i) => (
        <ShootingStar key={`s${i}`} x={x} y={y} progress={progress} />
      ))}
      {NODES.map(([x, y], i) => (
        <Node
          key={i}
          x={x}
          y={y}
          progress={progress}
          last={i === NODES.length - 1}
        />
      ))}
    </div>
  );
}

const GLYPHS = "0123456789#%&/<>=+*";

/** Text that resolves out of data glyphs, one character at a time. Decorative: pair it with real text for readers. */
function Decode({
  text,
  delay,
  duration,
  nonce,
  still,
}: {
  text: string;
  delay: number;
  duration: number;
  nonce: number;
  still: boolean;
}) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (still) return;
    let raf = 0;
    let last = 0;
    const t0 = performance.now() + delay * 1000;
    const step = (now: number) => {
      const t = (now - t0) / (duration * 1000);
      if (t >= 1) {
        setOut(text);
        return;
      }
      if (now - last > 48) {
        last = now;
        const solved = Math.floor(Math.max(0, t) * (text.length + 1));
        let s = "";
        for (let i = 0; i < text.length; i++) {
          s +=
            i < solved
              ? text[i]
              : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        setOut(s);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [text, delay, duration, nonce, still]);
  return <>{out}</>;
}

function MiniConstellation() {
  const pts = NODES.map(
    ([x, y]) => [(x - NODE_X0) * 0.78 + 3, (y - 48) * 0.72 + 3] as const,
  );
  return (
    <svg
      aria-hidden
      width="64"
      height="27"
      viewBox="0 0 64 27"
      className="overflow-visible"
    >
      <polyline
        points={pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeOpacity=".55"
        strokeWidth="1"
        strokeDasharray="1 3"
        strokeLinecap="round"
      />
      {pts.map(([x, y], i) => (
        <circle
          key={i}
          cx={x.toFixed(1)}
          cy={y.toFixed(1)}
          r={i === pts.length - 1 ? 2.2 : 1.5}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

const NAME_ROWS = {
  landscape: ["Arnold Desouza"],
  portrait: ["Arnold", "Desouza"],
} as const;

/** One letter of the name: it kicks up from behind the horizon on a springy overshoot. */
function RisingLetter({
  ch,
  delay,
  still,
  run,
}: {
  ch: string;
  delay: number;
  still: boolean;
  run: number;
}) {
  return (
    // pt/-mt give the overshoot room above the clip, so the kick isn't cut off
    <span className="-mt-[0.12em] inline-block overflow-hidden pt-[0.12em] align-bottom">
      <motion.span
        key={run}
        className="inline-block"
        initial={still ? false : { y: "115%", rotate: 6 }}
        animate={{ y: "0%", rotate: 0 }}
        transition={{
          type: "spring",
          stiffness: 210,
          damping: 15,
          mass: 0.9,
          delay,
        }}
      >
        {ch === " " ? "\u00a0" : ch}
      </motion.span>
    </span>
  );
}

/**
 * The last beat of the intro: his name kicks up out of the sea BEHIND him. The letters sit between
 * the beach and the cut-out, so his body breaks the name, like a magazine cover.
 */
function NameBehind({
  show,
  portrait,
  still,
  run,
}: {
  show: boolean;
  portrait: boolean;
  still: boolean;
  run: number;
}) {
  const rows = portrait ? NAME_ROWS.portrait : NAME_ROWS.landscape;
  let n = 0;
  if (!show) return null;
  return (
    <div
      aria-hidden
      className="absolute inset-x-0 flex flex-col items-center font-condensed font-black uppercase leading-[0.82] text-[#f6eee8]"
      style={{
        top: portrait ? "19%" : "43%", // phones: above him, so his head breaks the second line
        fontSize: portrait ? "25cqw" : "13.6cqw",
        textShadow: "0 0 60px rgba(255,160,140,.25)",
      }}
    >
      {rows.map((row) => (
        <span key={row} className="whitespace-nowrap">
          {Array.from(row).map((ch) => {
            const i = n++;
            return (
              <RisingLetter
                key={i}
                ch={ch}
                delay={NAME_RISE_S + i * 0.045}
                still={still}
                run={run}
              />
            );
          })}
        </span>
      ))}
    </div>
  );
}

/** Sound on/off: a small pill with bars that dance while the music plays. */
function SoundToggle({
  on,
  onToggle,
  className = "border-white/20 bg-white/[0.06]",
}: {
  on: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      data-sound-toggle
      onClick={onToggle}
      aria-pressed={on}
      title={on ? "Turn the music off" : "Turn the music on"}
      className={`${MONO} inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-white/80 backdrop-blur transition-colors hover:border-white/45 hover:text-white ${FOCUS} ${className}`}
    >
      <span aria-hidden className="flex h-3 items-end gap-[2px]">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`w-[2px] rounded-full bg-current ${on ? "akd-eq" : ""}`}
            style={{
              height: on ? undefined : "3px",
              animationDelay: `${i * 0.12}s`,
            }}
          />
        ))}
      </span>
      Sound {on ? "on" : "off"}
    </button>
  );
}

export default function HeroReveal() {
  const reduce = useReducedMotion() ?? false;
  const [skipIntro] = useState(() => introPlayed);
  const [phase, setPhase] = useState<Phase>(() =>
    introPlayed ? "reveal" : "loading",
  );
  const [portrait, setPortrait] = useState(false);
  const loadStartRef = useRef(0);
  const tiltStartRef = useRef(0);
  const [entry, setEntry] = useState<Entry | null>(entryChoice);
  const [loaded, setLoaded] = useState(false);
  const [run] = useState(0); // key for the intro's animated pieces
  const [time, setTime] = useState("");
  const [nameNonce, setNameNonce] = useState(0);

  const progress = useMotionValue(0); // 0..1, loading
  const alt = useMotionValue(START_ALT); // degrees above the horizon

  const percent = useTransform(progress, (v) =>
    String(Math.round(v * 100)).padStart(3, "0"),
  );
  const altText = useTransform(
    alt,
    (v) => `+${String(Math.round(v)).padStart(2, "0")}°`,
  );

  useEffect(() => {
    const tick = () => setTime(VANCOUVER_TIME.format(new Date()));
    tick();
    const t = window.setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-aspect-ratio: 4/5)");
    const update = () => setPortrait(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Loading: the shown progress is the slower of "time passed" and "images actually loaded".
  useEffect(() => {
    if (skipIntro) {
      progress.set(1);
      alt.set(0);
      setLoaded(true);
      return;
    }
    let cancelled = false;
    let raf = 0;
    setPhase("loading");
    setLoaded(false);
    setNameNonce(0);
    progress.set(0);
    alt.set(START_ALT);
    const minMs = reduce ? 350 : MIN_LOADING_MS;
    const start = performance.now();
    loadStartRef.current = start;
    const srcs = Object.values(IMAGES);
    let done = 0;
    srcs.forEach((s) => preload(s).then(() => (done += 1)));
    const step = (now: number) => {
      if (cancelled) return;
      const t = Math.min(1, (now - start) / minMs);
      const eased = t * t * (3 - 2 * t);
      const loaded = done / srcs.length;
      const shown = Math.min(
        eased,
        done === srcs.length ? 1 : 0.08 + loaded * 0.86,
      );
      progress.set(shown);
      if (shown >= 1) {
        setLoaded(true); // the tilt waits for the visitor to choose how to enter
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [run, reduce, progress, alt, skipIntro]);

  useEffect(() => {
    if (phase === "loading" && loaded && entry) setPhase("tilt");
  }, [phase, loaded, entry]);

  useEffect(() => {
    if (phase !== "tilt") return;
    tiltStartRef.current = performance.now();
    const dur = reduce ? 0.05 : TILT_S;
    const a = animate(alt, 0, { duration: dur, ease: EASE });
    const t = window.setTimeout(() => setPhase("reveal"), dur * 1000);
    return () => {
      a.stop();
      clearTimeout(t);
    };
  }, [phase, reduce, alt]);

  // ── No scrolling until the intro has played: wheel, touch, and keys (space, arrows, page keys) all stay put.
  const lenis = useLenis();
  const intro = phase !== "reveal";
  useEffect(() => {
    if (!intro) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    lenis?.scrollTo(0, { immediate: true, force: true });
    lenis?.stop();
    const SCROLL_KEYS = new Set([
      " ",
      "PageDown",
      "PageUp",
      "ArrowDown",
      "ArrowUp",
      "Home",
      "End",
    ]);
    const block = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === " " && el?.closest("button, a")) return; // space still presses a focused button (the moon)
      if (SCROLL_KEYS.has(e.key)) e.preventDefault();
    };
    window.addEventListener("keydown", block);
    return () => {
      html.style.overflow = prev;
      lenis?.start();
      window.removeEventListener("keydown", block);
    };
  }, [intro, lenis]);

  // ── Motion loop: fades in over the still once it can play (the still stays underneath as a fallback)
  const [loopReady, setLoopReady] = useState(false);
  useEffect(() => setLoopReady(false), [run, portrait]);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  // Sync the face shadow to the gull in the video: it crosses the frame between GULL_FROM and GULL_TO seconds.
  const living = portrait ? LIVING.portrait : LIVING.landscape;
  // Off screen, the hero does no work: the video pauses and the shadow loop stops
  const heroRef = useRef<HTMLElement | null>(null);
  const [heroOnScreen, setHeroOnScreen] = useState(true);
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) =>
      setHeroOnScreen(e.isIntersecting),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !loopReady) return;
    if (heroOnScreen) void v.play().catch(() => {});
    else v.pause();
  }, [heroOnScreen, loopReady]);

  useEffect(() => {
    if (!loopReady || !heroOnScreen) return;
    let raf = 0;
    const [GULL_FROM, GULL_TO] = living.gull; // seconds in the loop when its shadow would cross his face
    const step = () => {
      const v = videoRef.current,
        s = shadowRef.current;
      if (v && s) {
        const t = v.currentTime;
        const p = (t - GULL_FROM) / (GULL_TO - GULL_FROM);
        const on = p > 0 && p < 1;
        s.style.opacity = on ? String(Math.sin(p * Math.PI) * 0.9) : "0";
        s.style.setProperty(
          "--sx",
          `${(living.x[0] + p * (living.x[1] - living.x[0])).toFixed(2)}%`,
        ); // left -> right
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [loopReady, living, heroOnScreen]);

  // ── Music: "Close To Me" by ECHOBEATS (Pixabay Content License), looped with no gap.
  // Its drop (lib/soundtrack.ts DROP_S) is lined up with the moment his name kicks up behind him.
  // Browsers block sound until the visitor clicks, so the loader asks "enter with sound / silently"
  // (the moon and the header toggle count as "with sound" too) and the tilt waits for the answer.
  const trackRef = useRef<Soundtrack | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const soundOnRef = useRef(false);
  const userMutedRef = useRef(false);
  const phaseRef = useRef<Phase>("loading");
  useEffect(() => {
    phaseRef.current = phase;
    if (phase === "reveal") introPlayed = true;
  }, [phase]);

  /** When the drop should hit (performance.now() time), or null once the intro is over. */
  const dropAt = useCallback((): number | null => {
    const now = performance.now();
    const tiltMs = (reduce ? 0.05 : TILT_S) * 1000;
    const minMs = reduce ? 350 : MIN_LOADING_MS;
    const kick = DROP_CUE_S * 1000;
    if (phaseRef.current === "loading")
      return Math.max(now, loadStartRef.current + minMs) + tiltMs + kick;
    if (phaseRef.current === "tilt")
      return tiltStartRef.current + tiltMs + kick;
    return null;
  }, [reduce]);

  const startSound = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    soundOnRef.current = true;
    setSoundOn(true);
    void track.play(dropAt());
  }, [dropAt]);

  /** The entry screen: with sound starts the music on this click (the one browsers insist on). */
  const enter = useCallback(
    (choice: Entry) => {
      entryChoice = choice;
      setEntry(choice);
      userMutedRef.current = choice === "silent";
      if (choice === "sound") startSound();
    },
    [startSound],
  );

  const toggleSound = useCallback(() => {
    if (soundOnRef.current) {
      userMutedRef.current = true;
      soundOnRef.current = false;
      trackRef.current?.pause();
      setSoundOn(false);
      return;
    }
    if (!entryChoice) {
      enter("sound");
      return;
    }
    userMutedRef.current = false;
    startSound();
  }, [startSound, enter]);

  useEffect(() => {
    const track = createSoundtrack(SOUNDTRACK_SRC);
    trackRef.current = track;
    void track.load(); // fetch + decode now, so the first beat is instant
    // Back on the home page after choosing "with sound": the earlier click still counts, so play
    if (entryChoice === "sound" && !userMutedRef.current) startSound();
    return () => {
      track.dispose();
      if (trackRef.current === track) trackRef.current = null;
    };
  }, [startSound]);

  // The loading screen's length depends on the network, so re-cue the drop the moment the tilt starts
  useEffect(() => {
    if (phase === "tilt" && soundOnRef.current)
      void trackRef.current?.play(dropAt());
  }, [phase, dropAt]);

  // Past the hero, the sound toggle stays pinned top-right (the header scrolls away with the hero)
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const check = () => setPastHero(window.scrollY > window.innerHeight * 0.85);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  const revealed = phase === "reveal";
  const uiAt = skipIntro ? 0.05 : UI_AT_S;
  const fade = (delay: number, y = 14) => ({
    initial: { opacity: 0, y: reduce ? 0 : y },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduce ? 0.2 : 0.9,
      ease: OUT,
      delay: reduce ? 0 : delay,
    },
  });

  // ── Cursor depth: beach, name and Arnold drift at different rates with the mouse, plus a warm glow
  // that follows it. Only once the moving beach is up (the still photo has him baked in).
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const depth = loopReady && !reduce;
  const bgX = useTransform(sx, (v) => (depth ? v * -10 : 0));
  const bgY = useTransform(sy, (v) => (depth ? v * -6 : 0));
  const nameX = useTransform(sx, (v) => (depth ? v * 14 : 0));
  const nameY = useTransform(sy, (v) => (depth ? v * 6 : 0));
  const manX = useTransform(sx, (v) => (depth ? v * 26 : 0));
  const manY = useTransform(sy, (v) => (depth ? v * 12 : 0));
  const glowX = useMotionValue(-999);
  const glowY = useMotionValue(-999);
  const glow = useMotionTemplate`radial-gradient(420px circle at ${glowX}px ${glowY}px, rgba(255,170,140,.22), rgba(255,170,140,0) 70%)`;
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    // Nothing moves with the mouse until the intro has finished: mid-tilt the beach, name and
    // Arnold are separate layers, and drifting them apart showed two of him.
    if (e.pointerType !== "mouse" || phase !== "reveal") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
    glowX.set(e.clientX - r.left);
    glowY.set(e.clientY - r.top);
  };

  return (
    <div className="relative">
      <section
        ref={heroRef}
        className="relative h-dvh w-full overflow-hidden bg-[#070b14] text-white"
        style={{
          containerType: "size",
          ["--pad" as string]: "clamp(20px, 3.2vw, 48px)",
        }}
        aria-label="Arnold Kevin Desouza"
        onPointerMove={onPointerMove}
        onPointerLeave={() => {
          mx.set(0);
          my.set(0);
          glowX.set(-999);
        }}
      >
        {/* Camera column: sky on top, beach below; slides up one screen for the tilt */}
        <motion.div
          key={`column-${run}`}
          className="absolute inset-x-0 top-0"
          style={{ height: `${200 - SEAM_VH}%` }}
          initial={{ y: "0%" }}
          animate={{
            y:
              phase === "loading"
                ? "0%"
                : `-${((100 - SEAM_VH) / (200 - SEAM_VH)) * 100}%`,
          }}
          transition={{ duration: reduce ? 0 : TILT_S, ease: EASE }}
        >
          {/* Sky panel */}
          <div
            className="absolute inset-x-0 top-0 overflow-hidden"
            style={{ height: `${(100 / (200 - SEAM_VH)) * 100}%` }}
          >
            <motion.div
              key={`sky-${run}`}
              className="absolute inset-0"
              initial={reduce ? false : { scale: 1.1, x: "1.2%" }}
              animate={{ scale: 1.02, x: "-1.2%" }}
              transition={{ duration: 9, ease: "linear" }}
            >
              {/* x=37% keeps the moon in view on narrow, portrait screens */}
              <Cover ratio={LANDSCAPE} x={37} y={50}>
                <img
                  src={IMAGES.sky}
                  alt=""
                  className="absolute inset-0 h-full w-full"
                />
                {/* Reticle on the moon: the reference point of the chart */}
                <svg
                  aria-hidden
                  viewBox="0 0 2720 1536"
                  className="absolute inset-0 h-full w-full overflow-visible"
                >
                  <motion.g
                    style={{
                      transformOrigin: "1014px 574px",
                      transformBox: "view-box" as CSSProperties["transformBox"],
                    }}
                    initial={
                      reduce ? false : { scale: 2.6, opacity: 0, rotate: -40 }
                    }
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    transition={{ duration: 1.6, ease: OUT, delay: 0.25 }}
                    fill="none"
                    stroke="rgba(255,255,255,.8)"
                    strokeWidth="2.5"
                  >
                    <circle cx="1014" cy="574" r="96" strokeDasharray="6 16" />
                    <path d="M1014 446v-34M1014 702v34M886 574h-34M1142 574h34" />
                  </motion.g>
                  <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: reduce ? 0 : 1.3 }}
                  >
                    {!portrait && (
                      <path
                        d="M1190 574h52"
                        stroke="rgba(255,255,255,.55)"
                        strokeWidth="2"
                      />
                    )}
                    {/* beside the moon on wide screens; under it on phones, where the right edge is close */}
                    <text
                      x={portrait ? 1014 : 1258}
                      y={portrait ? 792 : 582}
                      textAnchor={portrait ? "middle" : "start"}
                      fill="rgba(255,255,255,.9)"
                      fontSize="24"
                      letterSpacing="5"
                      style={{
                        fontFamily:
                          "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
                        textTransform: "uppercase",
                      }}
                    >
                      {soundOn ? "Moon · sound on" : "Tap the moon · sound"}
                    </text>
                  </motion.g>
                </svg>
                {/* The moon is the play button: a tap is the click browsers need before any sound */}
                <button
                  type="button"
                  data-sound-toggle
                  onClick={toggleSound}
                  aria-pressed={soundOn}
                  aria-label={
                    soundOn
                      ? "Turn the soundtrack off"
                      : "Tap the moon to play the soundtrack"
                  }
                  className={`group absolute aspect-square w-[9%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full ${FOCUS}`}
                  style={{
                    left: `${(1014 / 2720) * 100}%`,
                    top: `${(574 / 1536) * 100}%`,
                  }}
                >
                  {/* a slow ripple that invites the tap; it settles once the music is on */}
                  {!soundOn && (
                    <span
                      aria-hidden
                      className="absolute inset-[12%] rounded-full border border-white/50 akd-ripple"
                    />
                  )}
                  <span
                    aria-hidden
                    className="absolute inset-[22%] rounded-full transition-[box-shadow] duration-500 group-hover:shadow-[0_0_60px_18px_rgba(255,224,214,.45)]"
                    style={
                      soundOn
                        ? { boxShadow: "0 0 70px 22px rgba(255,214,200,.5)" }
                        : undefined
                    }
                  />
                </button>
              </Cover>
            </motion.div>
            <Twinkles />
            <Constellation progress={progress} />
          </div>
        </motion.div>

        {/*
          The beach and Arnold: ONE stack that rises with the tilt (same distance, duration and easing as
          the sky column), so there is never a second copy of him fading in on top. Only the backdrop is
          feathered into the sky at the seam; the cut-out of Arnold is never masked, so his hair stays solid.
        */}
        <motion.div
          key={`photo-${run}-${portrait ? "p" : "l"}`}
          className="absolute inset-0"
          initial={{ y: reduce ? "0%" : `${100 - SEAM_VH}%` }}
          animate={{ y: phase === "loading" ? `${100 - SEAM_VH}%` : "0%" }}
          transition={{ duration: reduce ? 0 : TILT_S, ease: EASE }}
        >
          {/* backdrop: the photo (him baked in) and, once it can play, the moving empty beach */}
          <div
            className="absolute inset-0"
            style={{
              WebkitMaskImage: `linear-gradient(to bottom, transparent 0, black ${SEAM_VH}%)`,
              maskImage: `linear-gradient(to bottom, transparent 0, black ${SEAM_VH}%)`,
            }}
          >
            <Cover ratio={portrait ? PORTRAIT : LANDSCAPE}>
              <img
                src={portrait ? IMAGES.heroMobile : IMAGES.hero}
                alt="Arnold Kevin Desouza standing on a beach at dusk, in a black hoodie and tinted glasses"
                className="absolute inset-0 h-full w-full"
              />
              {revealed && !reduce && (
                <motion.div
                  key={`living-${run}-${portrait ? "p" : "l"}`}
                  aria-hidden
                  className="absolute -inset-[2%]"
                  style={{ x: bgX, y: bgY }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: loopReady ? 1 : 0 }}
                  transition={{ duration: 0.8, delay: SETTLE_S }}
                >
                  <video
                    ref={videoRef}
                    src={living.video}
                    muted
                    loop
                    playsInline
                    autoPlay
                    preload="auto"
                    onCanPlay={() => setLoopReady(true)}
                    onError={() => setLoopReady(false)}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </motion.div>
              )}
            </Cover>
          </div>

          <Cover ratio={portrait ? PORTRAIT : LANDSCAPE}>
            {/* His name, kicking up behind him as the intro's last beat */}
            <motion.div
              className="absolute inset-0"
              style={{ x: nameX, y: nameY }}
            >
              <NameBehind
                show={revealed}
                portrait={portrait}
                still={reduce || skipIntro}
                run={run}
              />
            </motion.div>
            {/* The real, still Arnold on top (never masked), with the gull's shadow crossing his face */}
            <motion.div
              aria-hidden
              className="absolute inset-0"
              style={{ x: manX, y: manY }}
            >
              <img
                src={living.cutout}
                alt=""
                className="absolute inset-0 h-full w-full"
              />
              <div
                ref={shadowRef}
                className="absolute inset-0 opacity-0 mix-blend-multiply"
                style={{
                  WebkitMaskImage: `url(${living.cutout})`,
                  maskImage: `url(${living.cutout})`,
                  WebkitMaskSize: "100% 100%",
                  maskSize: "100% 100%",
                  background: `radial-gradient(${living.r} at var(--sx, ${living.x[0]}%) ${living.y}%, rgba(18,12,30,.78) 0%, rgba(18,12,30,.4) 45%, rgba(18,12,30,0) 100%)`,
                }}
              />
            </motion.div>
            {/* Caption pinned to the photo, the way a data point gets annotated (wide screens only) */}
            {!portrait && revealed && (
              <div aria-hidden className="absolute inset-0">
                <svg
                  viewBox="0 0 2720 1536"
                  className="absolute inset-0 h-full w-full overflow-visible"
                  fill="none"
                >
                  <motion.path
                    d="M1764 566 L1900 452 H1952"
                    stroke="rgba(255,255,255,.75)"
                    strokeWidth="2.5"
                    initial={{ pathLength: reduce ? 1 : 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{
                      duration: 0.9,
                      ease: OUT,
                      delay: reduce ? 0 : uiAt + 0.4,
                    }}
                  />
                  <motion.circle
                    cx="1764"
                    cy="566"
                    r="9"
                    stroke="rgba(255,255,255,.85)"
                    strokeWidth="2.5"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      duration: 0.4,
                      delay: reduce ? 0 : uiAt + 0.3,
                    }}
                  />
                </svg>
                <motion.p
                  className={`${MONO} absolute left-[72.4%] top-[27.6%] leading-[1.7] text-white/90`}
                  style={SHADOW}
                  {...fade(uiAt + 0.9, 6)}
                >
                  <span className="text-[#ffb7a6]">Fig. 01</span>
                  <br />
                  Arnold, end of blue hour
                </motion.p>
              </div>
            )}
          </Cover>
          {/* warm light that follows the cursor */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 mix-blend-soft-light"
            style={{ background: glow }}
          />
        </motion.div>

        {/* Readability: a touch of shade under the logo, and behind the name once revealed */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[22%] bg-gradient-to-b from-[#04060c]/55 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[30%] bg-gradient-to-t from-[#04060c]/50 to-transparent"
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            // lighter than before: the glass card carries the readability now, so the photo stays bright
            background: portrait
              ? "linear-gradient(to top, rgba(4,6,12,.75) 0%, rgba(4,6,12,.38) 26%, rgba(4,6,12,0) 48%)"
              : "linear-gradient(to top, rgba(4,6,12,.62) 0%, rgba(4,6,12,.26) 26%, rgba(4,6,12,0) 46%)",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: revealed ? 1 : 0 }}
          transition={{ duration: 1.2, delay: revealed && !reduce ? 0.3 : 0 }}
        />

        {/* Top: the wordmark (plain markup, no fade: there from the very first frame, even before hydration) and Vancouver time. Corners only: the centre stays clear for his head. */}
        <header className="absolute inset-x-0 top-0 z-30 flex items-start justify-between px-[var(--pad)] pt-[clamp(16px,2.6vw,34px)]">
          <Link
            href="/"
            aria-label="AKD, home"
            className={`font-logo text-[clamp(2rem,3.1vw,2.75rem)] leading-none tracking-[0.04em] text-white ${FOCUS}`}
            style={{ textShadow: "0 2px 22px rgba(3,6,14,.55)" }}
          >
            AKD
          </Link>
          <div
            className={`${MONO} flex items-center gap-4 pt-1.5 text-white/80`}
            style={SHADOW}
          >
            {/* Sound toggle: a small rounded pill with animated bars while playing */}
            <SoundToggle on={soundOn} onToggle={toggleSound} />

            <span>
              <span className="max-[420px]:hidden">Vancouver </span>
              <span suppressHydrationWarning className="tabular-nums">
                {time}
              </span>
            </span>
          </div>
        </header>

        {/* Entry: browsers only allow sound after a click, so the intro asks for one. The tilt waits for
            the answer (and for the images), so the drop still lands on the name kick. */}
        <AnimatePresence>
          {phase === "loading" && !entry && (
            <motion.div
              key="entry"
              role="group"
              aria-label="How would you like to enter?"
              className={`absolute z-30 flex flex-col gap-3 ${
                portrait
                  ? "inset-x-0 bottom-[18%] items-center px-5"
                  : "bottom-[clamp(22px,5cqh,52px)] right-[var(--pad)] items-end"
              }`}
              initial={{ opacity: 0, y: reduce ? 0 : 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: reduce ? 0 : -8,
                transition: { duration: 0.35 },
              }}
              transition={{ duration: 0.8, delay: reduce ? 0 : 0.5, ease: OUT }}
            >
              <p className={`${MONO} text-white/70`} style={SHADOW}>
                Best with sound · headphones on
              </p>
              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  data-sound-toggle
                  autoFocus
                  onClick={() => enter("sound")}
                  className={`group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-gradient-to-r from-[#ffe0d6] via-[#ffb7a6] to-[#ff8f7e] px-5 py-3 text-sm font-medium text-[#05070f] shadow-[0_14px_40px_-12px_rgba(255,140,130,.85)] transition-transform hover:-translate-y-0.5 ${FOCUS}`}
                >
                  <span aria-hidden className="flex h-3 items-end gap-[2px]">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className="akd-eq w-[2px] rounded-full bg-current"
                        style={{ animationDelay: `${i * 0.12}s` }}
                      />
                    ))}
                  </span>
                  Enter with sound
                </button>
                <button
                  type="button"
                  data-sound-toggle
                  onClick={() => enter("silent")}
                  className={`inline-flex cursor-pointer items-center rounded-full border border-white/25 bg-white/[0.06] px-5 py-3 text-sm text-white/85 backdrop-blur transition-colors hover:border-white/50 hover:text-white ${FOCUS}`}
                >
                  Enter silently
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading / tilt readout, bottom-left: the spot the name will take */}
        <AnimatePresence>
          {/* on phones it leaves as the tilt starts, so it never crosses his face as he rises into frame */}
          {(phase === "loading" || (phase === "tilt" && !portrait)) && (
            <motion.div
              key={`readout-${run}`}
              role="status"
              aria-label="Loading"
              className={`${MONO} absolute bottom-[clamp(22px,5cqh,52px)] left-[var(--pad)] z-20 leading-[1.9] text-white/90`}
              style={SHADOW}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.35 } }}
              transition={{ duration: 0.9, delay: 0.2 }}
            >
              <p aria-hidden className="text-white/65">
                Vancouver, BC · 49.28° N 123.12° W
              </p>
              <p aria-hidden className="tabular-nums">
                <span className="text-[#ffb7a6]">Alt </span>
                <motion.span>{altText}</motion.span>
                <span className="text-white/45"> · </span>
                {phase === "loading" && loaded && !entry ? (
                  <>Sky plotted · ready when you are</>
                ) : phase === "loading" ? (
                  <>
                    Plotting the sky <motion.span>{percent}</motion.span>%
                  </>
                ) : (
                  <>Tilting to the horizon</>
                )}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reveal. The name is the big one behind him (that is the h1); the corners carry the rest:
            bottom-left the facts, bottom-right the role and links, the scroll cue on his hoodie. */}
        <h1 className="sr-only">
          Arnold Kevin Desouza, Data Engineer + Analyst
        </h1>
        <AnimatePresence>
          {revealed && (
            <motion.div
              key={`ui-${run}`}
              className={`absolute inset-x-0 bottom-0 z-20 ${
                portrait
                  ? "flex flex-col gap-4 px-5 pb-6"
                  : "flex items-end justify-between gap-10 px-[var(--pad)] pb-[clamp(22px,5cqh,52px)]"
              }`}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
            >
              {/* bottom-left: where he is, what he does, since when (wide screens) */}
              {!portrait && (
                <div className="flex flex-col items-start gap-5">
                  <motion.p
                    className={`${MONO} inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 text-white/80 backdrop-blur`}
                    {...fade(uiAt)}
                  >
                    <span
                      aria-hidden
                      className="h-1.5 w-1.5 rounded-full bg-[#ffb7a6] shadow-[0_0_10px_#ffb7a6]"
                    />
                    Vancouver, BC · 49.28° N
                  </motion.p>
                  <ul
                    className={`${MONO} flex flex-col gap-3 text-white/85`}
                    style={SHADOW}
                  >
                    {[
                      ["Role", "Data Engineer + Analyst"],
                      ["Now", "Analyst, Coulson Group"],
                      ["Data", "Since 2021"],
                    ].map(([k, v], i) => (
                      <motion.li
                        key={k}
                        className="flex items-center gap-3"
                        {...fade(uiAt + 0.12 + i * 0.1, 8)}
                      >
                        <span className="w-[4.5em] whitespace-nowrap text-[#ffb7a6]">
                          {k}
                        </span>
                        <span aria-hidden className="h-px w-8 bg-white/30" />
                        <span>{v}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              )}

              {/* bottom-right (phones: the whole block): the role, one line, the links */}
              <div
                className={
                  portrait
                    ? "flex flex-col items-center text-center"
                    : "flex max-w-[min(28rem,32cqw)] flex-col items-end text-right"
                }
              >
                <motion.p
                  className="font-serif text-[clamp(1.8rem,2.9cqw,3rem)] italic leading-none text-[#ffe0d6]"
                  style={SHADOW}
                  onPointerEnter={(e) =>
                    e.pointerType === "mouse" &&
                    !reduce &&
                    setNameNonce((n) => n + 1)
                  }
                  {...fade(uiAt + 0.1)}
                >
                  <Decode
                    text="Data Engineer + Analyst"
                    nonce={nameNonce}
                    still={reduce}
                    delay={nameNonce === 0 ? uiAt + 0.1 : 0}
                    duration={nameNonce === 0 ? 0.9 : 0.5}
                  />
                </motion.p>
                <motion.p
                  className="mt-3 text-[clamp(0.95rem,1.1cqw,1.05rem)] leading-relaxed text-white/75"
                  style={SHADOW}
                  {...fade(uiAt + 0.3)}
                >
                  Pipelines, forecasts and dashboards that finance teams
                  actually use.
                </motion.p>
                <motion.div
                  className={`mt-5 flex flex-wrap items-center gap-3 ${portrait ? "justify-center" : ""}`}
                  {...fade(uiAt + 0.45)}
                >
                  <SkyButton href="#work">Explore my work</SkyButton>
                  <SkyButton href="/resume" variant="moon">
                    Resume
                  </SkyButton>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scroll cue, bottom centre (over his hoodie) */}
        <AnimatePresence>
          {revealed && !portrait && (
            <motion.a
              key={`next-${run}`}
              href="#story"
              className={`${MONO} group absolute bottom-[clamp(22px,5cqh,52px)] left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 text-center text-white/75 transition-colors hover:text-white ${FOCUS}`}
              style={SHADOW}
              {...fade(uiAt + 0.9)}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
            >
              <span className="text-[#ffb7a6] transition-transform duration-500 group-hover:translate-y-1">
                <MiniConstellation />
              </span>
              Scroll
            </motion.a>
          )}
        </AnimatePresence>

        {/* Pinned sound toggle once the hero has scrolled away */}
        {pastHero &&
          createPortal(
            <AnimatePresence>
              <motion.div
                key="pinned-sound"
                className="fixed right-[var(--pad)] top-[max(14px,env(safe-area-inset-top))] z-50"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
              >
                <SoundToggle
                  on={soundOn}
                  onToggle={toggleSound}
                  className="border-white/15 bg-[#0c101e]/60 shadow-[0_12px_40px_-16px_rgba(0,0,0,.8)] backdrop-blur-xl"
                />
              </motion.div>
            </AnimatePresence>,
            document.body,
          )}

        {/* Bottom edge feathers into the same night colour the next section starts with: no seam, at any point of the intro */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[14%] bg-gradient-to-t from-[#070912] to-transparent"
        />

        {/* Fine film grain */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-40 opacity-[0.035]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
          }}
        />

        <style jsx global>{`
          .akd-twinkle {
            opacity: 0.15;
            animation-name: akd-twinkle;
            animation-iteration-count: infinite;
            animation-timing-function: ease-in-out;
          }
          @keyframes akd-twinkle {
            0%,
            100% {
              opacity: 0.12;
              transform: scale(0.8);
            }
            50% {
              opacity: 0.95;
              transform: scale(1.15);
            }
          }
          .akd-ripple {
            animation: akd-ripple 2.4s ease-out infinite;
          }
          @keyframes akd-ripple {
            0% {
              transform: scale(0.85);
              opacity: 0.7;
            }
            100% {
              transform: scale(1.9);
              opacity: 0;
            }
          }
          .akd-eq {
            height: 3px;
            animation: akd-eq 0.9s ease-in-out infinite;
          }
          @keyframes akd-eq {
            0%,
            100% {
              height: 3px;
            }
            50% {
              height: 12px;
            }
          }
          @media (prefers-reduced-motion: reduce) {
            .akd-twinkle {
              animation: none;
              opacity: 0.5;
            }
            .akd-eq {
              animation: none;
              height: 8px;
            }
            .akd-ripple {
              animation: none;
              opacity: 0.5;
            }
          }
        `}</style>
      </section>
    </div>
  );
}
