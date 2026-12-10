// Chapter of the one-page site (was /films); anchor: /#films
import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import Reveal from "@/components/motion/Reveal";
import { siteUrl } from "@/lib/site";
import { films, filmGroups, filmPoster, filmSrc, type FilmId } from "@/content/films";

const abs = (p: string) => (p.startsWith("http") ? p : `${siteUrl}${p}`);

export default async function FilmsChapter() {
  const t = await getTranslations("Films");
  const all = Object.keys(films) as FilmId[];

  // Structured data so search engines can show the films as videos.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": all.map((id) => ({
      "@type": "VideoObject",
      name: t(`items.${id}.title`),
      description: t(`items.${id}.description`),
      thumbnailUrl: abs(filmPoster(id)),
      contentUrl: abs(filmSrc(id)),
      duration: films[id].isoDuration,
      uploadDate: "2026-11-26",
      inLanguage: "en",
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero id="films" eyebrow={t("heroEyebrow")} title={t("heroTitle")} subtitle={t("heroSubtitle")} />

      {/* The film list: every film once, by part. Each film plays in its own topic on this page, so a row jumps there
          instead of repeating the video. */}
      {filmGroups.map((group, gi) => {
        const dark = gi % 2 === 1;
        return (
          <section key={group.key} className={dark ? "bg-forest px-6 py-16 text-paper" : "bg-paper px-6 py-16 text-ink"}>
            <div className="mx-auto max-w-4xl">
              <Reveal>
                <p className={`type-eyebrow ${dark ? "text-sage" : "text-emerald"}`}>{t("groupEyebrow", { n: gi + 1 })}</p>
                <h2 className="type-section mt-3">{t(`groups.${group.key}`)}</h2>
              </Reveal>
              <ol className={`mt-8 divide-y border-y ${dark ? "divide-paper/10 border-paper/10" : "divide-ink/10 border-ink/10"}`}>
                {group.ids.map((id, i) => (
                  <li key={id}>
                    <Reveal delay={i * 0.04}>
                      <a href={`/#film-${id}`} className="group grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 py-6 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:items-center sm:gap-6">
                        <span className={`font-display text-2xl tabular-nums ${dark ? "text-paper/35" : "text-ink/30"}`}>{id}</span>
                        <span>
                          {id === "01" && <span className="type-eyebrow mb-1 block text-gold">{t("featuredEyebrow")}</span>}
                          <span lang="en" dir="ltr" className="type-card block">{t(`items.${id}.title`)}</span>
                          <span className={`mt-2 block leading-relaxed ${dark ? "text-paper/70" : "text-ink/65"}`}>{t(`items.${id}.description`)}</span>
                        </span>
                        <span
                          className={`col-start-2 inline-flex items-center gap-2 justify-self-start rounded-full border px-4 py-2 text-sm font-medium transition-colors sm:col-start-3 ${
                            dark ? "border-paper/30 group-hover:border-paper group-hover:bg-paper/10" : "border-ink/25 group-hover:border-ink"
                          }`}
                        >
                          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                            <path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z" />
                          </svg>
                          {t("watch", { duration: films[id].duration })}
                        </span>
                      </a>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      })}

      <section className="bg-ink px-6 py-16 text-center text-paper">
        <p className="mx-auto max-w-2xl text-sm leading-relaxed text-paper/60">{t("languageNote")}</p>
      </section>
    </>
  );
}
