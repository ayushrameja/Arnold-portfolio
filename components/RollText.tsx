/**
 * Text that rolls up letter by letter to a second copy when its `group` parent is hovered or focused.
 * Words stay whole (each word rolls in its own window), so long titles still wrap normally.
 * Screen readers get the plain text once.
 */
export default function RollText({
  text,
  to = text,
  after = "",
  step = 16,
}: {
  text: string;
  /** what it rolls to (defaults to the same words) */
  to?: string;
  /** classes for the rolled-in copy, e.g. its colour */
  after?: string;
  /** ms between letters */
  step?: number;
}) {
  const from = text.split(" ");
  const into = to.split(" ");
  const words = Math.max(from.length, into.length);
  const ROLL =
    "inline-block whitespace-pre transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none";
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
                      style={{ transitionDelay: `${(start + i) * step}ms` }}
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
                      style={{ transitionDelay: `${(start + i) * step}ms` }}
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
