"use client";

/**
 * Recreations of Arnold's dashboards with SEEDED SAMPLE DATA. Nothing here is real company data:
 * the shapes tell the story of each project, the numbers are generated.
 *
 * Palette (validated with the dataviz validator on #0c1020, dark): ember #e8705f, periwinkle #7f93f0.
 * Totals and context marks are neutral. Text always uses text inks, never the series colours.
 *
 * Phones: every chart has a narrow layout (picked from the container's width, not the screen), so
 * nothing scrolls sideways and the text stays readable instead of shrinking with the viewBox.
 */
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import type { ChartKind } from "@/content/caseStudies";

export const C = {
  surface: "#0c1020",
  ember: "#e8705f",
  peri: "#7f93f0",
  neutral: "#8d8aa3",
  grid: "rgba(244,237,231,0.10)",
  text: "rgba(244,237,231,0.88)",
  sub: "rgba(244,237,231,0.55)",
  // sequential, one hue, dark (quiet) -> bright (busy) for a dark surface
  seq: ["#161b2e", "#33243c", "#5c2f45", "#94404d", "#c95a56", "#f08a78"],
};

/** Deterministic sample data. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Tip = { x: number; y: number; text: ReactNode } | null;
type ChartProps = { compact?: boolean; narrow?: boolean };

function useTip() {
  const [tip, setTip] = useState<Tip>(null);
  // position relative to the chart wrapper (found from the event, so no ref is read during render)
  const show = (text: ReactNode) => (e: PointerEvent) => {
    const root = (e.currentTarget as Element).closest("[data-tip-root]");
    const r = root?.getBoundingClientRect();
    if (r) setTip({ x: e.clientX - r.left, y: e.clientY - r.top, text });
  };
  const hide = () => setTip(null);
  return { show, hide, tip };
}

function TipLayer({ tip }: { tip: Tip }) {
  if (!tip) return null;
  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+12px)] whitespace-nowrap rounded-xl border border-white/10 bg-[#161b2e]/95 px-3 py-2 text-xs text-sand shadow-xl backdrop-blur"
      style={{ left: tip.x, top: tip.y }}
    >
      {tip.text}
    </div>
  );
}

function Legend({ items }: { items: [string, string][] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-sand/75">
      {items.map(([label, color]) => (
        <li key={label} className="flex items-center gap-2">
          <span
            aria-hidden
            className="h-2.5 w-2.5 rounded-[3px]"
            style={{ background: color }}
          />
          {label}
        </li>
      ))}
    </ul>
  );
}

function DataTable({
  head,
  rows,
}: {
  head: string[];
  rows: (string | number)[][];
}) {
  return (
    <details className="mt-4 text-xs text-sand/70">
      <summary className="cursor-pointer select-none text-sand/60 hover:text-sand">
        View as table
      </summary>
      <div
        className="mt-3 max-h-64 overflow-auto rounded-xl border border-white/10"
        data-lenis-prevent
      >
        <table className="w-full text-left tabular-nums">
          <thead className="sticky top-0 bg-[#161b2e]">
            <tr>
              {head.map((h) => (
                <th key={h} className="px-3 py-2 font-medium text-sand/80">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-white/5">
                {r.map((c, j) => (
                  <td key={j} className="px-3 py-1.5">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/** Scroll-in growth, shared by every chart. */
function useGrow() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  return { ref, on: inView || !!reduce, reduce: !!reduce };
}

/* ───────────────────────── 1. Calendar heatmap ───────────────────────── */

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function CalendarHeatmap({ compact, narrow }: ChartProps) {
  const days = useMemo(() => {
    const r = rng(7);
    const start = new Date(Date.UTC(2025, 0, 1));
    return Array.from({ length: 365 }, (_, i) => {
      const d = new Date(start.getTime() + i * 86400000);
      const season =
        Math.max(0, Math.sin(((i - 90) / 365) * Math.PI * 2)) ** 1.4; // busy in summer
      const weekday = d.getUTCDay();
      const base = 1 + season * 13 + (weekday === 1 || weekday === 5 ? 3 : 0);
      return {
        d,
        week: Math.floor((i + start.getUTCDay()) / 7),
        dow: weekday,
        v: Math.max(0, Math.round(base * (0.55 + r() * 0.8) - 1)),
      };
    });
  }, []);
  const max = Math.max(...days.map((d) => d.v));
  const step = (v: number) =>
    v === 0 ? 0 : Math.min(5, 1 + Math.floor((v / (max + 1)) * 5));
  const cell = 12,
    gap = 2,
    left = compact ? 0 : 30,
    top = compact ? 0 : 20;
  // narrow: Jan–Jun above Jul–Dec, so each row of weeks is half as long
  const HALF = 27;
  const weeks = narrow ? HALF : 53;
  const blockH = top + 7 * (cell + gap);
  const w = left + weeks * (cell + gap),
    h = narrow ? blockH * 2 + 14 : blockH;
  const fs = narrow ? 11 : 10;
  const at = (week: number) =>
    narrow && week >= HALF
      ? { col: week - HALF, oy: blockH + 14 }
      : { col: week, oy: 0 };
  const tip = useTip();
  const { ref: gRef, on: gOn, reduce: gReduce } = useGrow();

  return (
    <div data-tip-root className="relative">
      <svg
        ref={gRef}
        viewBox={`0 0 ${w} ${h}`}
        className="w-full"
        role="img"
        aria-label="Calendar heatmap of travel days per day across one year (sample data)"
      >
        {!compact &&
          MONTHS.map((m, i) => {
            const first = days.find((d) => d.d.getUTCMonth() === i)!;
            const { col, oy } = at(
              first.week +
                (narrow && first.week === HALF - 1 && i === 6 ? 1 : 0),
            );
            return (
              <text
                key={m}
                x={left + col * (cell + gap)}
                y={oy + 12}
                fontSize={fs}
                fill={C.sub}
              >
                {m}
              </text>
            );
          })}
        {!compact &&
          (narrow ? [0, blockH + 14] : [0]).flatMap((oy) =>
            ["Mon", "Wed", "Fri"].map((l, i) => (
              <text
                key={`${l}-${oy}`}
                x={0}
                y={oy + top + (1 + i * 2) * (cell + gap) + 10}
                fontSize={fs}
                fill={C.sub}
              >
                {l}
              </text>
            )),
          )}
        {days.map((d, i) => (
          <motion.rect
            key={i}
            x={left + at(d.week).col * (cell + gap)}
            y={at(d.week).oy + top + d.dow * (cell + gap)}
            width={cell}
            height={cell}
            rx={3}
            fill={C.seq[step(d.v)]}
            initial={gReduce ? false : { opacity: 0 }}
            animate={gOn ? { opacity: 1 } : undefined}
            transition={{ duration: 0.4, delay: d.week * 0.018 }}
            onPointerMove={
              compact
                ? undefined
                : tip.show(
                    <>
                      <b className="font-medium">
                        {d.d.toLocaleDateString("en-CA", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          timeZone: "UTC",
                        })}
                      </b>{" "}
                      · {d.v} travel days
                    </>,
                  )
            }
            onPointerLeave={tip.hide}
          />
        ))}
      </svg>
      <TipLayer tip={tip.tip} />
      {!compact && (
        <>
          <div className="mt-4 flex items-center gap-2 text-xs text-sand/60">
            Quieter
            {C.seq.map((c) => (
              <span
                key={c}
                aria-hidden
                className="h-2.5 w-2.5 rounded-[3px]"
                style={{ background: c }}
              />
            ))}
            Busier
          </div>
          <DataTable
            head={["Month", "Travel days"]}
            rows={MONTHS.map((m, i) => [
              m,
              days
                .filter((d) => d.d.getUTCMonth() === i)
                .reduce((s, d) => s + d.v, 0),
            ])}
          />
        </>
      )}
    </div>
  );
}

/* ───────────────────────── 2. Variance waterfall ───────────────────────── */

const BRIDGE = [
  { label: "Forecast", v: 100, total: true },
  { label: "Ticket volume", v: 9 },
  { label: "Fare level", v: 6 },
  { label: "Ancillary fees", v: 2 },
  { label: "Refunds", v: -5 },
  { label: "Actual", v: 112, total: true },
];

function VarianceWaterfall({ compact, narrow }: ChartProps) {
  const w = narrow ? 360 : 640,
    h = narrow ? 320 : 300,
    padL = compact ? 8 : 34,
    padB = compact ? 8 : narrow ? 52 : 40,
    padT = 24;
  const lo = 80,
    hi = 120;
  const y = (v: number) =>
    padT + (1 - (v - lo) / (hi - lo)) * (h - padT - padB);
  const band = (w - padL - 8) / BRIDGE.length;
  const bw = Math.min(56, band * 0.55);
  const { ref: gRef, on: gOn, reduce: gReduce } = useGrow();
  const tip = useTip();
  const bars = BRIDGE.reduce<
    ((typeof BRIDGE)[number] & { from: number; to: number })[]
  >((acc, b) => {
    const run = acc.length ? acc[acc.length - 1].to : 0;
    acc.push({ ...b, from: b.total ? lo : run, to: b.total ? b.v : run + b.v });
    return acc;
  }, []);

  return (
    <div data-tip-root className="relative">
      <svg
        ref={gRef}
        viewBox={`0 0 ${w} ${h}`}
        className="w-full"
        role="img"
        aria-label="Waterfall from forecast to actual airfare, indexed to forecast = 100 (sample data)"
      >
        {!compact &&
          [80, 90, 100, 110, 120].map((t) => (
            <g key={t}>
              <line x1={padL} x2={w} y1={y(t)} y2={y(t)} stroke={C.grid} />
              <text
                x={padL - 8}
                y={y(t) + 4}
                fontSize={11}
                textAnchor="end"
                fill={C.sub}
              >
                {t}
              </text>
            </g>
          ))}
        {bars.map((b, i) => {
          const x = padL + band * i + (band - bw) / 2;
          const top = y(Math.max(b.from, b.to));
          const height = Math.abs(y(b.from) - y(b.to));
          const color = b.total ? C.neutral : b.v >= 0 ? C.ember : C.peri;
          return (
            <g
              key={b.label}
              onPointerMove={
                compact
                  ? undefined
                  : tip.show(
                      <>
                        <b className="font-medium">{b.label}</b> ·{" "}
                        {b.total ? b.v : `${b.v > 0 ? "+" : ""}${b.v}`} (index)
                      </>,
                    )
              }
              onPointerLeave={tip.hide}
            >
              <rect
                x={x - 6}
                y={padT}
                width={bw + 12}
                height={h - padT - padB}
                fill="transparent"
              />
              <motion.rect
                x={x}
                width={bw}
                rx={4}
                fill={color}
                initial={gReduce ? false : { y: y(b.from), height: 0 }}
                animate={gOn ? { y: top, height } : undefined}
                transition={{
                  duration: 0.7,
                  delay: 0.15 + i * 0.18,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
              {i < bars.length - 1 && (
                <line
                  x1={x + bw}
                  x2={x + band}
                  y1={y(b.to)}
                  y2={y(b.to)}
                  stroke={C.sub}
                  strokeDasharray="2 3"
                  opacity={0.6}
                />
              )}
              {!compact && (
                <>
                  <text
                    x={x + bw / 2}
                    y={top - 8}
                    fontSize={12}
                    textAnchor="middle"
                    fill={C.text}
                  >
                    {b.total ? b.v : `${b.v > 0 ? "+" : ""}${b.v}`}
                  </text>
                  <text
                    x={x + bw / 2}
                    y={h - padB + 20}
                    fontSize={11}
                    textAnchor="middle"
                    fill={C.sub}
                  >
                    {narrow
                      ? b.label.split(" ").map((word, k) => (
                          <tspan key={k} x={x + bw / 2} dy={k === 0 ? 0 : 13}>
                            {word}
                          </tspan>
                        ))
                      : b.label}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
      <TipLayer tip={tip.tip} />
      {!compact && (
        <>
          <div className="mt-4">
            <Legend
              items={[
                ["Pushes spend up", C.ember],
                ["Pulls spend down", C.peri],
                ["Total", C.neutral],
              ]}
            />
          </div>
          <DataTable
            head={["Step", "Change (index, forecast = 100)"]}
            rows={BRIDGE.map((b) => [
              b.label,
              b.total ? b.v : (b.v > 0 ? "+" : "") + b.v,
            ])}
          />
        </>
      )}
    </div>
  );
}

/* ───────────────────────── 3. Exception bars ───────────────────────── */

function ExceptionBars({ compact, narrow }: ChartProps) {
  const rows = useMemo(() => {
    const r = rng(31);
    return "ABCDEFGH"
      .split("")
      .map((l) => ({ label: `Property ${l}`, v: Math.round(2 + r() * 24) }))
      .sort((a, b) => b.v - a.v);
  }, []);
  const w = narrow ? 360 : 640,
    rowH = 34,
    padL = compact ? 8 : narrow ? 84 : 96,
    h = rows.length * rowH + 8;
  const max = 30;
  const x = (v: number) => (v / max) * (w - padL - (narrow ? 44 : 60));
  const { ref: gRef, on: gOn, reduce: gReduce } = useGrow();
  const tip = useTip();

  return (
    <div data-tip-root className="relative">
      <svg
        ref={gRef}
        viewBox={`0 0 ${w} ${h}`}
        className="w-full"
        role="img"
        aria-label="Share of each property's stay lines with no crew-schedule match (sample data)"
      >
        <line x1={padL} x2={padL} y1={0} y2={h} stroke={C.grid} />
        {rows.map((row, i) => (
          <g
            key={row.label}
            onPointerMove={
              compact
                ? undefined
                : tip.show(
                    <>
                      <b className="font-medium">{row.label}</b> · {row.v}% of
                      stay lines unmatched
                    </>,
                  )
            }
            onPointerLeave={tip.hide}
          >
            <rect
              x={0}
              y={i * rowH}
              width={w}
              height={rowH}
              fill="transparent"
            />
            {!compact && (
              <text
                x={padL - 12}
                y={i * rowH + 21}
                fontSize={12}
                textAnchor="end"
                fill={C.sub}
              >
                {row.label}
              </text>
            )}
            <motion.rect
              x={padL}
              y={i * rowH + 7}
              height={20}
              rx={4}
              fill={C.ember}
              initial={gReduce ? false : { width: 0 }}
              animate={gOn ? { width: x(row.v) } : undefined}
              transition={{
                duration: 0.8,
                delay: i * 0.07,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
            {!compact && (
              <text
                x={padL + x(row.v) + 8}
                y={i * rowH + 21}
                fontSize={12}
                fill={C.text}
              >
                {row.v}%
              </text>
            )}
          </g>
        ))}
      </svg>
      <TipLayer tip={tip.tip} />
      {!compact && (
        <DataTable
          head={["Property", "Unmatched stay lines"]}
          rows={rows.map((r) => [r.label, `${r.v}%`])}
        />
      )}
    </div>
  );
}

/* ───────────────────────── 4. Decomposition tree ───────────────────────── */

const TREE = [
  { label: "Airfare", share: 52, ok: 81 },
  { label: "Accommodation", share: 33, ok: 88 },
  { label: "Car rental", share: 15, ok: 64 },
];

function DecompositionTreeWide({ compact }: ChartProps) {
  const w = 640,
    h = 300;
  const rootX = 20,
    midX = 220,
    leafX = 430,
    barW = 180;
  const ys = [60, 150, 240];
  const { ref: gRef, on: gOn, reduce: gReduce } = useGrow();
  const tip = useTip();

  return (
    <div data-tip-root className="relative">
      <svg
        ref={gRef}
        viewBox={`0 0 ${w} ${h}`}
        className="w-full"
        role="img"
        aria-label="Decomposition tree: total travel spend split by category, then by compliance (sample data)"
      >
        {/* root */}
        <rect
          x={rootX}
          y={128}
          width={150}
          height={44}
          rx={12}
          fill="#161b2e"
          stroke={C.grid}
        />
        <text x={rootX + 14} y={147} fontSize={11} fill={C.sub}>
          Total spend
        </text>
        <text x={rootX + 14} y={163} fontSize={13} fill={C.text}>
          100%
        </text>
        {TREE.map((t, i) => (
          <g
            key={t.label}
            onPointerMove={
              compact
                ? undefined
                : tip.show(
                    <>
                      <b className="font-medium">{t.label}</b> · {t.share}% of
                      spend · {t.ok}% in policy, {100 - t.ok}% exceptions
                    </>,
                  )
            }
            onPointerLeave={tip.hide}
          >
            <motion.path
              d={`M${rootX + 150},150 C${rootX + 190},150 ${midX - 40},${ys[i]} ${midX},${ys[i]}`}
              fill="none"
              stroke={C.sub}
              strokeOpacity={0.5}
              initial={gReduce ? false : { pathLength: 0 }}
              animate={gOn ? { pathLength: 1 } : undefined}
              transition={{ duration: 0.6, delay: 0.1 + i * 0.12 }}
            />
            <rect
              x={midX}
              y={ys[i] - 22}
              width={170}
              height={44}
              rx={12}
              fill="#161b2e"
              stroke={C.grid}
            />
            <text x={midX + 14} y={ys[i] - 4} fontSize={11} fill={C.sub}>
              {t.label}
            </text>
            <text x={midX + 14} y={ys[i] + 12} fontSize={13} fill={C.text}>
              {t.share}% of spend
            </text>
            <motion.path
              d={`M${midX + 170},${ys[i]} L${leafX},${ys[i]}`}
              stroke={C.sub}
              strokeOpacity={0.5}
              initial={gReduce ? false : { pathLength: 0 }}
              animate={gOn ? { pathLength: 1 } : undefined}
              transition={{ duration: 0.4, delay: 0.6 + i * 0.12 }}
            />
            {/* split bar: in policy | exception, with a 2px surface gap */}
            <motion.g
              initial={gReduce ? false : { opacity: 0, x: -10 }}
              animate={gOn ? { opacity: 1, x: 0 } : undefined}
              transition={{ duration: 0.5, delay: 0.9 + i * 0.12 }}
            >
              <rect
                x={leafX}
                y={ys[i] - 10}
                width={(barW * t.ok) / 100 - 1}
                height={20}
                rx={4}
                fill={C.peri}
              />
              <rect
                x={leafX + (barW * t.ok) / 100 + 1}
                y={ys[i] - 10}
                width={(barW * (100 - t.ok)) / 100 - 1}
                height={20}
                rx={4}
                fill={C.ember}
              />
              {!compact && (
                <text x={leafX} y={ys[i] + 28} fontSize={11} fill={C.sub}>
                  {t.ok}% in policy · {100 - t.ok}% exceptions
                </text>
              )}
            </motion.g>
          </g>
        ))}
      </svg>
      <TipLayer tip={tip.tip} />
      {!compact && (
        <>
          <div className="mt-4">
            <Legend
              items={[
                ["In policy", C.peri],
                ["Exception", C.ember],
              ]}
            />
          </div>
          <DataTable
            head={["Category", "Share of spend", "In policy", "Exceptions"]}
            rows={TREE.map((t) => [
              t.label,
              `${t.share}%`,
              `${t.ok}%`,
              `${100 - t.ok}%`,
            ])}
          />
        </>
      )}
    </div>
  );
}

function DecompositionTree(p: ChartProps) {
  return p.narrow && !p.compact ? (
    <DecompositionTreeNarrow />
  ) : (
    <DecompositionTreeWide {...p} />
  );
}

/** Phones: the same tree read top to bottom. Total, then each category with its policy split under it. */
function DecompositionTreeNarrow() {
  const w = 360,
    rowH = 96,
    top = 76,
    h = top + TREE.length * rowH;
  const cardX = 44,
    cardW = w - cardX - 4,
    barW = cardW;
  const { ref: gRef, on: gOn, reduce: gReduce } = useGrow();
  const tip = useTip();
  return (
    <div data-tip-root className="relative">
      <svg
        ref={gRef}
        viewBox={`0 0 ${w} ${h}`}
        className="w-full"
        role="img"
        aria-label="Decomposition tree: total travel spend split by category, then by compliance (sample data)"
      >
        <rect
          x={4}
          y={4}
          width={w - 8}
          height={44}
          rx={12}
          fill="#161b2e"
          stroke={C.grid}
        />
        <text x={18} y={23} fontSize={11} fill={C.sub}>
          Total spend
        </text>
        <text x={18} y={39} fontSize={13} fill={C.text}>
          100%
        </text>
        {TREE.map((t, i) => {
          const y0 = top + i * rowH;
          return (
            <g
              key={t.label}
              onPointerMove={tip.show(
                <>
                  <b className="font-medium">{t.label}</b> · {t.share}% of spend
                  · {t.ok}% in policy
                </>,
              )}
              onPointerLeave={tip.hide}
            >
              <motion.path
                d={`M22,48 L22,${y0 + 22} L${cardX},${y0 + 22}`}
                fill="none"
                stroke={C.sub}
                strokeOpacity={0.5}
                initial={gReduce ? false : { pathLength: 0 }}
                animate={gOn ? { pathLength: 1 } : undefined}
                transition={{ duration: 0.6, delay: 0.1 + i * 0.12 }}
              />
              <rect
                x={cardX}
                y={y0}
                width={cardW}
                height={44}
                rx={12}
                fill="#161b2e"
                stroke={C.grid}
              />
              <text x={cardX + 14} y={y0 + 19} fontSize={11} fill={C.sub}>
                {t.label}
              </text>
              <text x={cardX + 14} y={y0 + 35} fontSize={13} fill={C.text}>
                {t.share}% of spend
              </text>
              <motion.g
                initial={gReduce ? false : { opacity: 0, x: -10 }}
                animate={gOn ? { opacity: 1, x: 0 } : undefined}
                transition={{ duration: 0.5, delay: 0.7 + i * 0.12 }}
              >
                <rect
                  x={cardX}
                  y={y0 + 52}
                  width={(barW * t.ok) / 100 - 1}
                  height={12}
                  rx={4}
                  fill={C.peri}
                />
                <rect
                  x={cardX + (barW * t.ok) / 100 + 1}
                  y={y0 + 52}
                  width={(barW * (100 - t.ok)) / 100 - 1}
                  height={12}
                  rx={4}
                  fill={C.ember}
                />
                <text x={cardX} y={y0 + 80} fontSize={11} fill={C.sub}>
                  {t.ok}% in policy · {100 - t.ok}% exceptions
                </text>
              </motion.g>
            </g>
          );
        })}
      </svg>
      <TipLayer tip={tip.tip} />
      <div className="mt-4">
        <Legend
          items={[
            ["In policy", C.peri],
            ["Exception", C.ember],
          ]}
        />
      </div>
      <DataTable
        head={["Category", "Share of spend", "In policy", "Exceptions"]}
        rows={TREE.map((t) => [
          t.label,
          `${t.share}%`,
          `${t.ok}%`,
          `${100 - t.ok}%`,
        ])}
      />
    </div>
  );
}

/* ───────────────────────── 5. Retrieval race ───────────────────────── */

const RACE = [
  {
    label: "Before: three systems and a spreadsheet",
    s: 900,
    shown: "about 15 min",
    color: C.neutral,
  },
  {
    label: "After: one question to the assistant",
    s: 30,
    shown: "about 30 s",
    color: C.peri,
  },
];

function RetrievalRace({ compact, narrow }: ChartProps) {
  const w = narrow ? 360 : 640,
    h = compact ? 120 : 170,
    track = w - (narrow ? 8 : 40);
  const { ref: gRef, on: gOn, reduce: gReduce } = useGrow();
  const tip = useTip();

  return (
    <div data-tip-root className="relative">
      <svg
        ref={gRef}
        viewBox={`0 0 ${w} ${h}`}
        className="w-full"
        role="img"
        aria-label="Time to answer one question: about 15 minutes before, about 30 seconds after"
      >
        {RACE.map((r, i) => {
          const yy = (compact ? 20 : 34) + i * (compact ? 50 : 70);
          const width = Math.max(8, (r.s / 900) * track);
          return (
            <g
              key={r.label}
              onPointerMove={
                compact
                  ? undefined
                  : tip.show(
                      <>
                        <b className="font-medium">{r.label}</b> · {r.shown}
                      </>,
                    )
              }
              onPointerLeave={tip.hide}
            >
              {!compact && (
                <text x={0} y={yy - 10} fontSize={12} fill={C.sub}>
                  {r.label}
                </text>
              )}
              <rect
                x={0}
                y={yy}
                width={track}
                height={22}
                rx={4}
                fill="rgba(244,237,231,0.04)"
              />
              <motion.rect
                x={0}
                y={yy}
                height={22}
                rx={4}
                fill={r.color}
                initial={gReduce ? false : { width: 0 }}
                animate={gOn ? { width } : undefined}
                // the race plays at 1 real minute = 0.25 s, so "after" finishes before "before" has started
                transition={{
                  duration: gReduce ? 0 : (r.s / 60) * 0.25,
                  ease: "linear",
                  delay: 0.2,
                }}
              />
              {!compact && (
                <text
                  // no room after a full bar: write it inside, right-aligned, in dark ink
                  x={width > track - 90 ? width - 8 : width + 10}
                  y={yy + 16}
                  fontSize={12}
                  textAnchor={width > track - 90 ? "end" : "start"}
                  fill={width > track - 90 ? "#0c1020" : C.text}
                >
                  {r.shown}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <TipLayer tip={tip.tip} />
      {!compact && (
        <DataTable
          head={["Workflow", "Time to answer"]}
          rows={RACE.map((r) => [r.label, r.shown])}
        />
      )}
    </div>
  );
}

const CHARTS: Record<ChartKind, (p: ChartProps) => ReactNode> = {
  "calendar-heatmap": CalendarHeatmap,
  "variance-waterfall": VarianceWaterfall,
  "exception-bars": ExceptionBars,
  "decomposition-tree": DecompositionTree,
  "retrieval-race": RetrievalRace,
};

/** Narrow layout when the chart's own box is under 560px (a phone, or a narrow column). */
function useNarrow(compact?: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || compact) return;
    const ro = new ResizeObserver(([e]) =>
      setNarrow(e.contentRect.width < 560),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [compact]);
  return { ref, narrow };
}

export function CaseChart({
  kind,
  compact,
}: {
  kind: ChartKind;
  compact?: boolean;
}) {
  const Chart = CHARTS[kind];
  const { ref, narrow } = useNarrow(compact);
  return (
    <div ref={ref}>
      <Chart
        key={narrow ? "narrow" : "wide"}
        compact={compact}
        narrow={narrow}
      />
    </div>
  );
}
