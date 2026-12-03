"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useLenis } from "lenis/react";

const ITEMS = [
  { id: "story", label: "Story" },
  { id: "work", label: "Work" },
  { id: "career", label: "Career" },
  { id: "contact", label: "Contact" },
] as const;

const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-peach/80 focus-visible:ring-offset-2 focus-visible:ring-offset-night";

/** Floating glass dock at the bottom. On the home page it waits until you leave the hero. */
export default function Dock() {
  const pathname = usePathname();
  const router = useRouter();
  const home = pathname === "/";
  const project = pathname.startsWith("/projects/");
  // Remember whether we got here inside the site, so "Back" can return to the exact scroll spot
  const cameFrom = useRef<string | null>(null);
  const current = useRef(pathname);
  useEffect(() => {
    if (current.current !== pathname) {
      cameFrom.current = current.current;
      current.current = pathname;
    }
  }, [pathname]);
  const goBack = () => {
    if (cameFrom.current) router.back();
    else router.push("/#work");
  };
  const [past, setPast] = useState(false);
  const [seen, setSeen] = useState<string | null>(null);
  const shown = !home || past;
  const active = home ? seen : null;

  useLenis((l) => setPast(l.scroll > window.innerHeight * 0.6));

  useEffect(() => {
    if (!home) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setSeen(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    const t = window.setTimeout(
      () =>
        ITEMS.forEach(
          (i) =>
            document.getElementById(i.id) &&
            io.observe(document.getElementById(i.id)!),
        ),
      80,
    );
    return () => {
      window.clearTimeout(t);
      io.disconnect();
    };
  }, [home]);

  return (
    <AnimatePresence>
      {shown && (
        <motion.nav
          aria-label="Primary"
          className="fixed inset-x-0 bottom-[max(14px,env(safe-area-inset-bottom))] z-50 flex justify-center px-3"
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
        >
          <div className="glass flex items-center gap-0.5 rounded-full p-1.5 shadow-[0_20px_60px_-20px_rgba(0,0,0,.8)]">
            <Link
              href="/"
              aria-label="AKD, home"
              className={`font-logo hidden rounded-full px-3 sm:block py-1.5 text-lg leading-none text-sand transition-colors hover:text-peach ${FOCUS}`}
            >
              AKD
            </Link>
            <span
              aria-hidden
              className="mx-1 hidden h-5 w-px bg-white/15 sm:block"
            />
            {project ? (
              <button
                type="button"
                onClick={goBack}
                className={`group inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-2 text-[13px] text-sand/75 transition-colors hover:text-sand sm:px-3.5 ${FOCUS}`}
              >
                <span
                  aria-hidden
                  className="transition-transform group-hover:-translate-x-1"
                >
                  ←
                </span>
                Go back
              </button>
            ) : (
              ITEMS.map((item) => {
                const isActive = active === item.id;
                const cls = `relative isolate rounded-full px-2 py-2 text-[13px] transition-colors sm:px-3.5 ${isActive ? "text-night" : "text-sand/75 hover:text-sand"} ${FOCUS}`;
                const inner = (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="dock-pill"
                        className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-glow via-peach to-ember"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                      />
                    )}
                    {item.label}
                  </>
                );
                return home ? (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={cls}
                    aria-current={isActive ? "true" : undefined}
                  >
                    {inner}
                  </a>
                ) : (
                  <Link key={item.id} href={`/#${item.id}`} className={cls}>
                    {inner}
                  </Link>
                );
              })
            )}
            <span aria-hidden className="mx-1 h-5 w-px bg-white/15" />
            <Link
              href="/resume"
              className={`rounded-full px-2.5 py-2 text-[13px] transition-colors sm:px-3.5 ${pathname === "/resume" ? "bg-sand text-night" : "text-peach hover:text-glow"} ${FOCUS}`}
            >
              Resume
            </Link>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
