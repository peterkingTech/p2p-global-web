import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import Prose from "@/components/sections/Prose";
import Reveal from "@/components/motion/Reveal";
import TopicFilm from "@/components/films/TopicFilm";
import { pageMetadata } from "@/lib/seo";
import { coreFoundationCourses, coreFoundationLessonsDisplay } from "@/content/copy";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("KingdomSchoolPage");
  return pageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: "/how-it-works/kingdom-school" });
}

/** Kingdom School: structured Kingdom education. How learning works overall is on /how-it-works/learning. */
export default async function KingdomSchoolPage() {
  const t = await getTranslations("KingdomSchoolPage");
  const tTopics = await getTranslations("HowItWorksTopics");
  const tFooter = await getTranslations("Footer");

  const next = [
    { label: tTopics("learning.title"), href: "/how-it-works/learning" },
    { label: tTopics("bible.title"), href: "/how-it-works/bible" },
    { label: tFooter("kingdomStories"), href: "/kingdom-stories" },
    { label: tTopics("livingTree.title"), href: "/how-it-works/living-tree" },
  ];

  return (
    <>
      <PageHero eyebrow={t("heroEyebrow")} title={t("heroTitle")} subtitle={t("heroSubtitle")} />

      <TopicFilm id="10" actionHref="/how-it-works/learning" />

      <Prose eyebrow={t("introEyebrow")} heading={t("introHeading")}>
        <p>{t("introBody")}</p>
      </Prose>

      {/* Core Foundations */}
      <section className="bg-ink py-28 text-paper">
        <div className="mx-auto grid max-w-5xl items-center gap-12 px-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Reveal>
            <p className="type-eyebrow text-sage">{t("foundationsEyebrow")}</p>
            <p className="font-display mt-6 text-[7rem] leading-none tracking-tight sm:text-[9rem]">{coreFoundationLessonsDisplay}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="type-section">{t("foundationsHeading")}</h2>
            <div className="mt-6 space-y-5 text-lg leading-relaxed text-paper/75">
              <p>{t("foundationsBody1")}</p>
              <p>{t("foundationsBody2")}</p>
            </div>
            <p className="type-eyebrow mt-10 text-sage">{t("coursesLabel")}</p>
            <dl className="mt-4 divide-y divide-paper/10 border-y border-paper/10">
              {coreFoundationCourses.map((course) => (
                <div key={course.key} className="flex items-baseline justify-between gap-6 py-4">
                  <dt className="text-paper">{t(`courses.${course.key}`)}</dt>
                  <dd className="shrink-0 text-paper/70">{t("lessonsCount", { count: course.lessons })}</dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-6 py-4">
                <dt className="font-medium text-paper">{t("totalLabel")}</dt>
                <dd className="shrink-0 font-display text-lg text-gold">{t("totalValue")}</dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </section>

      <section className="bg-paper px-6 py-20 text-center text-ink">
        <Reveal>
          <p className="mb-8 type-eyebrow text-emerald">{t("continueEyebrow")}</p>
          <div className="flex flex-wrap justify-center gap-3">
            {next.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full border border-ink/20 px-5 py-2.5 text-sm text-ink/80 transition hover:border-ink hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </Reveal>
      </section>
    </>
  );
}
