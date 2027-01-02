// Chapter of the one-page site (was /how-it-works/getting-started); anchor: /#getting-started
import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import Prose from "@/components/sections/Prose";
import PinnedSteps from "@/components/motion/PinnedSteps";
import WordRise from "@/components/motion/WordRise";
import { gettingStartedStepKeys, gettingStartedStepNumbers } from "@/content/copy";
import TopicFilm from "@/components/films/TopicFilm";
import HowToLibrary from "@/components/howto/HowToLibrary";

export default async function GettingStartedChapter() {
  const t = await getTranslations("GettingStartedPage");
  const tSteps = await getTranslations("GettingStartedSteps");

  return (
    <>
      <PageHero id="getting-started" eyebrow={t("heroEyebrow")} title={t("heroTitle")} subtitle={t("heroSubtitle")} />

      <TopicFilm id="03" actionHref="/#join" />

      {/* The four first steps: a pinned sideways timeline on computers, a plain list on phones. */}
      <section aria-labelledby="getting-started-steps" className="bg-paper text-ink">
        <PinnedSteps
          steps={gettingStartedStepKeys.map((key) => ({
            n: gettingStartedStepNumbers[key],
            title: tSteps(`${key}.title`),
            body: tSteps(`${key}.body`),
          }))}
        >
          <div className="mx-auto w-full max-w-6xl px-6 pt-24 lg:pt-0">
            <p className="type-eyebrow text-emerald">{t("heroEyebrow")}</p>
            <h3 id="getting-started-steps" className="type-section mt-4 max-w-2xl">
              <WordRise text={t("heroSubtitle")} />
            </h3>
          </div>
        </PinnedSteps>
        <div className="h-24 lg:h-0" aria-hidden="true" />
      </section>

      {/* The short How-To guides (film 13) lead; the complete App Manual (film 12, 32 min) is the option below it. */}
      <TopicFilm id="13" actionHref="/#join" also="12" />

      {/* The same short task clips as the app's "How do I…?" screen (2027-01-02). */}
      <HowToLibrary />

      <Prose eyebrow={t("proseEyebrow")} heading={t("proseHeading")} tone="dark">
        <p>{t("proseBody")}</p>
      </Prose>
    </>
  );
}
