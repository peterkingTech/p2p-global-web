// Chapter of the one-page site (was /gifts); anchor: /#gifts
import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import Prose from "@/components/sections/Prose";
import Quote from "@/components/sections/Quote";
import BodyOfChristEngine from "@/components/sections/BodyOfChristEngine";
import KingdomServiceNetwork from "@/components/sections/KingdomServiceNetwork";

export default async function GiftsChapter() {
  const t = await getTranslations("GiftsPage");
  const tScripture = await getTranslations("Scripture.gifts");

  return (
    <>
      <PageHero id="gifts" eyebrow={t("heroEyebrow")} title={t("heroTitle")} subtitle={t("heroSubtitle")} mediaKey="missions" imageAlt={t("heroImageAlt")} />

      <Prose eyebrow={t("prose1Eyebrow")} heading={t("prose1Heading")}>
        <Quote reference={tScripture("reference")} text={tScripture("text")} />
        <p>{t("prose1Body1")}</p>
        <p>{t("prose1Body2")}</p>
      </Prose>

      <BodyOfChristEngine />
      <KingdomServiceNetwork />

      <Prose eyebrow={t("prose2Eyebrow")} heading={t("prose2Heading")} tone="dark">
        <p>{t.rich("prose2Body", { strong: (chunks) => <strong>{chunks}</strong> })}</p>
      </Prose>
    </>
  );
}
