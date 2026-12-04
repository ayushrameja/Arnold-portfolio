"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Ink trail: moving the mouse writes a line, like a pen, and the line dries up behind you.
 * Same technique as the trail on shutabug.com/info:
 *
 * - One full-screen 2D canvas over the page, `pointer-events: none`, `mix-blend-mode: difference`
 *   (a white stroke reads on dark and light areas alike). The system cursor stays as it is.
 * - Every mouse move adds a point {x, y, time, width}. Points live for LIFE_MS, then drop off.
 * - Pen pressure is faked from speed: slow strokes are thick, fast ones thin, and the width eases
 *   toward its target so the line never jitters.
 * - Each frame redraws the whole trail as quadratic curves through the MIDPOINTS between points
 *   (smooth, no corners). Older parts fade (alpha = 1 - age²) and thin out as they dry.
 * - The animation loop only runs while there is ink on screen.
 *
 * Over anything clickable the pen lifts (no ink), and small links and buttons lean toward the cursor
 * instead (a magnet), snapping back with a little overshoot when you leave. Elements that do their
 * own magnet (SkyButton) are marked `data-magnet="own"` and skipped.
 *
 * Mouse only; touch, pen and reduced motion get nothing.
 */
const CLICKABLE =
  'a, button, [role="button"], summary, label, input, textarea, select';
const MAGNET_MAX = { w: 420, h: 140 }; // bigger than this (e.g. whole Work rows) doesn't move
const PULL = 0.28; // share of the cursor's offset from centre
const REACH = 10; // px, furthest it leans
const HOLD = "transform 260ms cubic-bezier(.16,1,.3,1)";
const SNAP = "transform 600ms cubic-bezier(.34,1.56,.64,1)";
const LIFE_MS = 900;
const MAX_W = 3.2; // px, a slow stroke
const MIN_W = 0.9; // px, a fast flick
const FAST = 2.4; // px per ms that counts as "fast"
const EASE = 0.35; // how quickly the width follows the speed
const MIN_STEP = 2; // ignore sub-2px jitter

/** `s`: stroke number; the pen lifting over a button starts a new stroke */
type Point = { x: number; y: number; t: number; w: number; s: number };

export default function Cursor() {
  const [on, setOn] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setOn(fine.matches && !calm.matches);
    sync();
    fine.addEventListener("change", sync);
    calm.addEventListener("change", sync);
    return () => {
      fine.removeEventListener("change", sync);
      calm.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!on || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let points: Point[] = [];
    let raf = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const draw = () => {
      const now = performance.now();
      points = points.filter((p) => now - p.t < LIFE_MS);
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#ffffff";
      for (let i = 1; i < points.length - 1; i++) {
        const prev = points[i - 1];
        const cur = points[i];
        const next = points[i + 1];
        if (prev.s !== cur.s || cur.s !== next.s) continue;
        const age = (now - cur.t) / LIFE_MS;
        const alpha = 1 - age * age;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.lineWidth = cur.w * (0.55 + 0.45 * alpha);
        ctx.beginPath();
        ctx.moveTo((prev.x + cur.x) / 2, (prev.y + cur.y) / 2);
        ctx.quadraticCurveTo(
          cur.x,
          cur.y,
          (cur.x + next.x) / 2,
          (cur.y + next.y) / 2,
        );
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      raf = points.length ? requestAnimationFrame(draw) : 0;
      // Idle: take the canvas out of compositing, so its blend mode costs nothing while you scroll
      if (!raf) canvas.style.visibility = "hidden";
    };

    let stroke = 0;
    let lifted = false;
    let magnet: HTMLElement | null = null;
    const release = () => {
      const el = magnet;
      if (!el) return;
      magnet = null;
      el.style.transition = SNAP;
      el.style.transform = "";
      window.setTimeout(() => {
        if (magnet !== el) el.style.transition = "";
      }, 650);
    };
    const pull = (el: HTMLElement, e: PointerEvent) => {
      if (el.closest('[data-magnet="own"]')) return release();
      const r = el.getBoundingClientRect();
      if (r.width > MAGNET_MAX.w || r.height > MAGNET_MAX.h) return release();
      if (el !== magnet) {
        release();
        // leave alone anything already transformed by its own styles
        if (getComputedStyle(el).transform !== "none") return;
        magnet = el;
        el.style.transition = HOLD;
      }
      const clamp = (v: number) => Math.max(-REACH, Math.min(REACH, v));
      const dx = clamp((e.clientX - (r.left + r.width / 2)) * PULL);
      const dy = clamp((e.clientY - (r.top + r.height / 2)) * PULL * 1.2);
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const over = (e.target as Element | null)?.closest?.(CLICKABLE);
      if (over instanceof HTMLElement) {
        lifted = true; // pen up: no ink over buttons
        pull(over, e);
        return;
      }
      release();
      if (lifted) {
        lifted = false;
        stroke++;
      }
      const now = performance.now();
      const last = points[points.length - 1];
      if (!last || last.s !== stroke) {
        points.push({
          x: e.clientX,
          y: e.clientY,
          t: now,
          w: MAX_W,
          s: stroke,
        });
      } else {
        const dist = Math.hypot(e.clientX - last.x, e.clientY - last.y);
        if (dist < MIN_STEP) return;
        const speed = dist / Math.max(1, now - last.t);
        const target = MAX_W - (MAX_W - MIN_W) * Math.min(1, speed / FAST);
        points.push({
          x: e.clientX,
          y: e.clientY,
          t: now,
          w: last.w + (target - last.w) * EASE,
          s: stroke,
        });
      }
      if (!raf) {
        canvas.style.visibility = "visible";
        raf = requestAnimationFrame(draw);
      }
    };
    const clear = () => {
      points = [];
      release();
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", clear);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      release();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", clear);
      window.removeEventListener("resize", resize);
    };
  }, [on]);

  if (!on) return null;
  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden
      tabIndex={-1}
      className="pointer-events-none invisible fixed inset-0 z-40 h-screen w-screen mix-blend-difference"
    />,
    document.body,
  );
}
