import { CERTIFICATIONS, EDUCATION, SKILLS } from "@/content/profile";
import { Chapter, Reveal, TideText } from "@/components/story";

/** "Microsoft Certified: Azure Fundamentals" → issuer "Microsoft", name "Azure Fundamentals" */
const CERTS = CERTIFICATIONS.map((c) => {
  const [issuer, name] = c.startsWith("Microsoft Certified: ")
    ? ["Microsoft", c.slice("Microsoft Certified: ".length)]
    : [c.split(" ")[0], c.split(" ").slice(1).join(" ")];
  return { issuer, name };
});

/**
 * Chapter four, full night: tools & technologies. Built to be scanned, not read: one row per area,
 * the area on the left (with a count), the tools as chips on the right. Then certifications and
 * education, side by side.
 */
export default function Toolkit() {
  return (
    <section
      data-sky="night"
      aria-labelledby="toolkit-title"
      className="relative px-[var(--pad)] py-[16vh]"
    >
      <div className="mx-auto max-w-7xl">
        <Chapter n="04">Toolkit</Chapter>
        <h2
          id="toolkit-title"
          className="mt-6 font-condensed text-[clamp(3.5rem,10vw,9rem)] font-black uppercase leading-[0.85]"
        >
          <TideText text="Tools &" />
          <br />
          <TideText text="technologies" className="text-peach" delay={0.2} />
        </h2>

        {/* Skills: area → tools */}
        <dl className="mt-14 border-t border-line">
          {SKILLS.map((g, i) => (
            <Reveal
              key={g.group}
              delay={(i % 3) * 0.06}
              className="grid gap-x-10 gap-y-3 border-b border-line py-6 md:grid-cols-[15rem_1fr] md:items-center md:py-7"
            >
              <dt className="flex items-baseline gap-3">
                <span className="font-condensed text-2xl font-bold uppercase leading-none text-sand md:text-3xl">
                  {g.group}
                </span>
                <span className="eyebrow tabular-nums text-sand/35">
                  {String(g.items.length).padStart(2, "0")}
                </span>
              </dt>
              <dd>
                <ul className="flex flex-wrap gap-2">
                  {g.items.map((s) => (
                    <li
                      key={s}
                      className="rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-[0.95rem] text-sand/90 transition-colors duration-300 hover:border-peach/50 hover:text-glow"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              </dd>
            </Reveal>
          ))}
        </dl>

        <div className="mt-20 grid gap-14 lg:grid-cols-[1.3fr_1fr]">
          <Reveal>
            <h3 className="eyebrow flex items-baseline gap-3 text-peach">
              Certifications
              <span className="tabular-nums text-sand/35">
                {String(CERTS.length).padStart(2, "0")}
              </span>
            </h3>
            <ul className="mt-5 divide-y divide-white/10 border-y border-line">
              {CERTS.map((c) => (
                <li
                  key={c.issuer + c.name}
                  className="flex items-center gap-4 py-3.5"
                >
                  <span className="eyebrow w-[6.5rem] shrink-0 text-sand/45">
                    {c.issuer}
                  </span>
                  <span className="text-sand/90">{c.name}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <h3 className="eyebrow text-peach">Education</h3>
            <ul className="mt-5 divide-y divide-white/10 border-y border-line">
              {EDUCATION.map((e) => (
                <li key={e.school} className="py-5">
                  <p className="font-condensed text-3xl font-bold uppercase">
                    {e.school}
                  </p>
                  <p className="mt-1 font-serif text-lg italic text-sand/75">
                    {e.credential}
                  </p>
                  <p className="eyebrow mt-2 text-sand/50">
                    {e.years} · {e.location}
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
