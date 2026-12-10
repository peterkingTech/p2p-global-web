// Chapter of the one-page site (was /how-it-works/grain); anchor: /#grain
import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import Prose from "@/components/sections/Prose";

export default async function GrainChapter() {
  const t = await getTranslations("GrainPage");
  return (
    <>
      <PageHero id="grain" eyebrow={t("heroEyebrow")} title={t("heroTitle")} subtitle={t("heroSubtitle")} />

      <Prose eyebrow={t("prose1Eyebrow")} heading={t("prose1Heading")}>
        <p>{t("prose1Body1")}</p>
        <p>{t("prose1Body2")}</p>
      </Prose>
    </>
  );
}
