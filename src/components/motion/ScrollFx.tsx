"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * The site's scroll cinematics, one small runtime mounted once in the root layout:
 *  - marks <html data-motion> only when JavaScript runs and the visitor has not asked for reduced motion, so
 *    nothing is ever hidden without it (every hidden starting state in globals.css sits under html[data-motion]);
 *  - [data-reveal]: gets .is-in when it scrolls into view (word-by-word chapter titles, picture wipes);
 *  - [data-parallax="0.12"]: drifts against the scroll by that share of its distance from the screen's middle,
 *    only while on screen;
 *  - --scroll on <html>: how far down the page the reader is (0–1), for the reading-progress line.
 * Everything is measured at most once per animation frame.
 */
export default function ScrollFx() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (reduce.matches) document.documentElement.removeAttribute("data-motion");
      else document.documentElement.setAttribute("data-motion", "");
    };
    apply();
    reduce.addEventListener("change", apply);
    return () => reduce.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const reveals = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)"));
    const layers = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    const visible = new Set<HTMLElement>();

    const revealer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              for (const e of entries) {
                if (e.isIntersecting) {
                  e.target.classList.add("is-in");
                  revealer?.unobserve(e.target);
                }
              }
            },
            { rootMargin: "0px 0px -10% 0px", threshold: 0.15 },
          )
        : null;
    if (revealer) reveals.forEach((el) => revealer.observe(el));
    else reveals.forEach((el) => el.classList.add("is-in"));

    const watcher = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          if (e.isIntersecting) visible.add(el);
          else visible.delete(el);
        }
        schedule();
      },
      { rootMargin: "20% 0px 20% 0px" },
    );
    layers.forEach((el) => watcher.observe(el));

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const max = root.scrollHeight - vh;
      root.style.setProperty("--scroll", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
      if (!root.hasAttribute("data-motion")) return;
      for (const el of visible) {
        const box = (el.parentElement ?? el).getBoundingClientRect();
        const offset = box.top + box.height / 2 - vh / 2;
        const factor = Number(el.dataset.parallax) || 0.1;
        el.style.setProperty("--py", `${(-offset * factor).toFixed(1)}px`);
      }
    };
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      revealer?.disconnect();
      watcher.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return null;
}
