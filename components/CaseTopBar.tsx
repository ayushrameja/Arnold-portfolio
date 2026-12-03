"use client";

import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";

const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-peach/80 focus-visible:ring-offset-2 focus-visible:ring-offset-night";

/**
 * Top of a case study: the AKD mark, where you are (Work / Case 02 of 05), and a thin line of light
 * along the top edge that fills as you read.
 */
export default function CaseTopBar({
  index,
  total,
}: {
  index: string;
  total: number;
}) {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    mass: 0.4,
  });

  return (
    <>
      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-glow via-peach to-ember"
        style={{ scaleX: progress }}
      />
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-[var(--pad)] pt-[clamp(16px,2.6vw,34px)]">
        <Link
          href="/"
          aria-label="AKD, home"
          className={`font-logo text-[clamp(1.9rem,3vw,2.6rem)] leading-none tracking-[0.04em] text-sand transition-colors hover:text-peach ${FOCUS}`}
        >
          AKD
        </Link>
        <nav
          aria-label="Breadcrumb"
          className="eyebrow flex items-center gap-2 text-sand/60"
        >
          <Link
            href="/#work"
            className={`transition-colors hover:text-peach ${FOCUS}`}
          >
            Work
          </Link>
          <span aria-hidden className="text-sand/30">
            /
          </span>
          <span aria-current="page" className="text-sand/85">
            Case {index}
            <span className="text-sand/40">
              {" "}
              of {String(total).padStart(2, "0")}
            </span>
          </span>
        </nav>
      </div>
    </>
  );
}
