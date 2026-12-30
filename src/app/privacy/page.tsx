import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo";
import Prose from "@/components/sections/Prose";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PrivacyPage");
  return pageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: "/privacy" });
}

export default async function PrivacyPage() {
  const t = await getTranslations("PrivacyPage");
  return (
    <div className="pt-24">
      <Prose headingAs="h1" eyebrow={t("eyebrow")} heading={t("heading")}>
        <p>{t("body")}</p>
      </Prose>
    </div>
  );
}
