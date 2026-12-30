"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

/** Appears once the visitor is well past the first screen; returns to the top and moves focus to the main content. */
export default function BackToTop() {
  const t = useTranslations("Nav");
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 1.5);
    const first = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <button
      type="button"
      aria-label={t("backToTop")}
      title={t("backToTop")}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
      className={`fixed bottom-5 end-5 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-paper/15 bg-ink/85 text-paper shadow-lg shadow-black/40 backdrop-blur-md transition-all duration-300 hover:border-paper/40 hover:bg-ink sm:bottom-7 sm:end-7 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      {/* the ring fills as the page is read (--scroll is set by ScrollFx) */}
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="24" cy="24" r="22.5" fill="none" stroke="var(--color-sky)" strokeWidth="1.5" pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: "calc(1 - var(--scroll, 0))" }} />
      </svg>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
    </button>
  );
}
