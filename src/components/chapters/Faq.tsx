// Chapter of the one-page site (was /faq); anchor: /#faq
import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import Faq from "@/components/sections/Faq";

export default async function FaqChapter() {
  const t = await getTranslations("FaqPage");
  return (
    <>
      <PageHero id="faq" eyebrow={t("heroEyebrow")} title={t("heroTitle")} />
      <Faq scope="all" showHeading={false} />
    </>
  );
}
