"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { useHydratedReducedMotion } from "@/components/motion/useHydratedReducedMotion";
import { useTranslations } from "next-intl";

const VIDEO_1080 = "/media/hero/bible-study-1080.mp4";
const VIDEO_720 = "/media/hero/bible-study-720.mp4";
const POSTER = "/media/hero/bible-study-poster.jpg";

/**
 * Full-bleed opening hero: a silent looping film of people studying the Bible
 * together ("People Having a Bible Study", Danik Prihodko, Pexels License).
 * The poster frame is the LCP image and shows at once; the video starts only
 * after hydration, and never for visitors who prefer reduced motion or have
 * data saving turned on — they keep the still frame.
 */
export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useHydratedReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const t = useTranslations("Hero");
  const tBrand = useTranslations("Brand");
  const [playVideo, setPlayVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    // Deferred so the decision is made after hydration, never during render.
    const id = window.setTimeout(() => setPlayVideo(!prefersReducedMotion && !saveData), 0);
    return () => window.clearTimeout(id);
  }, [prefersReducedMotion]);

  // Browsers only autoplay muted video, and React does not reliably set `muted`,
  // so mute, pick the size for this screen and start playback directly.
  useEffect(() => {
    const v = videoRef.current;
    if (!playVideo || !v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.src = window.matchMedia("(min-width: 768px)").matches ? VIDEO_1080 : VIDEO_720;
    void v.play().catch(() => {
      /* autoplay refused (e.g. low-power mode): the poster frame stays */
    });
  }, [playVideo]);

  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, prefersReducedMotion ? 0 : -60]);

  return (
    <div ref={ref} className="relative flex min-h-[100svh] items-end overflow-hidden bg-ink">
      <Image src={POSTER} alt={t("imageAlt")} fill priority sizes="100vw" className="object-cover" />
      {playVideo && (
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${videoReady ? "opacity-100" : "opacity-0"}`}
          muted
          loop
          playsInline
          preload="auto"
          poster={POSTER}
          onPlaying={() => setVideoReady(true)}
          aria-hidden="true"
          tabIndex={-1}
        />
      )}
      {/* Readability: darken only the lower and start edges, leave the faces clear. */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/10"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/20 to-transparent rtl:bg-gradient-to-l" aria-hidden="true" />

      <motion.div
        style={{ opacity, y: textY }}
        className="relative z-10 mx-auto w-full max-w-7xl px-6 pt-32 pb-[max(4rem,env(safe-area-inset-bottom))] text-paper sm:pb-24"
      >
        <h1 className="type-eyebrow text-sage">
          {tBrand("globalName")} <span aria-hidden="true">&middot;</span> {t("eyebrowSuffix")}
        </h1>
        <p className="type-hero mt-6 max-w-5xl">
          <span className="block text-balance">{t("titleLine1")}</span>
          <span className="block text-balance text-paper/75">{t("titleLine2")}</span>
        </p>
        <p className="type-lead mt-8 max-w-xl text-paper/85">
          {t("tagline1")} {t("tagline2")}
        </p>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
          <a
            href="#vision"
            className="rounded-full bg-emerald-bright px-8 py-3.5 text-center text-sm font-medium tracking-wide text-white transition-colors hover:bg-emerald"
          >
            {t("ctaVision")}
          </a>
          <Link
            href="/#join"
            className="rounded-full border border-paper/45 px-8 py-3.5 text-center text-sm tracking-wide text-paper transition-colors hover:border-paper hover:bg-paper/10"
          >
            {t("ctaExperience")}
          </Link>
        </div>

        <p className="mt-8 text-sm leading-relaxed text-paper/60">
          <span className="block">{t("understandLine1")}</span>
          <span className="block">{t("understandLine2")}</span>
        </p>
      </motion.div>
    </div>
  );
}
