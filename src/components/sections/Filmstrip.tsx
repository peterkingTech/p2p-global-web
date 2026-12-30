import Link from "next/link";
import CinematicMedia from "@/components/media/CinematicMedia";
import Reveal from "@/components/motion/Reveal";
import { NextArrow } from "@/components/ui/DirArrow";

export type FilmstripItem = {
  mediaKey: string;
  icon?: string;
  title: string;
  body: string;
  href?: string;
  /** Translated "Read the story" label, shown only when `href` is set. */
  readMore?: string;
};

type Props = {
  items: readonly FilmstripItem[];
  ariaLabel: string;
};

/** Horizontal, snap-scrolling gallery — used for editorial category discovery. */
export default function Filmstrip({ items, ariaLabel }: Props) {
  return (
    <Reveal>
      <div
        role="group"
        aria-label={ariaLabel}
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-6 [scrollbar-width:thin] sm:px-[max(1.5rem,calc((100vw-72rem)/2))]"
      >
        {items.map((item) => {
          const className = "relative h-[380px] w-[75vw] shrink-0 snap-start overflow-hidden rounded-lg sm:w-[320px]";
          const content = (
            <>
              <CinematicMedia mediaKey={item.mediaKey} grain={false} vignette={false} sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw" />
              {/* Readability: a firm forest gradient under the text, photo clear above it. */}
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-transparent to-70%" aria-hidden="true" />
              <div className="relative z-10 flex h-full flex-col justify-end p-6 text-paper">
                <h3 className="type-card">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-paper/70">{item.body}</p>
                {item.href && (
                  <span className="mt-3 type-eyebrow text-sage">
                    {item.readMore} <NextArrow />
                  </span>
                )}
              </div>
            </>
          );

          return item.href ? (
            <Link key={item.title} href={item.href} className={className}>
              {content}
            </Link>
          ) : (
            <div key={item.title} className={className}>
              {content}
            </div>
          );
        })}
      </div>
    </Reveal>
  );
}
