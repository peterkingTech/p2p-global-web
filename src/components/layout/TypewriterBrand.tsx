"use client";

import { useEffect, useState } from "react";
import { useHydratedReducedMotion } from "@/components/motion/useHydratedReducedMotion";
import { useTranslations } from "next-intl";

// Slower, calmer typing (owner 2026-12-26), no blinking bar.
const TYPE_MS = 120;
const DELETE_MS = 70;
const HOLD_MS = 3000;
const RESTART_MS = 900;

/** Continuously typing/deleting cinematic brand line. Static text when reduced motion is preferred. */
export default function TypewriterBrand({ className = "" }: { className?: string }) {
  const prefersReducedMotion = useHydratedReducedMotion();
  const [display, setDisplay] = useState("");
  const t = useTranslations("Brand");
  const fullText = t("navName"); // navbar uses the short name (owner 2026-12-24); the footer keeps fullName

  useEffect(() => {
    if (prefersReducedMotion) return;
    let i = 0;
    let deleting = false;
    let timeout: ReturnType<typeof setTimeout>;

    const tick = () => {
      setDisplay(fullText.slice(0, i));
      if (!deleting) {
        if (i < fullText.length) {
          i++;
          timeout = setTimeout(tick, TYPE_MS);
        } else {
          timeout = setTimeout(() => {
            deleting = true;
            tick();
          }, HOLD_MS);
        }
      } else {
        if (i > 0) {
          i--;
          timeout = setTimeout(tick, DELETE_MS);
        } else {
          deleting = false;
          timeout = setTimeout(tick, RESTART_MS);
        }
      }
    };

    timeout = setTimeout(tick, 400);
    return () => clearTimeout(timeout);
  }, [prefersReducedMotion, fullText]);

  return (
    <span className={`font-display tracking-[0.08em] whitespace-nowrap ${className}`}>
      {prefersReducedMotion ? fullText : display}
    </span>
  );
}
