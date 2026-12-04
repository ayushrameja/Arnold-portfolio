/**
 * Text that rolls up letter by letter to a second copy when its `group` parent is hovered or focused.
 * Words stay whole (each word rolls in its own window), so long titles still wrap normally.
 * Screen readers get the plain text once.
 *
 * `palette`: colour stops spread across the rolled-in letters (first letter = first stop, last = last),
 * so a title can roll up into a sunset.
 */

function hex(c: string) {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** colour at t (0..1) along the palette */
function along(palette: string[], t: number) {
  if (palette.length === 1) return palette[0];
  const x = Math.min(0.9999, Math.max(0, t)) * (palette.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  const a = hex(palette[i]);
  const b = hex(palette[i + 1]);
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(",")})`;
}
export default function RollText({
  text,
  to = text,
  after = "",
  step = 16,
  duration = 500,
  palette,
}: {
  text: string;
  /** what it rolls to (defaults to the same words) */
  to?: string;
  /** classes for the rolled-in copy, e.g. its colour */
  after?: string;
  /** ms between letters */
  step?: number;
  /** ms each letter takes to roll */
  duration?: number;
  palette?: string[];
}) {
  const from = text.split(" ");
  const into = to.split(" ");
  const words = Math.max(from.length, into.length);
  const ROLL =
    "inline-block whitespace-pre transition-transform ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none";
  // index of each word's first letter, so the stagger runs across the whole line
  const starts = Array.from({ length: words }, (_, w) => w).reduce<number[]>(
    (acc, w) => [
      ...acc,
      w === 0
        ? 0
        : acc[w - 1] +
          Math.max(from[w - 1]?.length ?? 0, into[w - 1]?.length ?? 0) +
          1,
    ],
    [],
  );
  const total = Math.max(
    1,
    starts[words - 1] + (into[words - 1]?.length ?? 0) - 1,
  );
  const timing = (g: number) => ({
    transitionDelay: `${g * step}ms`,
    transitionDuration: `${duration}ms`,
  });
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {Array.from({ length: words }, (_, w) => {
          const a = Array.from(from[w] ?? "");
          const b = Array.from(into[w] ?? "");
          const start = starts[w];
          return (
            <span key={w}>
              {w > 0 && " "}
              <span className="relative inline-block overflow-hidden align-bottom leading-[1.15]">
                <span className="inline-block">
                  {a.map((c, i) => (
                    <span
                      key={i}
                      className={`${ROLL} group-hover:-translate-y-full group-focus-visible:-translate-y-full`}
                      style={timing(start + i)}
                    >
                      {c}
                    </span>
                  ))}
                </span>
                <span
                  className={`absolute left-0 top-0 inline-block whitespace-pre ${after}`}
                >
                  {b.map((c, i) => (
                    <span
                      key={i}
                      className={`${ROLL} translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0`}
                      style={{
                        ...timing(start + i),
                        ...(palette
                          ? { color: along(palette, (start + i) / total) }
                          : {}),
                      }}
                    >
                      {c}
                    </span>
                  ))}
                </span>
              </span>
            </span>
          );
        })}
      </span>
    </>
  );
}

/**
 * A tiny horizon: a line with a sun sitting just below it. On hover the line stretches and the sun
 * rises over it. Stands in for the usual arrow.
 */
export function HorizonCue({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`relative inline-flex h-3 w-14 items-end ${className}`}
    >
      <span className="absolute bottom-0 left-0 h-px w-8 bg-current opacity-50 transition-[width,opacity] duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:w-14 group-hover:opacity-90 group-focus-visible:w-14" />
      <span className="absolute -bottom-[3px] left-[26px] size-1.5 rounded-full bg-[#ffb7a6] opacity-0 transition-[transform,opacity,left] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:left-[50px] group-hover:-translate-y-2 group-hover:opacity-100 group-hover:shadow-[0_0_10px_2px_rgba(255,143,126,.7)] group-focus-visible:-translate-y-2 group-focus-visible:opacity-100" />
    </span>
  );
}
