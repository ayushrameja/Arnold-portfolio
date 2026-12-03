import Link from "next/link";
import { LINKS } from "@/constants/links";

export default function Footer() {
  return (
    <footer className="relative border-t border-line px-[var(--pad)] pb-28 pt-10 text-sm text-sand/55">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-logo text-3xl text-sand">AKD</p>
          <p className="mt-2">Arnold Kevin Desouza · Data Engineer + Analyst · Vancouver, BC</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/#work" className="hover:text-sand">Work</Link>
          <Link href="/resume" className="hover:text-sand">Resume</Link>
          <a href={`mailto:${LINKS.email}`} className="hover:text-sand">Email</a>
          <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-sand">LinkedIn</a>
        </nav>
      </div>
      {/* Official Spotify embed: Spotify handles the licensing; it only plays when a visitor presses play. */}
      <div className="mx-auto mt-10 max-w-7xl">
        <p className="eyebrow mb-3 flex items-center gap-3 text-peach">
          <span aria-hidden className="h-px w-8 bg-peach/50" />
          Arnold&apos;s coding soundtrack
        </p>
        <iframe
          title="XENA by Skrillex and Nai Barghouti on Spotify"
          src="https://open.spotify.com/embed/track/3RWjhGoGLeJlrPlMWJyHJf?utm_source=generator&theme=0"
          width="100%"
          height="80"
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          className="max-w-md rounded-xl border-0"
        />
      </div>
      <p className="mx-auto mt-8 max-w-7xl text-xs leading-relaxed text-sand/40">
        © {new Date().getFullYear()} Arnold Kevin Desouza. Hero scenes were made with AI (MiniMax) from real photos of
        Arnold. Project charts are recreated with sample data; no company figures appear on this site.
      </p>
    </footer>
  );
}
