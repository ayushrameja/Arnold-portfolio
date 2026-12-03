"use client";

import { Fragment, useEffect, useRef, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useScrollVelocity } from "./SmoothScroll";

const OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Tide text: each letter rises out of a waterline when it scrolls into view, then floats on the scroll.
 * Scroll hard and the letters bob like a swell passing under them; stop and the water goes flat.
 *
 * Performance: the scroll speed goes into ONE CSS variable (--tide) on the heading, and only while the
 * heading is on screen. Each letter's bob is a CSS calc() of that variable, so a fast scroll costs one
 * style write per visible heading per frame instead of two motion values per letter on the page.
 */
export function TideText({
  text,
  className,
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const reduce = useReducedMotion();
  const v = useScrollVelocity();
  const onScreen = useInView(ref);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    if (!onScreen) {
      el.style.setProperty("--tide", "0");
      return;
    }
    const write = (x: number) => el.style.setProperty("--tide", x.toFixed(2));
    write(v.get());
    return v.on("change", write);
  }, [onScreen, reduce, v]);
  const words = text.split(" ");
  let n = 0; // running letter index, so the swell flows across word gaps

  return (
    <span ref={ref} className={className} aria-label={text} role="text">
      {words.map((word, w) => (
        <Fragment key={w}>
          <span aria-hidden className="inline-block whitespace-nowrap">
            {Array.from(word).map((c) => {
              const i = n++;
              return (
                <span
                  key={i}
                  className="inline-block overflow-hidden pb-[0.08em] align-bottom"
                >
                  <motion.span
                    className="inline-block"
                    initial={reduce ? false : { y: "110%" }}
                    animate={inView || reduce ? { y: "0%" } : undefined}
                    transition={{
                      duration: 1.1,
                      ease: OUT,
                      delay: delay + i * 0.035,
                    }}
                  >
                    <span className="inline-block" style={bob(i)}>
                      {c}
                    </span>
                  </motion.span>
                </span>
              );
            })}
          </span>
          {w < words.length - 1 && " "}
        </Fragment>
      ))}
    </span>
  );
}

/** A letter's bob as a function of --tide (the scroll speed), each letter a little out of phase. */
function bob(i: number) {
  const ky = (Math.sin(i * 0.9) * 0.45).toFixed(3);
  const kr = (Math.cos(i * 0.9) * 0.12).toFixed(3);
  return {
    transform: `translateY(clamp(-14px, calc(var(--tide, 0) * ${ky}px), 14px)) rotate(clamp(-5deg, calc(var(--tide, 0) * ${kr}deg), 5deg))`,
  };
}

/** Fade up once when scrolled into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "p" | "li";
}) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, ease: OUT, delay }}
    >
      {children}
    </M>
  );
}

/** "Chapter 02 · Work": the small mono label above each section. */
export function Chapter({ n, children }: { n: string; children: ReactNode }) {
  return (
    <p className="eyebrow flex items-center gap-3 text-peach">
      <span className="tabular-nums">{n}</span>
      <span aria-hidden className="h-px w-10 bg-peach/50" />
      <span className="text-sand/70">{children}</span>
    </p>
  );
}
