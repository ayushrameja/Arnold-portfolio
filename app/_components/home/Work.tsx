"use client";

import { useState } from "react";
import Link from "next/link";
import RollText, { HorizonCue } from "@/components/RollText";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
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
        <h2 id="work-title" className="mt-6 font-condensed text-[clamp(3.5rem,10vw,9rem)] font-black uppercase leading-[0.85]">
          <TideText text="Data, made" />
          <br />
          <TideText text="useful" className="text-peach" delay={0.2} />
        </h2>
        <Reveal as="p" className="mt-6 max-w-xl font-serif text-xl leading-snug text-sand/70">
          Five projects from the finance side of an aviation company. The charts are recreated with sample data; the
          problems are real.
        </Reveal>

        <Skew className="mt-16">
          <ol className="border-t border-line" onPointerLeave={() => setHover(null)}>
            {CASE_STUDIES.map((c, i) => (
              <li key={c.slug} className="border-b border-line">
                <Link
                  href={`/projects/${c.slug}`}
                  className="group grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2 py-8 outline-none focus-visible:bg-white/[0.04] md:grid-cols-[4rem_1fr_auto] md:py-10"
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
                  onFocus={() => setHover(null)}
                >
                  <span className="eyebrow tabular-nums text-peach">{c.index}</span>
                  <span>
                    <span className="block font-condensed text-[clamp(2rem,4.6vw,4.2rem)] font-bold uppercase leading-[0.95] transition-[color,transform] duration-500 group-hover:translate-x-3 group-hover:text-glow">
                      {c.title}
                    </span>
                    <span className="mt-2 block max-w-2xl text-base text-sand/60">{c.tagline}</span>
                  </span>
                  <span className="col-start-2 flex items-center gap-4 md:col-start-auto md:flex-col md:items-end md:gap-1">
                    <span className="font-condensed text-3xl font-bold text-sand md:text-4xl">{c.outcome.value}</span>
                    <span className="eyebrow flex items-center gap-3 text-sand/50 transition-colors group-hover:text-peach">
                      <RollText text="Read the case" after="text-glow" />
                      <HorizonCue />
                    </span>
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
              <p className="eyebrow mb-3 text-peach">{CASE_STUDIES[hover].outcome.value} · {CASE_STUDIES[hover].outcome.label}</p>
              <CaseChart key={hover} kind={CASE_STUDIES[hover].chart} compact />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
