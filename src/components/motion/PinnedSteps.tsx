"use client";

import { useEffect, useRef, useState } from "react";

export type PinnedStep = { n: string; title: string; body: string };

/**
 * Pinned sideways timeline (computers, motion allowed): the section holds still while scrolling down moves the
 * steps across and fills the progress line; each step lights as it is reached. The pinned layout comes from a CSS
 * media query (globals.css, .pinned-steps), not from JavaScript, so the page never changes height after loading
 * and in-page jumps stay exact. Phones and reduced motion get a plain vertical list with the same content.
 */
export default function PinnedSteps({ steps, children }: { steps: PinnedStep[]; children?: React.ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const outer = outerRef.current;
    const track = trackRef.current;
    if (!outer || !track) return;
    const query = window.matchMedia("(min-width: 64rem) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!query.matches) {
        track.style.removeProperty("transform");
        outer.style.removeProperty("--progress");
        setActive(-1);
        return;
      }
      const r = outer.getBoundingClientRect();
      const total = outer.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      const distance = Math.max(0, track.scrollWidth - track.clientWidth);
      const rtl = getComputedStyle(track).direction === "rtl";
      track.style.transform = `translate3d(${(rtl ? 1 : -1) * p * distance}px,0,0)`;
      outer.style.setProperty("--progress", p.toFixed(4));
      setActive(Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    query.addEventListener("change", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      query.removeEventListener("change", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [steps.length]);

  return (
    <div ref={outerRef} className="pinned-steps" style={{ "--steps": steps.length } as React.CSSProperties}>
      <div className="pinned-steps__sticky">
        {children}
        <div className="pinned-steps__rail mx-auto w-full max-w-6xl px-6">
          <div className="pinned-steps__line" aria-hidden="true">
            <span className="pinned-steps__fill" />
          </div>
          <ol ref={trackRef} className="pinned-steps__track">
            {steps.map((s, i) => (
              <li key={s.n} className="pinned-steps__step" data-on={active >= 0 && i <= active ? "" : undefined}>
                <span className="pinned-steps__dot" aria-hidden="true" />
                <span className="pinned-steps__n font-display" aria-hidden="true">
                  {s.n}
                </span>
                <h3 className="pinned-steps__title type-card">{s.title}</h3>
                <p className="pinned-steps__body leading-relaxed">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
