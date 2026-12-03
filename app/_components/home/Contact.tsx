"use client";

import { useContactForm } from "@/hooks";
import { LINKS } from "@/constants/links";
import { Chapter, Reveal, TideText } from "@/components/story";

const FIELD =
  "w-full rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-sand placeholder:text-sand/35 outline-none transition-colors focus:border-peach/70 focus:bg-white/[0.07]";

/** The last chapter. It's late, the city lights are on: say hello. */
export default function Contact() {
  const { formState, isSubmitting, isSubmitted, updateField, handleSubmit } = useContactForm();

  return (
    <section id="contact" data-sky="city" aria-labelledby="contact-title" className="relative px-[var(--pad)] pb-[14vh] pt-[16vh]">
      <div className="mx-auto grid max-w-7xl gap-16 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Chapter n="05">Contact</Chapter>
          <h2 id="contact-title" className="mt-6 font-condensed text-[clamp(3.5rem,10vw,9rem)] font-black uppercase leading-[0.85]">
            <TideText text="Say hello" />
            <br />
            <TideText text="after dark" className="text-peach" delay={0.2} />
          </h2>
          <Reveal as="p" className="mt-8 max-w-md font-serif text-xl leading-snug text-sand/70">
            Hiring for data engineering or analytics, or have a messy dataset that needs a story? Send a note. Arnold reads
            every one.
          </Reveal>
          <Reveal className="mt-10 flex flex-col gap-3 text-lg">
            <a href={`mailto:${LINKS.email}`} className="w-fit border-b border-peach/40 pb-0.5 transition-colors hover:border-peach hover:text-glow">
              {LINKS.email}
            </a>
            <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" className="w-fit border-b border-peach/40 pb-0.5 transition-colors hover:border-peach hover:text-glow">
              LinkedIn ↗
            </a>
          </Reveal>
        </div>

        <Reveal>
          <form onSubmit={handleSubmit} noValidate className="glass flex flex-col gap-4 rounded-[28px] p-5 sm:p-7">
            <label className="flex flex-col gap-2">
              <span className="eyebrow text-sand/55">Name</span>
              <input className={FIELD} name="name" autoComplete="name" value={formState.name} onChange={(e) => updateField("name", e.target.value)} placeholder="Your name" />
            </label>
            <label className="flex flex-col gap-2">
              <span className="eyebrow text-sand/55">Email</span>
              <input className={FIELD} type="email" name="email" autoComplete="email" value={formState.email} onChange={(e) => updateField("email", e.target.value)} placeholder="you@company.com" />
            </label>
            <label className="flex flex-col gap-2">
              <span className="eyebrow text-sand/55">Message</span>
              <textarea className={`${FIELD} min-h-40 resize-y`} name="message" value={formState.message} onChange={(e) => updateField("message", e.target.value)} placeholder="What are you working on?" />
            </label>
            <button
              type="submit"
              disabled={isSubmitting}
              className="group mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-glow via-peach to-ember px-6 py-4 font-medium text-night shadow-[0_14px_40px_-12px_rgba(255,140,130,.8)] transition-transform hover:-translate-y-0.5 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-peach"
            >
              {isSubmitting ? "Sending…" : isSubmitted ? "Sent. Thank you" : "Send message"}
              <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
