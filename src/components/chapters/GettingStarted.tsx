// Chapter of the one-page site (was /how-it-works/getting-started); anchor: /#getting-started
import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import Prose from "@/components/sections/Prose";
import Reveal from "@/components/motion/Reveal";
import { gettingStartedStepKeys, gettingStartedStepNumbers } from "@/content/copy";
import TopicFilm from "@/components/films/TopicFilm";

export default async function GettingStartedChapter() {
  const t = await getTranslations("GettingStartedPage");
  const tSteps = await getTranslations("GettingStartedSteps");

  return (
    <>
      <PageHero id="getting-started" eyebrow={t("heroEyebrow")} title={t("heroTitle")} subtitle={t("heroSubtitle")} />

      <TopicFilm id="03" actionHref="/#join" />

      <section className="bg-paper py-24 text-ink">
        <div className="mx-auto max-w-2xl px-6">
          <ol className="flex flex-col gap-10">
            {gettingStartedStepKeys.map((key) => (
              <li key={key}>
                <Reveal className="flex gap-6">
                  <span className="w-10 shrink-0 font-display text-3xl text-ink/30">{gettingStartedStepNumbers[key]}</span>
                  <div className="border-s border-ink/10 ps-6">
                    <h2 className="text-lg font-medium">{tSteps(`${key}.title`)}</h2>
                    <p className="mt-2 leading-relaxed text-ink/70">{tSteps(`${key}.body`)}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The complete App Manual (film 12): every part of the app, step by step. */}
      <TopicFilm id="12" actionHref="/#join" />

      <Prose eyebrow={t("proseEyebrow")} heading={t("proseHeading")} tone="dark">
        <p>{t("proseBody")}</p>
      </Prose>
    </>
  );
}
