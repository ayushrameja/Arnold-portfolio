"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Download, Linkedin, Mail } from "lucide-react";
import { motion } from "framer-motion";

import { LINKS, RESUME } from "@/constants/links";

const ResumePDFViewer = dynamic(() => import("./ResumePDFViewer"), {
  ssr: false,
  loading: () => <div className="flex h-full w-full animate-pulse items-center justify-center text-sand/60">Loading resume…</div>,
});

const OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const up = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: OUT, delay },
});

export default function ResumeContent() {
  return (
    <div data-sky="night" className="relative flex min-h-dvh flex-col lg:flex-row">
      {/* Left panel */}
      <aside className="z-10 flex w-full shrink-0 flex-col border-b border-line px-[var(--pad)] py-8 lg:sticky lg:top-0 lg:h-dvh lg:w-[38%] lg:border-b-0 lg:border-r lg:px-12 lg:py-12 xl:w-[34%]">
        <motion.div {...up(0)}>
          <Link href="/" className="eyebrow text-sand/60 transition-colors hover:text-peach">
            ← Arnold&apos;s portfolio
          </Link>
        </motion.div>

        <div className="mt-12 flex flex-1 flex-col justify-between gap-12 pb-20 lg:mt-16 lg:pb-16">
          <div>
            <motion.p className="eyebrow text-peach" {...up(0.05)}>
              Data Engineer + Analyst · Vancouver, BC
            </motion.p>
            <motion.h1 className="mt-4 font-condensed text-[clamp(4rem,9vw,7.5rem)] font-black uppercase leading-[0.85]" {...up(0.12)}>
              <span className="sunset-text">Resume</span>
            </motion.h1>
            <motion.p className="mt-6 max-w-[30ch] font-serif text-xl leading-snug text-sand/75" {...up(0.2)}>
              Five roles, two countries and one habit: making data answer the question someone actually asked.
            </motion.p>
            <motion.a
              href={RESUME.downloadUrl}
              download
              className="group mt-9 inline-flex w-fit items-center gap-3 rounded-full bg-gradient-to-r from-glow via-peach to-ember px-6 py-3.5 text-sm font-medium text-night shadow-[0_14px_40px_-12px_rgba(255,140,130,.8)] transition-transform hover:-translate-y-0.5"
              {...up(0.28)}
            >
              Download PDF
              <Download className="size-4 transition-transform group-hover:translate-y-0.5" />
            </motion.a>
          </div>

          <motion.div {...up(0.36)}>
            <p className="eyebrow text-sand/50">Get in touch</p>
            <div className="glass mt-4 inline-flex overflow-hidden rounded-full">
              <a href={`mailto:${LINKS.email}`} aria-label="Email" className="px-6 py-3.5 text-sand/70 transition-colors hover:bg-white/10 hover:text-sand">
                <Mail className="size-5" />
              </a>
              <span aria-hidden className="w-px bg-white/10" />
              <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="px-6 py-3.5 text-sand/70 transition-colors hover:bg-white/10 hover:text-sand">
                <Linkedin className="size-5" />
              </a>
            </div>
          </motion.div>
        </div>
      </aside>

      {/* PDF */}
      <motion.div
        className="relative h-[80vh] w-full flex-1 lg:h-dvh"
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease: OUT }}
      >
        <ResumePDFViewer url="/assets/resume/Resume Arnold.pdf" />
      </motion.div>
    </div>
  );
}
