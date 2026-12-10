// Chapter of the one-page site (was /vision); anchor: /#vision
import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import Prose from "@/components/sections/Prose";
import Quote from "@/components/sections/Quote";
import SeedToNations from "@/components/sections/SeedToNations";
import FilmSection from "@/components/films/FilmSection";
import TopicFilm from "@/components/films/TopicFilm";

export default async function VisionChapter() {
  const t = await getTranslations("VisionPage");
  const tScripture = await getTranslations("Scripture.vision");

  return (
    <>
      <PageHero id="vision" eyebrow={t("heroEyebrow")} title={t("heroTitle")} subtitle={t("heroSubtitle")} mediaKey="seedEarth" imageAlt={t("heroImageAlt")} />

      <TopicFilm id="01" actionHref="/#films" />

      <Prose eyebrow={t("prose1Eyebrow")} heading={t("prose1Heading")}>
        <Quote reference={tScripture("reference")} text={tScripture("text")} />
        <p>{t("prose1Body1")}</p>
        <p>{t("prose1Body2")}</p>
      </Prose>

      <FilmSection ids={["02"]} />

      <SeedToNations />

      <Prose eyebrow={t("prose2Eyebrow")} heading={t("prose2Heading")} tone="dark">
        <p>{t("prose2Body")}</p>
      </Prose>
    </>
  );
}
