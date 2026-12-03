"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { LINKS } from "@/constants/links";

const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-peach/80 focus-visible:ring-offset-2 focus-visible:ring-offset-night";
const LINK = `w-fit text-sand/70 transition-colors hover:text-glow ${FOCUS}`;

const CHAPTERS = [
  { href: "/#story", label: "Story" },
  { href: "/#work", label: "Work" },
  { href: "/#career", label: "Career" },
  { href: "/#contact", label: "Contact" },
];

const WORD = "ARNOLD";

/** Live Vancouver time. Empty until mounted so the server and client markup match. */
function useVancouverTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Vancouver",
      hour: "numeric",
      minute: "2-digit",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 20_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

/**
 * The end of the evening. A bookend to the hero: there, his name kicks up behind him at sunset;
 * here, it rises out of the horizon with the first glow of the next morning under it.
 */
export default function Footer() {
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const time = useVancouverTime();

  const toTop = () =>
    lenis
      ? lenis.scrollTo(0, { duration: 2.2 })
      : window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });

  return (
    <footer className="relative overflow-hidden border-t border-line text-sm">
      {/* a thin line of light along the top edge */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-peach/60 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-[var(--pad)] pt-[12vh]">
        {/* Sign-off */}
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow flex items-center gap-3 text-peach">
              <span aria-hidden className="h-px w-8 bg-peach/50" />
              Fig. 06 · Last light
            </p>
            <p className="mt-6 font-serif text-[clamp(2.2rem,5vw,4.2rem)] italic leading-[1.02] text-sand">
              That&rsquo;s the whole evening.
              <span className="block text-sand/45">
                Thanks for staying till the stars came out.
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={toTop}
            className={`group relative flex size-28 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-full border border-white/15 text-sand/80 transition-colors hover:border-peach/60 hover:text-glow ${FOCUS}`}
          >
            {/* a small sun that climbs back up on hover */}
            <span
              aria-hidden
              className="size-3 rounded-full bg-gradient-to-b from-glow to-ember shadow-[0_0_24px_6px_rgba(255,143,126,.45)] transition-transform duration-500 group-hover:-translate-y-1.5"
            />
            <span className="eyebrow leading-tight">
              Back to
              <br />
              sunset
            </span>
          </button>
        </div>

        {/* Index */}
        <div className="mt-[9vh] grid grid-cols-2 gap-x-8 gap-y-10 border-t border-line pt-10 md:grid-cols-4">
          <nav aria-label="Footer" className="flex flex-col gap-2.5">
            <p className="eyebrow mb-2 text-sand/40">Chapters</p>
            {CHAPTERS.map((c, i) => (
              <Link key={c.href} href={c.href} className={LINK}>
                <span className="mr-2 font-mono text-[11px] text-sand/30">
                  0{i + 2}
                </span>
                {c.label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col gap-2.5">
            <p className="eyebrow mb-2 text-sand/40">Elsewhere</p>
            <a href={`mailto:${LINKS.email}`} className={LINK}>
              Email
            </a>
            <a
              href={LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              LinkedIn ↗
            </a>
            <Link href="/resume" className={`${LINK} text-peach`}>
              Resume
            </Link>
          </div>
          <div className="flex flex-col gap-2.5">
            <p className="eyebrow mb-2 text-sand/40">Local time</p>
            <p className="font-condensed text-4xl font-black uppercase leading-none text-sand tabular-nums">
              {time || " "}
            </p>
            <p className="text-sand/50">Vancouver, BC</p>
            <p className="font-mono text-[11px] text-sand/30">
              49.28° N · 123.12° W
            </p>
          </div>
          <div className="flex flex-col gap-2.5 text-sand/45">
            <p className="eyebrow mb-2 text-sand/40">Colophon</p>
            <p>
              Hero scenes made with AI (MiniMax) from real photos of Arnold.
            </p>
            <p>
              Charts recreated with sample data; no company figures appear here.
            </p>
            <p>
              Music: &ldquo;Close To Me&rdquo; by{" "}
              <a
                href="https://pixabay.com/users/echobeats-46958130/"
                target="_blank"
                rel="noopener noreferrer"
                className={`underline decoration-sand/30 underline-offset-2 hover:text-sand ${FOCUS}`}
              >
                ECHOBEATS
              </a>{" "}
              (Pixabay).
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-sand/35">
          <span>© {new Date().getFullYear()} Arnold Kevin Desouza</span>
          <span>Data Engineer + Analyst</span>
        </div>
      </div>

      {/* Horizon: the name rises out of it, with the next morning glowing underneath */}
      <div
        aria-hidden
        className="relative mt-6 h-[clamp(9rem,21vw,20rem)] overflow-hidden"
      >
        <div className="absolute inset-x-[10%] -bottom-[70%] h-full rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,143,126,.38),rgba(255,183,166,.12)_55%,transparent)] blur-2xl" />
        <motion.div
          className="absolute inset-x-0 top-0 flex justify-center font-condensed font-black uppercase leading-[0.8] tracking-[-0.01em]"
          style={{ fontSize: "clamp(10rem,27vw,26rem)" }}
          initial="down"
          whileInView="up"
          viewport={{ once: true, amount: 0.4 }}
        >
          {WORD.split("").map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block bg-gradient-to-b from-sand via-glow/80 to-ember/10 bg-clip-text text-transparent"
              variants={{
                down: { y: reduce ? "0%" : "75%" },
                up: {
                  y: "0%",
                  transition: {
                    type: "spring",
                    stiffness: 170,
                    damping: 18,
                    delay: reduce ? 0 : 0.06 * i,
                  },
                },
              }}
              whileHover={reduce ? undefined : { y: "-6%" }}
            >
              {ch}
            </motion.span>
          ))}
        </motion.div>
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night to-transparent" />
      </div>
    </footer>
  );
}
