"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useScrollVelocity } from "@/components/SmoothScroll";

const WORDS = [
  "Pipelines",
  "Forecasts",
  "Dashboards",
  "Reconciliations",
  "AI workflows",
  "Data marts",
];

/** A ribbon of what he builds. Drifts on its own; scroll and it races, flips direction and leans. */
export default function Marquee() {
  const v = useScrollVelocity();
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const dir = useRef(1);
  const box = useRef<HTMLDivElement>(null);
  const onScreen = useInView(box); // no work at all while it's off screen
  const skewX = useTransform(v, (s) => Math.max(-12, Math.min(12, -s * 0.5)));

  useAnimationFrame((_, delta) => {
    if (reduce || !onScreen) return;
    const s = v.get();
    if (s < -0.5) dir.current = -1;
    else if (s > 0.5) dir.current = 1;
    const move = dir.current * (2.2 + Math.abs(s) * 0.9) * (delta / 1000);
    // the content is duplicated, so wrapping at -50% is seamless
    let next = x.get() - move;
    if (next <= -50) next += 50;
    if (next > 0) next -= 50;
    x.set(next);
  });
  const tx = useTransform(x, (n) => `${n}%`);

  const row = (
    <span className="flex shrink-0 items-center">
      {WORDS.map((w) => (
        <span key={w} className="flex items-center">
          <span className="px-[0.35em]">{w}</span>
          <span aria-hidden className="text-ember">
            ✦
          </span>
        </span>
      ))}
    </span>
  );

  return (
    <div
      ref={box}
      aria-hidden
      data-sky="twilight"
      className="relative overflow-hidden border-y border-line py-6 md:py-9"
    >
      <motion.div
        className="flex w-max whitespace-nowrap font-condensed text-[clamp(3rem,9vw,8.5rem)] font-extrabold uppercase leading-none text-sand/90"
        style={{ x: tx, skewX }}
      >
        {row}
        {row}
      </motion.div>
    </div>
  );
}
