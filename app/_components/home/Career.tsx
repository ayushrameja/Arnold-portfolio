"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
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
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const draw = useTransform(p, [0.05, 0.9], [0, 1]);
  const [active, setActive] = useState(0);
  useMotionValueEvent(p, "change", (v) => setActive(Math.min(ROLES.length - 1, Math.max(0, Math.floor(((v - 0.05) / 0.85) * ROLES.length)))));
  const role = ROLES[active];

  return (
    <section id="career" data-sky="blue" aria-labelledby="career-title" className="relative">
      <div className="px-[var(--pad)] pt-[16vh]">
        <div className="mx-auto max-w-7xl">
          <Chapter n="03">Career</Chapter>
          <h2 id="career-title" className="mt-6 font-condensed text-[clamp(3.5rem,10vw,9rem)] font-black uppercase leading-[0.85]">
            <TideText text="Five stops," />
            <br />
            <TideText text="one line" className="text-peach" delay={0.2} />
          </h2>
        </div>
      </div>

      {/* Desktop: pinned constellation */}
      <div ref={ref} className="relative hidden md:block" style={{ height: `${ROLES.length * 75 + 40}vh` }}>
        <div className="sticky top-0 flex h-dvh items-center px-[var(--pad)]">
          <div className="mx-auto grid w-full max-w-7xl grid-cols-[1.25fr_1fr] items-center gap-12">
            <svg viewBox="0 0 1000 600" className="w-full overflow-visible" aria-hidden>
              <path d={PATH} fill="none" stroke="rgba(244,237,231,.12)" strokeWidth={1.5} strokeDasharray="3 6" />
              <motion.path d={PATH} fill="none" stroke="url(#career-line)" strokeWidth={2} strokeLinecap="round" style={{ pathLength: reduce ? 1 : draw }} />
              <defs>
                <linearGradient id="career-line" x1="0" x2="1">
                  <stop offset="0" stopColor="#c3cdff" />
                  <stop offset="1" stopColor="#ffb7a6" />
                </linearGradient>
              </defs>
              {STARS.map(([x, y], i) => {
                const lit = i <= active;
                return (
                  <g key={i}>
                    <motion.circle cx={x} cy={y} r={28} fill="#ffb7a6" initial={false} animate={{ opacity: i === active ? 0.18 : 0, scale: i === active ? 1 : 0.4 }} style={{ transformOrigin: `${x}px ${y}px` }} />
                    <motion.circle cx={x} cy={y} r={4} initial={false} animate={{ r: i === active ? 9 : lit ? 6 : 4, fill: lit ? "#ffe0d6" : "#3a4166" }} transition={{ type: "spring", stiffness: 300, damping: 20 }} />
                    <text x={x} y={y + 44} textAnchor="middle" fontSize={15} letterSpacing="2" fill={lit ? "rgba(244,237,231,.85)" : "rgba(244,237,231,.3)"} className="font-mono uppercase">
                      {ROLES[i].start.slice(-4)}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="relative min-h-[26rem]" aria-live="polite">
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
        </div>
      </div>

      {/* Phones: a list of stars */}
      <ol className="relative mx-[var(--pad)] mt-14 space-y-12 border-l border-line pb-[10vh] pl-7 md:hidden">
        {[...ROLES].reverse().map((r) => (
          <Reveal as="li" key={r.org} className="relative">
            <span aria-hidden className="absolute -left-[33px] top-1.5 h-2.5 w-2.5 rounded-full bg-glow shadow-[0_0_14px_#ffb7a6]" />
            <RoleCard role={r} />
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

function RoleCard({ role }: { role: (typeof ROLES)[number] }) {
  return (
    <>
      <p className="eyebrow text-peach">
        {role.start} – {role.end} · {role.location}
      </p>
      <h3 className="mt-3 font-condensed text-[clamp(2.2rem,4vw,3.6rem)] font-bold uppercase leading-[0.95]">{role.org}</h3>
      <p className="mt-1 font-serif text-xl italic text-sand/75">{role.title}</p>
      {role.stat && <p className="mt-5 font-condensed text-4xl font-bold text-glow">{role.stat}</p>}
      <p className="mt-4 max-w-md text-sand/70">{role.summary}</p>
      <ul className="mt-5 max-w-md space-y-2 text-sm text-sand/60">
        {role.highlights.slice(0, 3).map((h) => (
          <li key={h} className="flex gap-3">
            <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-peach" />
            {h}
          </li>
        ))}
      </ul>
    </>
  );
}
