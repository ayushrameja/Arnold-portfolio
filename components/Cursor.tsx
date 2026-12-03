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
 * Mouse only; touch, pen and reduced motion get nothing.
 */
const LIFE_MS = 900;
const MAX_W = 3.2; // px, a slow stroke
const MIN_W = 0.9; // px, a fast flick
const FAST = 2.4; // px per ms that counts as "fast"
const EASE = 0.35; // how quickly the width follows the speed
const MIN_STEP = 2; // ignore sub-2px jitter

type Point = { x: number; y: number; t: number; w: number };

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

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      const last = points[points.length - 1];
      if (!last) {
        points.push({ x: e.clientX, y: e.clientY, t: now, w: MAX_W });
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
        });
      }
      if (!raf) {
        canvas.style.visibility = "visible";
        raf = requestAnimationFrame(draw);
      }
    };
    const clear = () => {
      points = [];
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", clear);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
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
