"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { CASE_STUDIES } from "@/content/caseStudies";
import { CaseChart } from "@/components/charts/Charts";
import { Skew } from "@/components/SmoothScroll";
import { Chapter, Reveal, TideText } from "@/components/story";

const OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const N = CASE_STUDIES.length;
/** How long the stage stays on one case before moving to the next, when nobody is steering. */
const DWELL = 5600;

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`size-5 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/**
 * Chapter two: an index and a stage.
 *
 * Large screens: the five cases are an index on the left (every row is the link, with its own arrow
 * button), and one stage on the right shows the current case: its recreated chart, the headline
 * outcome and a "Read the case" button. Left alone, the stage moves to the next case every few
 * seconds and a sunset highlight glides down the index with it. Hover or focus a row and you are
 * steering: the highlight slides to it and the stage crossfades. Rows are all the same height and
 * nothing changes size, so nothing jumps; everything that moves is a transform or an opacity.
 *
 * Smaller screens: no stage. Each row carries its own chart and a full "Open the case" button, and
 * the row crossing the middle of the screen is the lit one, so it works by scrolling, not hovering.
 *
 * The loops (auto-advance, drifting glow, floating chart) stop when the section is off screen and
 * for reduced motion.
 */
export default function Work() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false); // section on screen
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [wide, setWide] = useState<boolean | null>(null); // the two-column layout (lg and up)
  const held = hover || focus;
  const running = !!wide && live && !held && !reduce;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setWide(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // nobody steering: move on to the next case
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % N), DWELL);
    return () => window.clearTimeout(t);
  }, [running, active]);

  // smaller screens: the row crossing the middle of the screen is the lit one
  useEffect(() => {
    if (wide !== false) return;
    const items = listRef.current?.querySelectorAll<HTMLElement>(":scope > li");
    if (!items?.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting)
            setActive(Number((e.target as HTMLElement).dataset.case));
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    items.forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, [wide]);

  // the chart on the stage leans a few degrees towards the cursor (3D, so it stays on the compositor)
  const rx = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 });
  const lean = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 9);
    rx.set(((e.clientY - r.top) / r.height - 0.5) * -7);
  };
  const settle = () => {
    rx.set(0);
    ry.set(0);
  };

  const current = CASE_STUDIES[active];

  return (
    <section
      ref={sectionRef}
      id="work"
      data-sky="twilight"
      data-live={live}
      aria-labelledby="work-title"
      className="work relative px-[var(--pad)] py-[16vh]"
    >
      <div className="mx-auto max-w-7xl">
        <Chapter n="02">Selected work</Chapter>
        <h2
          id="work-title"
          className="mt-6 font-condensed text-[clamp(2.4rem,8.2vw,8rem)] font-black uppercase leading-[0.9] sm:whitespace-nowrap"
        >
          <TideText text="Data, made" />{" "}
          <TideText text="useful" className="text-peach" delay={0.2} />
        </h2>
        <Reveal
          as="p"
          className="mt-6 max-w-xl font-serif text-xl leading-snug text-sand/70"
        >
          Five projects from the finance side of an aviation company. The charts
          are recreated with sample data; the problems are real.{" "}
          <span className="text-peach">Open any one for the full case.</span>
        </Reveal>

        <Skew className="mt-14">
          <Reveal>
            <div
              className="grid items-stretch gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10"
              onPointerEnter={(e) =>
                e.pointerType === "mouse" && setHover(true)
              }
              onPointerLeave={() => setHover(false)}
              onFocus={() => setFocus(true)}
              onBlur={() => setFocus(false)}
            >
              {/* ── the index: every row is the link ── */}
              <div className="relative">
                {/* large screens: one highlight that glides from row to row (rows are equal height) */}
                <span
                  aria-hidden
                  className="work-highlight pointer-events-none absolute inset-x-0 top-0 hidden lg:block"
                  style={{
                    height: `${100 / N}%`,
                    transform: `translate3d(0, ${active * 100}%, 0)`,
                  }}
                >
                  <span className="absolute inset-y-3 left-0 w-[3px] rounded-full bg-gradient-to-b from-[#ffe0d6] via-[#ffb7a6] to-[#ff8f7e]" />
                  {/* how long until the stage moves on */}
                  <span className="absolute inset-x-6 bottom-0 h-px overflow-hidden bg-white/10">
                    <span
                      key={`${active}-${running}`}
                      className={`block h-full origin-left bg-gradient-to-r from-[#c3cdff] to-[#ffb7a6] ${running ? "work-progress" : "opacity-60"}`}
                      style={
                        running
                          ? { animationDuration: `${DWELL}ms` }
                          : undefined
                      }
                    />
                  </span>
                </span>

                <ol
                  ref={listRef}
                  className="relative border-t border-line lg:grid lg:h-full lg:auto-rows-fr lg:border-t-0"
                >
                  {CASE_STUDIES.map((c, i) => {
                    const on = i === active;
                    return (
                      <li
                        key={c.slug}
                        data-case={i}
                        className="border-b border-line lg:border-white/[0.06] lg:last:border-b-0"
                      >
                        <Link
                          href={`/projects/${c.slug}`}
                          data-active={on}
                          onPointerEnter={(e) =>
                            e.pointerType === "mouse" && setActive(i)
                          }
                          onFocus={() => setActive(i)}
                          className="group relative grid h-full gap-x-8 gap-y-5 rounded-2xl py-8 outline-none focus-visible:ring-2 focus-visible:ring-peach/80 md:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] md:items-center lg:grid-cols-[2rem_minmax(0,1fr)_auto] lg:gap-x-5 lg:px-6 lg:py-[1.15rem]"
                        >
                          {/* smaller screens: the lit row gets its own soft light */}
                          <span
                            aria-hidden
                            className="work-rowlight pointer-events-none absolute -inset-x-3 inset-y-0 rounded-2xl opacity-0 transition-opacity duration-700 group-data-[active=true]:opacity-100 lg:hidden"
                          />

                          <span className="eyebrow relative hidden tabular-nums text-sand/40 transition-colors duration-500 group-data-[active=true]:text-peach lg:block">
                            {c.index}
                          </span>

                          <span className="relative block min-w-0 transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none lg:group-data-[active=true]:translate-x-2">
                            <span className="eyebrow flex items-center gap-3 tabular-nums text-peach lg:hidden">
                              {c.index}
                              <span
                                aria-hidden
                                className="h-px w-8 bg-peach/40"
                              />
                            </span>
                            <span className="mt-4 block font-condensed text-[clamp(1.9rem,6vw,3rem)] font-bold uppercase leading-[0.95] text-sand transition-colors duration-500 lg:mt-0 lg:text-[clamp(1.5rem,2.3vw,2.25rem)] lg:text-sand/60 lg:group-data-[active=true]:text-glow">
                              {c.title}
                            </span>
                            <span className="mt-3 block max-w-xl text-base text-sand/65 lg:mt-1.5 lg:text-[0.92rem] lg:leading-snug lg:text-sand/45 lg:transition-colors lg:duration-500 lg:group-data-[active=true]:text-sand/75">
                              {c.tagline}
                            </span>
                            <span className="sr-only max-lg:hidden">
                              {" "}
                              {c.outcome.value}: {c.outcome.label}.
                            </span>
                          </span>

                          {/* smaller screens: the row's own chart */}
                          {wide !== true && (
                            <span className="relative block rounded-2xl border border-white/10 bg-[#0b0f24]/55 p-4 lg:hidden">
                              <span
                                aria-hidden
                                className="pointer-events-none block"
                              >
                                <CaseChart kind={c.chart} compact />
                              </span>
                              <span className="mt-4 flex items-center gap-4 border-t border-white/10 pt-3 md:flex-col md:items-start md:gap-1.5">
                                <span className="shrink-0 whitespace-nowrap font-condensed text-[1.9rem] font-black uppercase leading-none text-glow">
                                  {c.outcome.value}
                                </span>
                                <span className="font-serif text-base italic leading-snug text-sand/75">
                                  {c.outcome.label}
                                </span>
                              </span>
                            </span>
                          )}

                          {/* smaller screens: a full button */}
                          <span className="relative flex items-center justify-between gap-4 rounded-full bg-[#ffb7a6] py-1.5 pl-6 pr-1.5 text-[#1a0a10] shadow-[0_14px_40px_-18px_rgba(255,143,126,.9)] md:col-span-2 md:justify-self-start lg:hidden">
                            <span className="font-sans text-[15px] font-semibold leading-none tracking-[0.005em]">
                              Open the case
                            </span>
                            <span className="grid size-10 place-items-center rounded-full bg-[#1a0a10] text-[#ffb7a6]">
                              <Arrow className="work-nudge" />
                            </span>
                          </span>

                          {/* large screens: the row's arrow button; the current one fills with sunset */}
                          <span
                            aria-hidden
                            className="relative hidden size-12 shrink-0 place-items-center overflow-hidden rounded-full border border-white/20 bg-white/[0.08] text-sand transition-colors duration-500 group-data-[active=true]:border-transparent group-data-[active=true]:text-[#1a0a10] lg:grid"
                          >
                            <span className="absolute inset-0 bg-gradient-to-br from-[#ffe0d6] via-[#ffb7a6] to-[#ff8f7e] opacity-0 transition-opacity duration-500 group-data-[active=true]:opacity-100" />
                            <Arrow className="relative transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-data-[active=true]:translate-x-[240%] motion-reduce:transition-none" />
                            <Arrow className="absolute -translate-x-[240%] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-data-[active=true]:translate-x-0 motion-reduce:transition-none" />
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* ── the stage (large screens): the current case, bigger. A mouse shortcut to the same
                     page as the lit row; keyboards and screen readers use the rows. ── */}
              <Link
                href={`/projects/${current.slug}`}
                tabIndex={-1}
                aria-hidden
                onPointerMove={lean}
                onPointerLeave={settle}
                className="work-stage group/stage relative hidden flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b0f24]/60 p-7 outline-none lg:flex xl:p-9"
              >
                <span className="work-glow work-glow-a" />
                <span className="work-glow work-glow-b" />

                <span className="eyebrow relative flex items-center justify-between gap-4 text-sand/55">
                  <span className="flex items-center gap-2 tabular-nums">
                    Case
                    {/* the number rolls like a counter */}
                    <span className="relative block h-[1.4em] overflow-hidden text-glow">
                      <span
                        className="block transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none"
                        style={{
                          transform: `translate3d(0, ${(-active * 100) / N}%, 0)`,
                        }}
                      >
                        {CASE_STUDIES.map((c) => (
                          <span
                            key={c.slug}
                            className="block h-[1.4em] leading-[1.4em]"
                          >
                            {c.index}
                          </span>
                        ))}
                      </span>
                    </span>
                    <span className="text-sand/35">
                      / {String(N).padStart(2, "0")}
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="work-pulse size-1.5 shrink-0 rounded-full bg-peach" />
                    <span className="whitespace-nowrap">
                      <span className="max-xl:hidden">Illustrative · </span>
                      Sample data
                    </span>
                  </span>
                </span>

                {/* the chart: drawn again each time its case comes up; floats, and leans to the cursor */}
                <span className="relative my-auto block py-6 [perspective:1100px]">
                  <motion.span
                    className="block"
                    style={{
                      rotateX: rx,
                      rotateY: ry,
                      willChange: "transform",
                    }}
                  >
                    <span className="work-float pointer-events-none relative block aspect-[640/300]">
                      <AnimatePresence initial={false}>
                        {wide && (
                          <motion.span
                            key={current.slug}
                            className="absolute inset-0 flex items-center [&>div]:w-full"
                            initial={
                              reduce ? { opacity: 0 } : { opacity: 0, y: 16 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            exit={
                              reduce ? { opacity: 0 } : { opacity: 0, y: -12 }
                            }
                            transition={{ duration: 0.6, ease: OUT }}
                          >
                            <CaseChart kind={current.chart} compact />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </motion.span>
                </span>

                {/* the outcome: all five sit in one cell and crossfade, so the stage never changes size */}
                <span className="relative block border-t border-white/10 pt-6">
                  <span className="grid">
                    {CASE_STUDIES.map((c, i) => (
                      <span
                        key={c.slug}
                        data-active={i === active}
                        className="work-outcome col-start-1 row-start-1 flex items-center gap-5"
                      >
                        <span className="shrink-0 whitespace-nowrap font-condensed text-[clamp(2.6rem,3.6vw,3.6rem)] font-black uppercase leading-[0.9] text-glow">
                          {c.outcome.value}
                        </span>
                        <span className="font-serif text-lg italic leading-snug text-sand/75">
                          {c.outcome.label}
                        </span>
                      </span>
                    ))}
                  </span>
                  <span className="mt-6 flex items-center justify-between gap-3 rounded-full bg-[#ffb7a6] py-1.5 pl-7 pr-1.5 text-[#1a0a10] shadow-[0_18px_44px_-18px_rgba(255,143,126,.9)] transition-colors duration-300 group-hover/stage:bg-[#ffc6b8]">
                    <span className="font-sans text-[15px] font-semibold leading-none tracking-[0.005em]">
                      Read the case
                    </span>
                    <span className="grid size-11 place-items-center rounded-full bg-[#1a0a10] text-[#ffb7a6] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover/stage:translate-x-0 motion-reduce:transition-none">
                      <Arrow className="work-nudge" />
                    </span>
                  </span>
                </span>
              </Link>
            </div>
          </Reveal>
        </Skew>
      </div>
    </section>
  );
}
