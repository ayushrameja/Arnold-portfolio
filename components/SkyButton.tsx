"use client";

import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import type {
  MouseEventHandler,
  PointerEvent as ReactPointerEvent,
} from "react";

/**
 * The site's button: no arrows. Three small ideas from the evening sky instead:
 *
 * - Day turns to night: on hover a disc rises from the bottom edge like the sky changing, and the
 *   label rolls over, letter by letter, to a copy in the new colours.
 *   - "sun"  (primary): a sunset gradient that goes dark, and a few stars come out.
 *   - "moon" (secondary): a glass pill that the sunrise fills.
 * - Magnetic: on a mouse, the button leans toward the cursor, and its label leans a bit further.
 * - Touch, keyboard and reduced motion get the same colours without the movement.
 */
type Variant = "sun" | "moon";
type Size = "md" | "lg";

type Props = {
  children: string;
  variant?: Variant;
  size?: Size;
  className?: string;
} & (
  | {
      href: string;
      external?: boolean;
      onClick?: never;
      type?: never;
      disabled?: never;
    }
  | {
      href?: never;
      external?: never;
      onClick?: MouseEventHandler<HTMLButtonElement>;
      type?: "button" | "submit";
      disabled?: boolean;
    }
);

const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#ffb7a6]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070f]";

const LOOK: Record<Variant, { base: string; fill: string; after: string }> = {
  sun: {
    base: "bg-gradient-to-r from-[#ffe0d6] via-[#ffb7a6] to-[#ff8f7e] text-[#1a0a10] font-medium shadow-[0_12px_34px_-10px_rgba(255,140,130,.8)]",
    fill: "bg-[radial-gradient(circle_at_50%_30%,#1c2150,#0a0f24_70%)]",
    after: "text-[#ffe0d6]",
  },
  moon: {
    base: "border border-white/25 bg-white/[0.06] text-white/90 backdrop-blur",
    fill: "bg-gradient-to-t from-[#ff8f7e] via-[#ffb7a6] to-[#ffe0d6]",
    after: "text-[#1a0a10]",
  },
};

const SIZE: Record<Size, string> = {
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-4 text-base",
};

/** Label that rolls up letter by letter to a second copy (hidden from screen readers; the button has the label). */
function Roll({ text, after }: { text: string; after: string }) {
  const letters = Array.from(text);
  const ROLL =
    "inline-block whitespace-pre transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none";
  return (
    <span aria-hidden className="relative block overflow-hidden leading-[1.25]">
      <span className="flex">
        {letters.map((c, i) => (
          <span
            key={i}
            className={`${ROLL} group-hover:-translate-y-full group-focus-visible:-translate-y-full`}
            style={{ transitionDelay: `${i * 16}ms` }}
          >
            {c}
          </span>
        ))}
      </span>
      <span className={`absolute inset-0 flex ${after}`}>
        {letters.map((c, i) => (
          <span
            key={i}
            className={`${ROLL} translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0`}
            style={{ transitionDelay: `${i * 16}ms` }}
          >
            {c}
          </span>
        ))}
      </span>
    </span>
  );
}

export default function SkyButton(props: Props) {
  const { children, variant = "sun", size = "md", className = "" } = props;
  const reduce = useReducedMotion();
  const look = LOOK[variant];

  // Magnetic lean, mouse only
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 220, damping: 18, mass: 0.5 });
  const y = useSpring(my, { stiffness: 220, damping: 18, mass: 0.5 });
  const lx = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  const ly = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  const move = (e: ReactPointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    mx.set(dx * 0.22);
    my.set(dy * 0.32);
    lx.set(dx * 0.1);
    ly.set(dy * 0.14);
  };
  const leave = () => {
    mx.set(0);
    my.set(0);
    lx.set(0);
    ly.set(0);
  };

  const cls = `group relative isolate inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full transition-shadow duration-500 disabled:cursor-default disabled:opacity-60 ${look.base} ${SIZE[size]} ${FOCUS}`;
  const inner = (
    <>
      {/* the sky changing: a disc rising from below the bottom edge */}
      <span
        aria-hidden
        className={`absolute left-1/2 top-full -z-10 aspect-square w-[165%] -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-100 group-focus-visible:scale-100 motion-reduce:transition-none ${look.fill}`}
      />
      {variant === "sun" &&
        [
          ["14%", "28%", "0ms"],
          ["78%", "22%", "120ms"],
          ["88%", "66%", "220ms"],
          ["30%", "70%", "300ms"],
        ].map(([l, t, d]) => (
          <span
            key={l}
            aria-hidden
            className="absolute -z-10 size-[2px] rounded-full bg-white opacity-0 shadow-[0_0_6px_1px_rgba(255,255,255,.8)] transition-opacity duration-500 group-hover:opacity-90 group-focus-visible:opacity-90"
            style={{ left: l, top: t, transitionDelay: d }}
          />
        ))}
      <motion.span className="relative" style={{ x: lx, y: ly }}>
        <Roll text={children} after={look.after} />
      </motion.span>
    </>
  );

  return (
    <motion.span
      className={`inline-block ${className}`}
      style={{ x, y }}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      {"href" in props && props.href !== undefined ? (
        props.external ? (
          <a
            href={props.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={children}
            className={cls}
          >
            {inner}
          </a>
        ) : props.href.startsWith("#") ? (
          <a href={props.href} aria-label={children} className={cls}>
            {inner}
          </a>
        ) : (
          <Link href={props.href} aria-label={children} className={cls}>
            {inner}
          </Link>
        )
      ) : (
        <button
          type={props.type ?? "button"}
          onClick={props.onClick}
          disabled={props.disabled}
          aria-label={children}
          className={cls}
        >
          {inner}
        </button>
      )}
    </motion.span>
  );
}
