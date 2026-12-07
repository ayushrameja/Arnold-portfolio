"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import RollText from "@/components/RollText";
import { CASE_STUDIES } from "@/content/caseStudies";
import { CaseChart } from "@/components/charts/Charts";
import { Skew } from "@/components/SmoothScroll";
import { Chapter, Reveal, TideText } from "@/components/story";

const SUNSET = ["#ffe0d6", "#ffb7a6", "#ff8f7e", "#c3cdff"];
const OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** A right arrow, drawn so it can slide on hover. */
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
 * Chapter two. Five case studies as cards that plainly open: each shows its (recreated) chart, and
 * ends in a solid sunset arrow button. On hover the card lifts, a soft light follows the cursor
 * across it, and the button slides open to "Read the case".
 */
export default function Work() {
  const reduce = useReducedMotion();

  return (
    <section
      id="work"
      data-sky="twilight"
      aria-labelledby="work-title"
      className="relative px-[var(--pad)] py-[16vh]"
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
          <ol className="flex flex-col gap-4 md:gap-5">
            {CASE_STUDIES.map((c, i) => (
              <motion.li
                key={c.slug}
                initial={reduce ? false : { opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                transition={{ duration: 0.9, ease: OUT, delay: (i % 2) * 0.06 }}
              >
                <Link
                  href={`/projects/${c.slug}`}
                  className="case-card group relative isolate grid gap-6 overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.035] p-6 outline-none transition-[transform,border-color,background-color,box-shadow] duration-500 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-1 hover:border-peach/40 hover:bg-white/[0.06] hover:shadow-[0_30px_80px_-40px_rgba(255,143,126,.55)] focus-visible:border-peach md:grid-cols-[1fr_auto] md:items-center md:gap-10 md:p-8 lg:grid-cols-[1fr_300px_auto]"
                  onPointerMove={(e) => {
                    // the light that follows the cursor (CSS reads these)
                    const r = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty(
                      "--mx",
                      `${e.clientX - r.left}px`,
                    );
                    e.currentTarget.style.setProperty(
                      "--my",
                      `${e.clientY - r.top}px`,
                    );
                  }}
                >
                  <span aria-hidden className="case-light" />

                  {/* what it is */}
                  <span className="min-w-0">
                    <span className="eyebrow flex items-center gap-3 tabular-nums text-peach">
                      {c.index}
                      <span className="h-px w-8 bg-peach/40" />
                      <span className="text-sand/55">
                        {c.outcome.value} · {c.outcome.label}
                      </span>
                    </span>
                    {/* hover: the title rolls up letter by letter into a sunset */}
                    <span className="mt-4 block font-condensed text-[clamp(1.9rem,4.2vw,3.8rem)] font-bold uppercase leading-[0.95]">
                      <RollText
                        text={c.title}
                        step={22}
                        duration={700}
                        palette={SUNSET}
                      />
                    </span>
                    <span className="mt-3 block max-w-2xl text-base text-sand/65">
                      {c.tagline}
                    </span>
                  </span>

                  {/* its chart, always there (large screens) */}
                  <span
                    aria-hidden
                    className="pointer-events-none hidden rounded-2xl border border-white/10 bg-[#0b0f24]/50 p-3 transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-rotate-1 group-hover:scale-[1.03] lg:block"
                  >
                    <CaseChart kind={c.chart} compact />
                  </span>

                  {/* the button: a sunset circle with an arrow; on hover it slides open to say what it does */}
                  <span className="flex items-center justify-between gap-4 md:justify-end">
                    <span className="eyebrow text-sand/70 md:hidden">
                      Read the case
                    </span>
                    <span className="relative flex h-14 items-center justify-end overflow-hidden rounded-full bg-gradient-to-r from-[#ffe0d6] via-[#ffb7a6] to-[#ff8f7e] text-[#1a0a10] shadow-[0_14px_40px_-14px_rgba(255,143,126,.9)] transition-[width] duration-500 ease-[cubic-bezier(.16,1,.3,1)] w-14 md:group-hover:w-[12.5rem] md:group-focus-visible:w-[12.5rem]">
                      <span className="eyebrow absolute left-5 whitespace-nowrap text-[#1a0a10] opacity-0 transition-opacity duration-300 md:group-hover:opacity-100 md:group-hover:delay-150 md:group-focus-visible:opacity-100">
                        Read the case
                      </span>
                      <span className="grid size-14 shrink-0 place-items-center">
                        <Arrow className="case-arrow transition-transform duration-500 group-hover:translate-x-0.5" />
                      </span>
                    </span>
                  </span>
                </Link>
              </motion.li>
            ))}
          </ol>
        </Skew>
      </div>
    </section>
  );
}
