"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * "You are here" for the one-page site: of the given chapter anchors (in page order), the last one whose top has
 * passed 35% of the viewport height. Null above the first chapter and on every page other than the home page.
 * Measured on scroll and resize, at most once per animation frame.
 */
export function useCurrentChapter(ids: readonly string[]): string | null {
  const pathname = usePathname();
  const [current, setCurrent] = useState<string | null>(null);
  const key = ids.join(",");

  useEffect(() => {
    if (pathname !== "/") return;
    const list = key.split(",");
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let found: string | null = null;
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) found = id;
      }
      setCurrent(found);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname, key]);

  return pathname === "/" ? current : null;
}
