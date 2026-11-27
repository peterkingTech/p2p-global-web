import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import FilmCard from "@/components/films/FilmCard";
import Reveal from "@/components/motion/Reveal";
import { pageMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { films, filmGroups, filmPoster, filmSrc, type FilmId } from "@/content/films";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Films");
  return pageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: "/films" });
}

const abs = (p: string) => (p.startsWith("http") ? p : `${siteUrl}${p}`);

export default async function FilmsPage() {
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
      <PageHero eyebrow={t("heroEyebrow")} title={t("heroTitle")} subtitle={t("heroSubtitle")} />

      {/* Featured: The Movement Film */}
      <section className="bg-ink px-6 pt-4 pb-20 text-paper">
        <div className="mx-auto max-w-6xl">
          <p className="type-eyebrow mb-5 text-gold">{t("featuredEyebrow")}</p>
          <Reveal>
            <FilmCard id="01" variant="feature" priority />
          </Reveal>
        </div>
      </section>

      {filmGroups.map((group, gi) => {
        const ids = group.ids.filter((id) => id !== "01");
        const dark = gi % 2 === 1;
        return (
          <section key={group.key} className={dark ? "bg-forest px-6 py-20 text-paper" : "bg-paper px-6 py-20 text-ink"}>
            <div className="mx-auto max-w-6xl">
              <Reveal>
                <p className={`type-eyebrow ${dark ? "text-sage" : "text-emerald"}`}>{t("groupEyebrow", { n: gi + 1 })}</p>
                <h2 className="type-section mt-3">{t(`groups.${group.key}`)}</h2>
              </Reveal>
              <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {ids.map((id, i) => (
                  <Reveal key={id} delay={i * 0.05}>
                    <FilmCard id={id} tone={dark ? "dark" : "light"} />
                  </Reveal>
                ))}
              </div>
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
