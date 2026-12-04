"use client";

import { useState } from "react";
import Link from "next/link";
import RollText from "@/components/RollText";

const SUNSET = ["#ffe0d6", "#ffb7a6", "#ff8f7e", "#c3cdff"];
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { CASE_STUDIES } from "@/content/caseStudies";
import { CaseChart } from "@/components/charts/Charts";
import { Skew } from "@/components/SmoothScroll";
import { Chapter, Reveal, TideText } from "@/components/story";

/** Chapter two. Five case studies as big rows; hovering one floats its (recreated) chart beside the cursor. */
export default function Work() {
  const [hover, setHover] = useState<number | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 220, damping: 26 });
  const y = useSpring(my, { stiffness: 220, damping: 26 });

  return (
    <section
      id="work"
      data-sky="twilight"
      aria-labelledby="work-title"
      className="relative px-[var(--pad)] py-[16vh]"
      onPointerMove={(e) => {
        mx.set(e.clientX);
        my.set(e.clientY);
      }}
    >
      <div className="mx-auto max-w-7xl">
        <Chapter n="02">Selected work</Chapter>
        <h2
          id="work-title"
          className="mt-6 font-condensed text-[clamp(3.5rem,10vw,9rem)] font-black uppercase leading-[0.85]"
        >
          <TideText text="Data, made" />
          <br />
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

        <Skew className="mt-16">
          <ol
            className="border-t border-line"
            onPointerLeave={() => setHover(null)}
          >
            {CASE_STUDIES.map((c, i) => (
              <li key={c.slug} className="border-b border-line">
                <Link
                  href={`/projects/${c.slug}`}
                  className="group relative isolate grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2 py-8 outline-none md:grid-cols-[4rem_1fr_auto] md:py-10"
                  onPointerEnter={(e) =>
                    e.pointerType === "mouse" && setHover(i)
                  }
                  onFocus={() => setHover(null)}
                >
                  {/* hover/focus: the row lights up like a card, with a line of sunset along its left edge */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -inset-x-3 inset-y-2 -z-10 rounded-2xl bg-white/[0.045] opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 md:-inset-x-6"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -left-3 top-1/2 h-0 w-[2px] -translate-y-1/2 rounded-full bg-gradient-to-b from-glow via-peach to-ember transition-[height] duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:h-[60%] group-focus-visible:h-[60%] md:-left-6"
                  />
                  <span className="eyebrow tabular-nums text-peach">
                    {c.index}
                  </span>
                  <span>
                    {/* hover: the title rolls up letter by letter into a sunset (glow → peach → ember → periwinkle) */}
                    <span className="block font-condensed text-[clamp(2rem,4.6vw,4.2rem)] font-bold uppercase leading-[0.95]">
                      <RollText
                        text={c.title}
                        step={22}
                        duration={700}
                        palette={SUNSET}
                      />
                    </span>
                    <span className="mt-2 block max-w-2xl text-base text-sand/60">
                      {c.tagline}
                    </span>
                  </span>
                  {/* phones: the outcome, then a full-width "Read the case" pill, the same on every row */}
                  <span className="col-start-2 mt-2 flex min-w-0 flex-col items-stretch gap-3 md:col-start-auto md:mt-0 md:flex-col md:items-end md:justify-start md:gap-1">
                    <span className="whitespace-nowrap font-condensed text-3xl font-bold text-sand md:text-4xl">
                      {c.outcome.value}
                    </span>
                    {/* a real button on every row: a quick glow when the list comes into view says
                        "these open", and on hover it fills with sunset */}
                    <motion.span
                      className="eyebrow relative isolate flex shrink-0 items-center justify-between gap-3 overflow-hidden whitespace-nowrap rounded-full border border-white/20 bg-white/[0.05] py-2.5 pl-4 pr-3.5 text-sand/85 transition-[color,border-color] duration-500 group-hover:border-transparent group-hover:text-[#1a0a10] group-focus-visible:border-transparent group-focus-visible:text-[#1a0a10] md:mt-3 md:justify-start"
                      initial={false}
                      whileInView={{
                        boxShadow: [
                          "0 0 0 0 rgba(255,143,126,0)",
                          "0 0 26px 2px rgba(255,143,126,.55)",
                          "0 0 0 0 rgba(255,143,126,0)",
                        ],
                      }}
                      viewport={{ once: true, amount: 1 }}
                      transition={{ duration: 1.6, delay: 0.3 + i * 0.12 }}
                    >
                      <span
                        aria-hidden
                        className="absolute inset-0 -z-10 bg-gradient-to-r from-[#ffe0d6] via-[#ffb7a6] to-[#ff8f7e] opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
                      />
                      <RollText text="Read the case" />
                      {/* a small sun that rises on hover */}
                      <span
                        aria-hidden
                        className="size-1.5 rounded-full bg-peach shadow-[0_0_10px_2px_rgba(255,143,126,.7)] transition-[transform,background-color] duration-500 group-hover:-translate-y-0.5 group-hover:bg-[#1a0a10] group-hover:shadow-none"
                      />
                    </motion.span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Skew>
      </div>

      {/* floating preview (mouse only) */}
      <AnimatePresence>
        {hover !== null && (
          <motion.div
            key="preview"
            aria-hidden
            className="pointer-events-none fixed left-0 top-0 z-40 hidden w-[340px] md:block"
            style={{ x, y, translateX: "24px", translateY: "-50%" }}
            initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.3 }}
          >
            <div className="glass rounded-2xl p-4 shadow-2xl">
              <p className="eyebrow mb-3 text-peach">
                {CASE_STUDIES[hover].outcome.value} ·{" "}
                {CASE_STUDIES[hover].outcome.label}
              </p>
              <CaseChart key={hover} kind={CASE_STUDIES[hover].chart} compact />
              <p className="eyebrow mt-3 flex items-center gap-2 border-t border-white/10 pt-3 text-sand/70">
                <span
                  aria-hidden
                  className="size-1.5 rounded-full bg-peach shadow-[0_0_8px_2px_rgba(255,143,126,.6)]"
                />
                Click to read the case
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
