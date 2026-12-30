"use client";

import { motion } from "framer-motion";
import { useHydratedReducedMotion } from "@/components/motion/useHydratedReducedMotion";

type Props = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  /** "li" when the revealed item is a list entry (a <ul> may only hold <li> children). */
  as?: "div" | "section" | "li";
};

/** Fades/slides content in as it enters the viewport; collapses to a plain
 * fade when the visitor prefers reduced motion. */
export default function Reveal({ children, className = "", delay = 0, y = 24, as = "div" }: Props) {
  const prefersReducedMotion = useHydratedReducedMotion();
  const Motion = as === "li" ? motion.li : as === "section" ? motion.section : motion.div;

  return (
    <Motion
      className={className}
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
      transition={{ duration: prefersReducedMotion ? 0.2 : 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Motion>
  );
}
