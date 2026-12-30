import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo";
import Prose from "@/components/sections/Prose";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("TermsPage");
  return pageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: "/terms" });
}

export default async function TermsPage() {
  const t = await getTranslations("TermsPage");
  return (
    <div className="pt-24">
      <Prose headingAs="h1" eyebrow={t("eyebrow")} heading={t("heading")}>
        <p>{t("body")}</p>
      </Prose>
    </div>
  );
}
