import { CERTIFICATIONS, EDUCATION, SKILLS } from "@/content/profile";
import { Chapter, Reveal } from "@/components/story";

/** Chapter four, full night: the instruments he navigates by. Skills, certifications, education. */
export default function Toolkit() {
  return (
    <section data-sky="night" aria-labelledby="toolkit-title" className="relative px-[var(--pad)] py-[16vh]">
      <div className="mx-auto max-w-7xl">
        <Chapter n="04">Toolkit</Chapter>
        <h2 id="toolkit-title" className="mt-6 max-w-3xl font-serif text-[clamp(2.2rem,4.5vw,4rem)] leading-[1.05]">
          The instruments he <em className="text-peach">navigates by</em>, once it&apos;s dark.
        </h2>

        <div className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {SKILLS.map((g, i) => (
            <Reveal key={g.group} delay={(i % 3) * 0.08}>
              <h3 className="eyebrow border-b border-line pb-3 text-sand/55">{g.group}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <li key={s} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-sand/85">
                    {s}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        <div className="mt-24 grid gap-14 lg:grid-cols-2">
          <Reveal>
            <h3 className="eyebrow text-peach">Certifications</h3>
            <ul className="mt-5 divide-y divide-white/10 border-y border-line">
              {CERTIFICATIONS.map((c) => (
                <li key={c} className="flex items-center gap-4 py-3.5 text-sand/85">
                  <span aria-hidden className="text-peach">✦</span>
                  {c}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <h3 className="eyebrow text-peach">Education</h3>
            <ul className="mt-5 divide-y divide-white/10 border-y border-line">
              {EDUCATION.map((e) => (
                <li key={e.school} className="py-5">
                  <p className="font-condensed text-3xl font-bold uppercase">{e.school}</p>
                  <p className="mt-1 font-serif text-lg italic text-sand/75">{e.credential}</p>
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
