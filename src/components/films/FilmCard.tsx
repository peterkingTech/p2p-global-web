"use client";

import { useState } from "react";
import { preconnect } from "react-dom";
import FilmPlayer from "@/components/films/FilmPlayer";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { FILMS_MEDIA_URL, warmFilms } from "@/lib/films/api";
import { films, filmPoster, type FilmId } from "@/content/films";

type Props = {
  id: FilmId;
  /** "feature": large cinematic card; "card": library grid card; "inline": compact spotlight;
   * "poster": the poster and player only (the surrounding layout supplies the text);
   * "button": a small "Watch the film" button for a sub-topic inside a section. */
  variant?: "feature" | "card" | "inline" | "poster" | "button";
  tone?: "dark" | "light";
  priority?: boolean;
  /** The film title's element: "h3" (default) under a section heading; "p" where the card comes before the
   * section's own h2 in reading order (otherwise the heading levels run backwards). */
  titleAs?: "h3" | "p";
};

function PlayIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}

/**
 * A film poster (or watch button) that opens the shared FilmPlayer. Nothing
 * loads until the visitor presses play.
 */
export default function FilmCard({ id, variant = "card", tone = "dark", priority = false, titleAs = "h3" }: Props) {
  const Title = titleAs;
  const t = useTranslations("Films");
  const f = films[id];
  const title = t(`items.${id}.title`);
  const description = t(`items.${id}.description`);
  const dark = tone === "dark";

  const locale = useLocale();
  // open the connection to the film storage early, and fetch the film list as soon as a card is approached
  if (FILMS_MEDIA_URL) preconnect(FILMS_MEDIA_URL, { crossOrigin: "anonymous" });
  const warm = () => warmFilms(locale);

  const [playing, setPlaying] = useState(false);
  const open = () => setPlaying(true);

  const poster = (
    <button
      type="button"
      onClick={open}
      onPointerEnter={warm}
      onFocus={warm}
      onTouchStart={warm}
      aria-label={t("playLabel", { title })}
      className="group relative block aspect-video w-full overflow-hidden rounded-2xl bg-forest"
    >
      <Image
        src={filmPoster(id)}
        alt=""
        fill
        priority={priority}
        sizes={variant === "feature" || variant === "poster" ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" aria-hidden="true" />
      <span
        className={`absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-paper/90 text-ink shadow-xl transition-transform group-hover:scale-110 ${
          variant === "feature" || variant === "poster" ? "h-20 w-20" : "h-14 w-14"
        }`}
        aria-hidden="true"
      >
        <PlayIcon className={variant === "feature" || variant === "poster" ? "h-8 w-8 translate-x-0.5" : "h-6 w-6 translate-x-0.5"} />
      </span>
      <span className="absolute end-3 bottom-3 rounded-md bg-ink/80 px-2 py-0.5 text-xs font-medium text-paper tabular-nums">
        {f.duration}
      </span>
    </button>
  );

  // The one shared player for the whole website (language pill, voices, subtitles, speed, full screen).
  const player = playing ? <FilmPlayer id={id} fallbackTitle={title} onClose={() => setPlaying(false)} /> : null;

  if (variant === "button") {
    return (
      <>
        <button
          type="button"
          onClick={open}
          onPointerEnter={warm}
          onFocus={warm}
          onTouchStart={warm}
          aria-label={t("playLabel", { title })}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
            dark ? "border-paper/30 text-paper hover:border-paper hover:bg-paper/10" : "border-ink/25 text-ink hover:border-ink"
          }`}
        >
          <PlayIcon className="h-4 w-4" />
          {t("watch", { duration: f.duration })}
        </button>
        {player}
      </>
    );
  }

  if (variant === "poster") {
    return (
      <div>
        {poster}
        {player}
      </div>
    );
  }

  if (variant === "inline") {
    return (
      <div className={`grid items-center gap-6 rounded-2xl p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:p-5 ${dark ? "bg-surface text-paper" : "border border-ink/10 bg-white text-ink"}`}>
        {poster}
        <div className="pe-2">
          <p className={`type-eyebrow ${dark ? "text-sage" : "text-emerald"}`}>{t("filmLabel")}</p>
          <h3 lang="en" dir="ltr" className="type-card mt-2">
            {title}
          </h3>
          <p className={`mt-2 text-sm leading-relaxed ${dark ? "text-paper/70" : "text-ink/65"}`}>{description}</p>
          <button
            type="button"
            onClick={open}
            onPointerEnter={warm}
            onFocus={warm}
            onTouchStart={warm}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-bright px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald"
          >
            <PlayIcon className="h-4 w-4" />
            {t("watch", { duration: f.duration })}
          </button>
        </div>
        {player}
      </div>
    );
  }

  return (
    <div className={dark ? "text-paper" : "text-ink"}>
      {poster}
      <div className={variant === "feature" ? "mt-6" : "mt-4"}>
        <Title lang="en" dir="ltr" className={variant === "feature" ? "type-section" : "type-card"}>
          {title}
        </Title>
        <p className={`mt-2 leading-relaxed ${variant === "feature" ? "type-lead" : "text-sm"} ${dark ? "text-paper/70" : "text-ink/65"}`}>
          {description}
        </p>
      </div>
      {player}
    </div>
  );
}
