import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CASE_STUDIES, getCaseStudy } from "@/content/caseStudies";
import { CaseChart } from "@/components/charts/Charts";
import { Chapter, Reveal, TideText } from "@/components/story";
import Footer from "@/components/Footer";
import CaseTopBar from "@/components/CaseTopBar";
import RollText from "@/components/RollText";
import { BASE_URL } from "@/constants/links";

export const dynamicParams = false;

export function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const c = getCaseStudy((await params).slug);
  if (!c) return {};
  return {
    title: c.title,
    description: c.tagline,
    alternates: { canonical: `/projects/${c.slug}` },
    openGraph: {
      title: `${c.title} · Arnold Kevin Desouza`,
      description: c.tagline,
      url: `${BASE_URL}/projects/${c.slug}`,
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const c = getCaseStudy((await params).slug);
  if (!c) notFound();
  const i = CASE_STUDIES.indexOf(c);
  const next = CASE_STUDIES[(i + 1) % CASE_STUDIES.length];

  const ld = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: c.title,
    description: c.tagline,
    author: { "@type": "Person", name: "Arnold Kevin Desouza" },
    dateCreated: c.year,
    keywords: c.tools.join(", "),
    url: `${BASE_URL}/projects/${c.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
      />
      <main className="relative">
        {/* Title: dusk */}
        <header
          data-sky="dusk"
          className="relative px-[var(--pad)] pb-[10vh] pt-[clamp(7rem,15vh,10rem)]"
        >
          <CaseTopBar index={c.index} total={CASE_STUDIES.length} />
          <div className="mx-auto max-w-6xl">
            <p className="eyebrow text-peach">
              Case {c.index} · {c.org} · {c.year}
            </p>
            <h1 className="mt-5 font-condensed text-[clamp(3.2rem,9vw,8.5rem)] font-black uppercase leading-[0.86]">
              <TideText text={c.title} />
            </h1>
            <Reveal
              as="p"
              className="mt-8 max-w-2xl font-serif text-[clamp(1.4rem,2.4vw,2rem)] leading-snug text-sand/80"
            >
              {c.tagline}
            </Reveal>

            <Reveal className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-white/10 sm:grid-cols-[1.4fr_1fr_1fr]">
              <div className="bg-[#14152f]/85 p-6">
                <p className="eyebrow text-sand/50">Outcome</p>
                <p className="mt-2 font-condensed text-6xl font-bold text-glow">
                  {c.outcome.value}
                </p>
                <p className="mt-1 text-sand/70">{c.outcome.label}</p>
              </div>
              <div className="bg-[#14152f]/85 p-6">
                <p className="eyebrow text-sand/50">Role</p>
                <p className="mt-2 text-lg">{c.role}</p>
              </div>
              <div className="bg-[#14152f]/85 p-6">
                <p className="eyebrow text-sand/50">Tools</p>
                <p className="mt-2 text-sand/85">{c.tools.join(" · ")}</p>
              </div>
            </Reveal>
          </div>
        </header>

        {/* The chart: twilight */}
        <section
          data-sky="twilight"
          aria-label="Recreated dashboard"
          className="px-[var(--pad)] py-[8vh]"
        >
          <Reveal className="mx-auto max-w-6xl">
            <figure className="rounded-[28px] border border-white/10 bg-[#0c1020]/90 p-4 sm:p-8">
              <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
                <figcaption className="text-lg text-sand/90">
                  {c.chartCaption}
                </figcaption>
                <span className="eyebrow rounded-full border border-peach/30 px-3 py-1 text-peach">
                  Illustrative: recreated with sample data
                </span>
              </div>
              <CaseChart kind={c.chart} />
            </figure>
          </Reveal>
        </section>

        {/* The story: blue hour, narrow serif column */}
        <section data-sky="blue" className="px-[var(--pad)] py-[12vh]">
          <div className="mx-auto max-w-[44rem]">
            <Chapter n="01">The problem</Chapter>
            <Reveal
              as="p"
              className="mt-6 font-serif text-[clamp(1.35rem,2.2vw,1.8rem)] leading-[1.35] text-sand/90"
            >
              {c.context}
            </Reveal>

            <div className="mt-20">
              <Chapter n="02">The approach</Chapter>
              <ol className="mt-8 space-y-10">
                {c.approach.map((a, k) => (
                  <Reveal
                    as="li"
                    key={a.title}
                    className="grid grid-cols-[2.5rem_1fr] gap-4"
                  >
                    <span className="font-condensed text-3xl font-bold text-peach tabular-nums">
                      {String(k + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h2 className="font-condensed text-3xl font-bold uppercase">
                        {a.title}
                      </h2>
                      <p className="mt-2 leading-relaxed text-sand/70">
                        {a.body}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </div>

            <div className="mt-20">
              <Chapter n="03">What it delivers</Chapter>
              <ul className="mt-8 divide-y divide-white/10 border-y border-line">
                {c.delivers.map((d) => (
                  <Reveal
                    as="li"
                    key={d}
                    className="flex gap-4 py-4 text-sand/85"
                  >
                    <span aria-hidden className="text-peach">
                      ✦
                    </span>
                    {d}
                  </Reveal>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Next: night */}
        <section
          data-sky="night"
          className="px-[var(--pad)] pb-[14vh] pt-[8vh]"
        >
          <Link
            href={`/projects/${next.slug}`}
            className="group mx-auto block max-w-6xl border-t border-line pt-10"
          >
            <p className="eyebrow text-sand/50">Next case · {next.index}</p>
            <p className="mt-4 font-condensed text-[clamp(2.6rem,7vw,6.5rem)] font-black uppercase leading-[0.9]">
              <RollText text={next.title} after="text-glow" step={14} />
            </p>
            {/* the horizon fills in toward the next case, and a sun comes up at the end of it */}
            <span
              aria-hidden
              className="relative mt-6 block h-px w-full bg-white/10"
            >
              <span className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-transparent via-peach to-glow transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none" />
              <span className="absolute bottom-0 right-0 h-7 w-7 overflow-hidden">
                <span className="absolute inset-x-0 top-full mx-auto size-4 rounded-full bg-gradient-to-b from-glow to-ember shadow-[0_0_18px_4px_rgba(255,143,126,.55)] transition-transform delay-300 duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-[150%] group-focus-visible:-translate-y-[150%] motion-reduce:transition-none" />
              </span>
            </span>
            <p className="mt-3 max-w-xl text-sand/60">{next.tagline}</p>
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
