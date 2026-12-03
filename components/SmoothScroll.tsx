"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { cancelFrame, frame, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { usePathname } from "next/navigation";

/**
 * Locomotive-style smooth scroll. Locomotive Scroll v5 is a thin wrapper around Lenis, so this uses
 * Lenis directly and drives it from framer-motion's frame loop (one rAF for both).
 *
 * The scroll velocity is shared as a spring-smoothed MotionValue, so sections can skew, stretch or
 * bob with how hard you scroll. It stays at 0 for reduced motion and on touch screens.
 */
const VelocityContext = createContext<MotionValue<number> | null>(null);

export function useScrollVelocity() {
  const v = useContext(VelocityContext);
  if (!v) throw new Error("useScrollVelocity must be used inside <SmoothScroll>");
  return v;
}

function VelocityBridge({ target, enabled }: { target: MotionValue<number>; enabled: boolean }) {
  useLenis((lenis) => {
    target.set(enabled ? Math.max(-40, Math.min(40, lenis.velocity)) : 0);
  });
  return null;
}

/** Jump to the top (or to the #hash) on every route change, instead of easing there. */
function RouteScroll() {
  const lenis = useLenis();
  const pathname = usePathname();
  useEffect(() => {
    if (!lenis) return;
    const hash = window.location.hash;
    const el = hash ? document.querySelector(hash) : null;
    if (el instanceof HTMLElement) {
      const t = window.setTimeout(() => lenis.scrollTo(el, { immediate: true, force: true }), 60);
      return () => window.clearTimeout(t);
    }
    lenis.scrollTo(0, { immediate: true, force: true });
  }, [lenis, pathname]);
  return null;
}

export default function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const reduce = useReducedMotion();
  const [fine, setFine] = useState(false);
  const raw = useMotionValue(0);
  const velocity = useSpring(raw, { stiffness: 260, damping: 40, mass: 0.6 });

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const sync = () => setFine(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const update = ({ timestamp }: { timestamp: number }) => lenisRef.current?.lenis?.raf(timestamp);
    frame.update(update, true);
    return () => cancelFrame(update);
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{ autoRaf: false, lerp: reduce ? 1 : 0.09, anchors: true, smoothWheel: !reduce }}
    >
      <VelocityBridge target={raw} enabled={!reduce && fine} />
      <RouteScroll />
      <VelocityContext.Provider value={velocity}>{children}</VelocityContext.Provider>
    </ReactLenis>
  );
}

/** Wrap content that should lean into the scroll. Keep fixed elements out of it. */
export function Skew({ children, className, strength = 0.12 }: { children: ReactNode; className?: string; strength?: number }) {
  const v = useScrollVelocity();
  const skewY = useTransform(v, (x) => Math.max(-4, Math.min(4, x * strength)));
  return (
    <motion.div className={className} style={{ skewY, transformOrigin: "50% 50%", willChange: "transform" }}>
      {children}
    </motion.div>
  );
}
