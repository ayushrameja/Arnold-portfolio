"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useLenis } from "lenis/react";
import { EXPERIENCE } from "@/content/profile";
import { Chapter, Reveal, TideText } from "@/components/story";

// oldest first: the line climbs like a chart as the career goes on
const ROLES = [...EXPERIENCE].reverse();
// star positions in a 1000 x 600 sky, rising left to right
const STARS: [number, number][] = [
  [80, 500],
  [270, 430],
  [470, 330],
  [690, 240],
  [910, 90],
];
const PATH = STARS.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");

/**
 * Chapter three. The career as a constellation: as you scroll, the line is drawn star to star and
 * each role lights up in turn, oldest to newest. On phones it becomes a plain list of stars.
 */
export default function Career() {
  const ref = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const draw = useTransform(p, [0.05, 0.9], [0, 1]);
  const [active, setActive] = useState(0);
  useMotionValueEvent(p, "change", (v) => setActive(stopAt(v)));
  const role = ROLES[active];

  // Phones: which stop is at the middle of the screen, for the sticky counter
  const { scrollYProgress: lp } = useScroll({
    target: listRef,
    offset: ["start 60%", "end 60%"],
  });
  const [mActive, setMActive] = useState(0);
  useEffect(() => {
    const items = listRef.current?.querySelectorAll<HTMLElement>(":scope > li");
    if (!items?.length) return;
    // the stop crossing a line 40% down the screen is the current one
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting)
            setMActive(Number((e.target as HTMLElement).dataset.stop));
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    items.forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);
  const fill = useTransform(lp, [0, 1], [0, 1]);

  /** Jump to a stop (desktop): scroll to the middle of its slice of the pinned section. */
  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    const y = top + (0.05 + ((i + 0.5) / ROLES.length) * 0.85) * travel;
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };
  const last = active === ROLES.length - 1;

  return (
    <section
      id="career"
      data-sky="blue"
      aria-labelledby="career-title"
      className="relative"
    >
      {/* Phones: the big title scrolls by as usual (desktop has it inside the pinned panel) */}
      <div className="px-[var(--pad)] pt-[16vh] md:hidden">
        <Chapter n="03">Career</Chapter>
        <h2
          id="career-title"
          className="mt-6 font-condensed text-[clamp(3.5rem,10vw,9rem)] font-black uppercase leading-[0.85]"
        >
          <TideText text="Five stops," />
          <br />
          <TideText text="one line" className="text-peach" delay={0.2} />
        </h2>
      </div>

      {/* Desktop: pinned constellation, with its title, progress and a scroll hint pinned along with it */}
      <div
        ref={ref}
        className="relative hidden pt-[10vh] md:block"
        style={{ height: `${ROLES.length * 75 + 40}vh` }}
      >
        <div className="sticky top-0 flex h-dvh flex-col justify-center gap-[3vh] px-[var(--pad)] py-[9vh]">
          <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-8">
            <div>
              <Chapter n="03">Career</Chapter>
              <p
                aria-hidden
                className="mt-4 font-condensed text-[clamp(2.6rem,5vw,5rem)] font-black uppercase leading-[0.85]"
              >
                Five stops, <span className="text-peach">one line</span>
              </p>
            </div>
            {/* progress: where you are on the line; each stop jumps to its role */}
            <div className="flex flex-col items-end gap-3">
              <p className="eyebrow tabular-nums text-sand/60">
                Stop{" "}
                <span className="text-glow">
                  {String(active + 1).padStart(2, "0")}
                </span>{" "}
                / {String(ROLES.length).padStart(2, "0")}
              </p>
              <ol className="flex items-center gap-1" aria-label="Career stops">
                {ROLES.map((r, i) => (
                  <li key={r.org}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-label={`${r.org}, ${r.start.slice(-4)}`}
                      aria-current={i === active ? "step" : undefined}
                      className="group/dot flex h-8 cursor-pointer items-center px-1 outline-none focus-visible:ring-2 focus-visible:ring-peach/80"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition-all duration-500 ${
                          i === active
                            ? "w-9 bg-glow"
                            : i < active
                              ? "w-4 bg-peach/70"
                              : "w-4 bg-white/20 group-hover/dot:bg-white/45"
                        }`}
                      />
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="mx-auto grid w-full max-w-7xl grid-cols-[1.25fr_1fr] items-center gap-12">
            <svg
              viewBox="0 0 1000 600"
              className="max-h-[52dvh] w-full overflow-visible"
              aria-hidden
            >
              <path
                d={PATH}
                fill="none"
                stroke="rgba(244,237,231,.12)"
                strokeWidth={1.5}
                strokeDasharray="3 6"
              />
              <motion.path
                d={PATH}
                fill="none"
                stroke="url(#career-line)"
                strokeWidth={2}
                strokeLinecap="round"
                style={{ pathLength: reduce ? 1 : draw }}
              />
              <defs>
                <linearGradient id="career-line" x1="0" x2="1">
                  <stop offset="0" stopColor="#c3cdff" />
                  <stop offset="1" stopColor="#ffb7a6" />
                </linearGradient>
              </defs>
              {STARS.map(([x, y], i) => {
                const lit = i <= active;
                return (
                  <g key={i} className="cursor-pointer" onClick={() => goTo(i)}>
                    {/* bigger invisible target, so the stars are easy to click */}
                    <circle cx={x} cy={y} r={40} fill="transparent" />
                    <motion.circle
                      cx={x}
                      cy={y}
                      r={28}
                      fill="#ffb7a6"
                      initial={false}
                      animate={{
                        opacity: i === active ? 0.18 : 0,
                        scale: i === active ? 1 : 0.4,
                      }}
                      style={{ transformOrigin: `${x}px ${y}px` }}
                    />
                    <motion.circle
                      cx={x}
                      cy={y}
                      r={4}
                      initial={false}
                      animate={{
                        r: i === active ? 9 : lit ? 6 : 4,
                        fill: lit ? "#ffe0d6" : "#3a4166",
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 20,
                      }}
                    />
                    <text
                      x={x}
                      y={y + 44}
                      textAnchor="middle"
                      fontSize={15}
                      letterSpacing="2"
                      fill={
                        lit ? "rgba(244,237,231,.85)" : "rgba(244,237,231,.3)"
                      }
                      className="font-mono uppercase"
                    >
                      {ROLES[i].start.slice(-4)}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="relative min-h-[24rem]" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.article
                  key={role.org}
                  initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -24, filter: "blur(6px)" }}
                  transition={{ duration: 0.45 }}
                >
                  <RoleCard role={role} />
                </motion.article>
              </AnimatePresence>
            </div>
          </div>

          {/* scroll hint: says there's more, until the last stop */}
          <div className="mx-auto flex w-full max-w-7xl justify-center">
            <motion.p
              aria-hidden
              className="eyebrow flex items-center gap-3 text-sand/55"
              animate={{ opacity: last ? 0 : 1 }}
              transition={{ duration: 0.4 }}
            >
              <ScrollDots />
              Keep scrolling to follow the line
            </motion.p>
          </div>
        </div>
      </div>
      {/* the real heading for screen readers on desktop */}
      <h2 className="sr-only max-md:hidden">Career: five stops, one line</h2>

      {/* Phones: a list of stars, with the title and a counter pinned on top while you're in it */}
      <div className="relative mt-10 pb-[10vh] md:hidden">
        <div className="sticky top-0 z-20 border-b border-white/10 bg-[#0a0e24]/90 px-[var(--pad)] pb-3 pt-[max(16px,env(safe-area-inset-top))] backdrop-blur-md">
          <p className="flex items-baseline gap-3 pr-28">
            <span className="font-condensed text-2xl font-black uppercase leading-none">
              Five stops, <span className="text-peach">one line</span>
            </span>
          </p>
          <p className="eyebrow mt-1.5 tabular-nums text-sand/55">
            Stop{" "}
            <span className="text-glow">
              {String(mActive + 1).padStart(2, "0")}
            </span>{" "}
            / {String(ROLES.length).padStart(2, "0")}
            <span className="text-sand/35">
              {mActive < ROLES.length - 1
                ? " · scroll for more"
                : " · last stop"}
            </span>
          </p>
        </div>
        <ol
          ref={listRef}
          className="relative mx-[var(--pad)] mt-6 space-y-12 border-l border-line pl-7"
        >
          {/* the line fills in as you scroll */}
          <motion.span
            aria-hidden
            className="absolute -left-px top-0 h-full w-px origin-top bg-gradient-to-b from-[#c3cdff] to-[#ffb7a6]"
            style={{ scaleY: reduce ? 1 : fill }}
          />
          {[...ROLES].reverse().map((r, i) => (
            <li key={r.org} className="relative" data-stop={i}>
              <Reveal>
                <span
                  aria-hidden
                  className="absolute -left-[33px] top-1.5 h-2.5 w-2.5 rounded-full bg-glow shadow-[0_0_14px_#ffb7a6]"
                />
                <RoleCard role={r} />
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** stop index for a scroll progress (0..1) of the pinned section */
function stopAt(v: number) {
  return Math.min(
    ROLES.length - 1,
    Math.max(0, Math.floor(((v - 0.05) / 0.85) * ROLES.length)),
  );
}

/** Three dots dropping in turn: "there's more below", no arrow. */
function ScrollDots() {
  return (
    <span aria-hidden className="flex flex-col items-center gap-[3px]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="akd-drop size-1 rounded-full bg-peach"
          style={{ animationDelay: `${i * 0.18}s` }}
        />
      ))}
    </span>
  );
}

function RoleCard({ role }: { role: (typeof ROLES)[number] }) {
  return (
    <>
      <p className="eyebrow text-peach">
        {role.start} – {role.end} · {role.location}
      </p>
      <h3 className="mt-3 font-condensed text-[clamp(2.2rem,4vw,3.6rem)] font-bold uppercase leading-[0.95]">
        {role.org}
      </h3>
      <p className="mt-1 font-serif text-xl italic text-sand/75">
        {role.title}
      </p>
      {role.stat && (
        <p className="mt-5 font-condensed text-4xl font-bold text-glow">
          {role.stat}
        </p>
      )}
      <p className="mt-4 max-w-md text-sand/70">{role.summary}</p>
      <ul className="mt-5 max-w-md space-y-2 text-sm text-sand/60">
        {role.highlights.slice(0, 3).map((h) => (
          <li key={h} className="flex gap-3">
            <span
              aria-hidden
              className="mt-2 h-1 w-1 shrink-0 rounded-full bg-peach"
            />
            {h}
          </li>
        ))}
      </ul>
    </>
  );
}
