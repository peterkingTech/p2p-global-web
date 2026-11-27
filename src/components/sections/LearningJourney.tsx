import Link from "next/link";
import { getTranslations } from "next-intl/server";
import FilmCard from "@/components/films/FilmCard";
import Reveal from "@/components/motion/Reveal";
import { NextArrow } from "@/components/ui/DirArrow";
import { learningJourneyItems } from "@/content/copy";

/**
 * Scripture & learning. One image only — the open Bible, because Scripture
 * leads — and the learning experiences set as an editorial list beside it.
 */
export default async function LearningJourney() {
  const t = await getTranslations("LearningJourney");
  const [lead, ...rest] = learningJourneyItems;

  return (
    <section className="bg-ink py-28 text-paper">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal className="max-w-2xl">
          <p className="type-eyebrow text-sage">{t("eyebrow")}</p>
          <h2 className="type-section mt-4">{t("heading")}</h2>
          <p className="type-lead mt-6 text-paper/75">{t("body")}</p>
        </Reveal>

        {/* The Learning film introduces the whole section. */}
        <Reveal className="mt-12">
          <FilmCard id="07" variant="inline" tone="dark" />
        </Reveal>

        <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-16">
          {/* The Bible: its own film in place of a photograph. */}
          <Reveal>
            <FilmCard id="06" variant="poster" tone="dark" />
            <h3 className="type-card mt-8">{t(`items.${lead.key}.title`)}</h3>
            <p className="mt-3 max-w-lg leading-relaxed text-paper/75">{t(`items.${lead.key}.body`)}</p>
            <Link href={lead.href} className="type-eyebrow mt-6 inline-block text-sage transition-colors hover:text-paper">
              {t("ctaBible")} <NextArrow />
            </Link>
          </Reveal>

          <ul className="flex flex-col justify-center divide-y divide-paper/10 border-y border-paper/10">
            {rest.map((item, i) => (
              <li key={item.key}>
                <Reveal delay={i * 0.06} className="py-8">
                  <Link href={item.href} className="group flex items-start justify-between gap-6">
                    <div>
                      <h3 className="type-card">{t(`items.${item.key}.title`)}</h3>
                      <p className="mt-3 leading-relaxed text-paper/70">{t(`items.${item.key}.body`)}</p>
                    </div>
                    <span className="mt-2 shrink-0 text-sage transition-colors group-hover:text-paper">
                      <NextArrow />
                    </span>
                  </Link>
                  {item.key === "kingdomSchool" && (
                    <div className="mt-5">
                      <FilmCard id="10" variant="button" tone="dark" />
                    </div>
                  )}
                </Reveal>
              </li>
            ))}
          </ul>
        </div>

        <Reveal className="mt-16">
          <Link
            href="/how-it-works/kingdom-school"
            className="inline-block rounded-full bg-emerald-bright px-8 py-3.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-emerald"
          >
            {t("ctaLearning")} <NextArrow />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
