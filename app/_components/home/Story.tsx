import { Chapter, Reveal } from "@/components/story";

/** Chapter one: the short version, in a narrow serif column. (The name itself rises behind him in the hero.) */
export default function Story() {
  return (
    <section
      id="story"
      data-sky="dusk"
      aria-labelledby="story-title"
      className="relative"
    >
      <h2 id="story-title" className="sr-only">
        The short version
      </h2>
      {/* Night-to-dusk blend: picks up the hero's dark shoreline and dissolves it into the sky, so there is no seam */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[45vh]"
        style={{
          background:
            "linear-gradient(to bottom, #070912 0%, rgba(7,9,18,.75) 30%, rgba(7,9,18,0) 100%)",
        }}
      />
      {/* (5+ years and 6 certifications moved up into the hero) */}
      {/* The short version, in a narrow serif column */}
      <div className="relative mx-auto max-w-[40rem] px-[var(--pad)] pb-[18vh] pt-[12vh] md:px-0">
        <Chapter n="01">The short version</Chapter>
        <div className="mt-10 space-y-10 font-serif text-[clamp(1.45rem,2.4vw,2.05rem)] leading-[1.28] text-sand/90">
          <Reveal as="p">
            <em className="text-peach">It started in Pune, with pipelines.</em>{" "}
            At Tata Technologies Arnold built multi-terabyte pipelines on Azure,
            Databricks and Snowflake, and kept them up 99.9% of the time for
            more than 2,500 people who never had to think about them.
          </Reveal>
          <Reveal as="p">
            <em className="text-peach">Then Vancouver.</em> A postgraduate
            diploma in data analytics at Langara, and three years at Hampton Inn
            by Hilton auditing the books (25% fewer billing errors) and
            forecasting the busy season.
          </Reveal>
          <Reveal as="p">
            <em className="text-peach">
              Now, the numbers behind an aviation company.
            </em>{" "}
            At Coulson Group he turns travel and expense data into forecasts,
            reconciliations and AI-assisted workflows that answer in thirty
            seconds what used to take fifteen minutes.
          </Reveal>
          <Reveal as="p" className="text-sand/60">
            Engineer by training, analyst by habit. He builds the pipe, then
            asks what the water is saying.
          </Reveal>
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-white/10">
          {[
            ["30×", "faster answers"],
            ["99.9%", "pipeline uptime"],
          ].map(([v, l], i) => (
            <Reveal
              key={l}
              delay={i * 0.08}
              className="bg-[#120f26]/80 px-5 py-6"
            >
              <dt className="eyebrow text-sand/55">{l}</dt>
              <dd className="mt-2 font-condensed text-5xl font-bold tabular-nums text-glow">
                {v}
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
