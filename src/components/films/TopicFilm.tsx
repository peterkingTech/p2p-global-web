import Link from "next/link";
import { getTranslations } from "next-intl/server";
import FilmCard from "@/components/films/FilmCard";
import Reveal from "@/components/motion/Reveal";
import { NextArrow } from "@/components/ui/DirArrow";
import { films, type FilmId } from "@/content/films";

/**
 * A topic page's featured film: the film large, then what visitors will
 * learn from it and one relevant action. Text lives in TopicFilms.<id>.
 */
export default async function TopicFilm({ id, actionHref }: { id: FilmId; actionHref: string }) {
  const t = await getTranslations("TopicFilms");
  const tFilms = await getTranslations("Films");
  const points = t.raw(`${id}.learn`) as string[];

  return (
    <section id={`film-${id}`} className="bg-ink px-6 pt-4 pb-20 text-paper sm:pb-24">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
        <Reveal>
          <FilmCard id={id} variant="poster" priority />
        </Reveal>
        <Reveal delay={0.1}>
          <p className="type-eyebrow text-gold">
            {t("filmEyebrow")} <span aria-hidden="true">&middot;</span> {films[id].duration}
          </p>
          <h2 lang="en" dir="ltr" className="type-card mt-3 text-paper">
            {tFilms(`items.${id}.title`)}
          </h2>
          <p className="type-eyebrow mt-8 text-sage">{t("learnHeading")}</p>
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
            href={actionHref}
            className="mt-8 inline-block rounded-full bg-emerald-bright px-7 py-3.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-emerald"
          >
            {t(`${id}.action`)} <NextArrow />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
