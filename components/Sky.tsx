"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * The sky behind the whole site. Each section says what time of evening it is with data-sky; when a
 * section crosses the middle of the screen the sky eases to its colours (registered @property vars).
 * Scrolling down is literally the sun going down.
 */
export const SKY = {
  dusk: {
    top: "#16183a",
    bottom: "#4a2a4c",
    glow: "rgba(255,143,126,0.30)",
    stars: 0.15,
  },
  twilight: {
    top: "#0f1433",
    bottom: "#2c1f45",
    glow: "rgba(255,160,140,0.16)",
    stars: 0.35,
  },
  blue: {
    top: "#08102a",
    bottom: "#132044",
    glow: "rgba(195,205,255,0.10)",
    stars: 0.6,
  },
  night: {
    top: "#04060e",
    bottom: "#0b1126",
    glow: "rgba(195,205,255,0.06)",
    stars: 1,
  },
  city: {
    top: "#070914",
    bottom: "#2a1424",
    glow: "rgba(255,143,126,0.26)",
    stars: 0.7,
  },
} as const;
export type SkyName = keyof typeof SKY;

function apply(el: HTMLElement | null, name: string | undefined) {
  if (!el) return;
  const s = SKY[(name as SkyName) ?? "night"] ?? SKY.night;
  // Set on the sky layer itself, not on :root. Animating an inherited custom property on :root
  // restyles every element on the page for every frame of the 1.6 s fade, which stutters a fast scroll.
  const root = el.style;
  root.setProperty("--sky-top", s.top);
  root.setProperty("--sky-bottom", s.bottom);
  root.setProperty("--sky-glow", s.glow);
  root.setProperty("--sky-stars", String(s.stars));
}

export default function Sky() {
  const pathname = usePathname();
  const skyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let io: IntersectionObserver | undefined;
    const t = window.setTimeout(() => {
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>("[data-sky]"),
      );
      if (!sections.length) return apply(skyRef.current, "night");
      apply(skyRef.current, sections[0].dataset.sky);
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries)
            if (e.isIntersecting)
              apply(skyRef.current, (e.target as HTMLElement).dataset.sky);
        },
        { rootMargin: "-50% 0px -50% 0px" },
      );
      sections.forEach((s) => io!.observe(s));
    }, 50);
    return () => {
      window.clearTimeout(t);
      io?.disconnect();
    };
  }, [pathname]);

  return (
    <div
      ref={skyRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10"
      style={{
        transition:
          "--sky-top 1.6s ease, --sky-bottom 1.6s ease, --sky-glow 1.6s ease, --sky-stars 1.6s ease",
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, var(--sky-top), var(--sky-bottom))",
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[70vh]"
        style={{
          background:
            "radial-gradient(70% 90% at 50% 100%, var(--sky-glow), transparent 70%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          opacity: "var(--sky-stars)",
          backgroundImage: [
            "radial-gradient(1px 1px at 12% 18%, #fff 50%, transparent 51%)",
            "radial-gradient(1px 1px at 33% 42%, #fff 50%, transparent 51%)",
            "radial-gradient(1.5px 1.5px at 71% 12%, #ffe0d6 50%, transparent 51%)",
            "radial-gradient(1px 1px at 86% 36%, #fff 50%, transparent 51%)",
            "radial-gradient(1px 1px at 52% 22%, #c3cdff 50%, transparent 51%)",
            "radial-gradient(1px 1px at 22% 64%, #fff 50%, transparent 51%)",
            "radial-gradient(1.5px 1.5px at 64% 58%, #fff 50%, transparent 51%)",
            "radial-gradient(1px 1px at 92% 72%, #c3cdff 50%, transparent 51%)",
            "radial-gradient(1px 1px at 6% 86%, #fff 50%, transparent 51%)",
            "radial-gradient(1px 1px at 44% 80%, #ffe0d6 50%, transparent 51%)",
          ].join(","),
          backgroundSize: "640px 640px",
        }}
      />
      {/* film grain, same as the hero, so the page and the photo feel like one print.
          Plain alpha, no blend mode: a blended fixed layer has to be re-composited with the page on every scroll frame. */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        }}
      />
    </div>
  );
}
