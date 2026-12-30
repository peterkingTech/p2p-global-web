import Link from "next/link";
import { getTranslations } from "next-intl/server";
import FilmCard from "@/components/films/FilmCard";
import Reveal from "@/components/motion/Reveal";
import { NextArrow } from "@/components/ui/DirArrow";

/** The Movement Film (01), near the top of the page, with what it teaches and a way to the film list. */
export default async function MovementFilmFeature() {
  const t = await getTranslations("Films");
  const tTopic = await getTranslations("TopicFilms");
  const points = tTopic.raw("01.learn") as string[];

  return (
    <section id="film-01" className="bg-forest px-6 py-24 text-paper sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Reveal>
          <FilmCard id="01" variant="card" titleAs="p" />
        </Reveal>
        <Reveal delay={0.1}>
          <p className="type-eyebrow text-sage">{t("homeEyebrow")}</p>
          <h2 className="type-section mt-4">{t("homeHeading")}</h2>
          <p className="type-lead mt-6 text-paper/75">{t("homeBody")}</p>
          <p className="type-eyebrow mt-8 text-sage">{tTopic("learnHeading")}</p>
          <ul className="mt-4 space-y-3">
            {points.map((p) => (
              <li key={p} className="flex gap-3 leading-relaxed text-paper/85">
                <span className="mt-0.5 shrink-0 text-gold" aria-hidden="true">
                  <NextArrow />
                </span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/#films"
            className="mt-10 inline-block rounded-full border border-paper/45 px-7 py-3.5 text-sm tracking-wide text-paper transition-colors hover:border-paper hover:bg-paper/10"
          >
            {t("homeCta")} <NextArrow />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
