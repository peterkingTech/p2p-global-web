import CinematicMedia from "@/components/media/CinematicMedia";
import Reveal from "@/components/motion/Reveal";
import ScrollWords from "@/components/motion/ScrollWords";
import FilmCard from "@/components/films/FilmCard";
import type { FilmId } from "@/content/films";

type Props = {
  eyebrow: string;
  reference: string;
  text: string;
  mediaKey: string;
  footer?: string;
  reverse?: boolean;
  tone?: "ink" | "forest";
  /** Film for this topic: shown in place of the picture, playable. */
  filmId?: FilmId;
};

/** A Scripture moment: image beside the verse — never text over the image. */
export default function ScriptureFull({ eyebrow, reference, text, mediaKey, footer, reverse = false, tone = "ink", filmId }: Props) {
  return (
    <section id={filmId ? `film-${filmId}` : undefined} className={`${tone === "forest" ? "bg-forest" : "bg-ink"} py-24 sm:py-32`}>
      <div className={`mx-auto flex max-w-6xl flex-col items-center gap-12 px-6 md:gap-20 ${reverse ? "md:flex-row-reverse" : "md:flex-row"}`}>
        {filmId ? (
          <Reveal className="w-full shrink-0 md:w-[52%]">
            <FilmCard id={filmId} variant="poster" tone="dark" />
          </Reveal>
        ) : (
          <div data-reveal="wipe" className="relative aspect-square w-full shrink-0 overflow-hidden rounded-2xl md:w-[46%]">
            <div className="absolute inset-0">
              <CinematicMedia mediaKey={mediaKey} grain={false} parallax={0.1} sizes="(min-width: 768px) 46vw, 100vw" />
            </div>
          </div>
        )}

        <Reveal delay={0.1} className="md:flex-1">
          <p className="type-eyebrow text-sage">{eyebrow}</p>
          <blockquote className="type-scripture mt-6 text-3xl text-paper sm:text-4xl lg:text-[2.75rem]">
            <ScrollWords text={`\u201C${text}\u201D`} />
          </blockquote>
          <p className="type-eyebrow mt-6 text-gold">{reference}</p>
          {footer && <p className="type-lead mt-10 max-w-xl border-t border-paper/15 pt-8 text-paper/80">{footer}</p>}

        </Reveal>
      </div>
    </section>
  );
}
