import Link from "next/link";
import { LINKS } from "@/constants/links";

export default function Footer() {
  return (
    <footer className="relative border-t border-line px-[var(--pad)] pb-28 pt-10 text-sm text-sand/55">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-logo text-3xl text-sand">AKD</p>
          <p className="mt-2">
            Arnold Kevin Desouza · Data Engineer + Analyst · Vancouver, BC
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/#work" className="hover:text-sand">
            Work
          </Link>
          <Link href="/resume" className="hover:text-sand">
            Resume
          </Link>
          <a href={`mailto:${LINKS.email}`} className="hover:text-sand">
            Email
          </a>
          <a
            href={LINKS.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-sand"
          >
            LinkedIn
          </a>
        </nav>
      </div>
      <p className="mx-auto mt-8 max-w-7xl text-xs leading-relaxed text-sand/40">
        © {new Date().getFullYear()} Arnold Kevin Desouza. Hero scenes were made
        with AI (MiniMax) from real photos of Arnold. Project charts are
        recreated with sample data; no company figures appear on this site.
        Music: &ldquo;Close To Me&rdquo; by{" "}
        <a
          href="https://pixabay.com/users/echobeats-46958130/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-sand/30 underline-offset-2 hover:text-sand"
        >
          ECHOBEATS
        </a>{" "}
        (Pixabay Content License).
      </p>
    </footer>
  );
}
