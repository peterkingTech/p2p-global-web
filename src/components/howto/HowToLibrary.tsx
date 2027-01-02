"use client";

// "How do I…?" — the same short task clips as the app's How do I…? screen (2027-01-02). The list is
// src/content/howto-clips.json, a copy of the app API's data/how-to/clips.txt (scripts/build-how-to.mjs in the app
// repo); clips, covers and captions play from the film storage (R2) under howto/<lang>/<id>. English only for now.
// Deep link: /#how-to-<slug> opens that clip. No viewing statistics are sent.

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import catalogue from "@/content/howto-clips.json";

type Clip = { id: string; slug: string; section: string; title: string; intro: string; steps: string[]; tip: string | null; seconds: number };
const data = catalogue as { mediaPath: string; sections: { key: string; title: string }[]; clips: Clip[] };
const BASE = (process.env.NEXT_PUBLIC_HOWTO_BASE_URL || "https://pub-b1d05389e5c341eca2e19c82a428ac51.r2.dev").replace(/\/$/, "");
const media = (c: Clip, ext: "mp4" | "jpg" | "vtt") => `${BASE}/${data.mediaPath}/en/${c.id}.${ext}`;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const matches = (c: Clip, q: string) => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = [c.title, c.intro, ...c.steps, c.tip ?? ""].join(" ").toLowerCase();
  return words.every((w) => hay.includes(w));
};

export default function HowToLibrary() {
  const t = useTranslations("HowTo");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Clip | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const shown = useMemo(() => data.clips.filter((c) => matches(c, query)), [query]);

  // /#how-to-<slug> opens a clip
  useEffect(() => {
    const fromHash = () => {
      const m = window.location.hash.match(/^#how-to-([a-z0-9-]+)$/);
      const c = m ? data.clips.find((x) => x.slug === m[1]) : undefined;
      if (c) { setOpen(c); document.getElementById("how-to")?.scrollIntoView(); }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; };
  }, [open]);

  return (
    <section id="how-to" aria-labelledby="how-to-heading" className="bg-paper px-6 py-20 text-ink sm:py-24">
      <div className="mx-auto max-w-6xl">
        <p className="type-eyebrow text-emerald">{t("eyebrow")}</p>
        <h2 id="how-to-heading" className="type-section mt-4 max-w-2xl">{t("heading")}</h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-ink/75">{t("lead", { count: data.clips.length })}</p>

        <label className="mt-8 flex max-w-xl items-center gap-3 rounded-xl border border-paper-dim bg-white px-4 py-3 focus-within:ring-2 focus-within:ring-emerald-bright">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-sage-dark" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <span className="sr-only">{t("searchLabel")}</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("searchPlaceholder")}
            className="w-full bg-transparent text-base outline-none placeholder:text-sage-dark" />
        </label>

        {shown.length === 0 ? <p className="mt-10 text-sage-dark">{t("none")}</p> : null}
        {data.sections.map((s) => {
          const clips = shown.filter((c) => c.section === s.key);
          if (!clips.length) return null;
          return (
            <div key={s.key} className="mt-12">
              <h3 className="type-eyebrow text-sage-dark">{t(`sections.${s.key}`)}</h3>
              <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {clips.map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => setOpen(c)} lang="en"
                      className="group block w-full overflow-hidden rounded-2xl border border-paper-dim bg-white text-left transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-emerald-bright">
                      <span className="relative block aspect-video bg-ink">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={media(c, "jpg")} alt="" loading="lazy" className="h-full w-full object-cover" />
                        <span className="absolute right-2 bottom-2 rounded-md bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">{clock(c.seconds)}</span>
                      </span>
                      <span className="block p-4">
                        <span className="block font-semibold">{c.title}</span>
                        <span className="mt-1 block text-sm text-sage-dark">{t("steps", { count: c.steps.length })}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {open && typeof document !== "undefined" ? createPortal(
        <div role="dialog" aria-modal="true" aria-labelledby="how-to-open-title" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setOpen(null); }}>
          <div className="max-h-full w-full max-w-5xl overflow-y-auto rounded-2xl bg-ink text-paper" lang="en">
            <div className="flex items-center justify-between gap-4 px-5 pt-4">
              <h3 id="how-to-open-title" className="type-card text-paper">{open.title}</h3>
              <button ref={closeRef} type="button" onClick={() => setOpen(null)} aria-label={t("close")}
                className="rounded-full p-2 text-paper/80 hover:bg-white/10 hover:text-paper focus-visible:outline-2 focus-visible:outline-sky">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <div className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <video key={open.id} src={media(open, "mp4")} poster={media(open, "jpg")} controls autoPlay playsInline crossOrigin="anonymous"
                className="aspect-video w-full rounded-xl bg-black">
                <track kind="captions" srcLang="en" label="English" src={media(open, "vtt")} />
              </video>
              <div>
                <p className="text-paper/80">{open.intro}</p>
                <ol className="mt-4 space-y-3">
                  {open.steps.map((s, i) => (
                    <li key={i} className="flex gap-3 leading-relaxed">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-bright text-xs font-bold text-white">{i + 1}</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
                {open.tip ? <p className="mt-5 rounded-xl bg-surface p-4 text-paper/90"><span className="font-semibold text-gold">{t("tip")} </span>{open.tip}</p> : null}
              </div>
            </div>
          </div>
        </div>,
        document.body,
      ) : null}
    </section>
  );
}
