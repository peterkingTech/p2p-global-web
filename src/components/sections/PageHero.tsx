import Image from "next/image";
import Reveal from "@/components/motion/Reveal";
import WordRise from "@/components/motion/WordRise";
import { getMedia } from "@/content/media";

type Props = {
  /** Set when the hero opens a chapter of the one-page site: it becomes the chapter's anchor (/#id), uses an h2
   * (the page's only h1 is the home hero) and is shorter than a page-opening hero. */
  id?: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  /**
   * Optional full-bleed photograph. Only pass one where the photo carries
   * the page's meaning — most interior pages are typography-led.
   */
  mediaKey?: string;
  /** Required with `mediaKey`: describes the photo for screen readers. */
  imageAlt?: string;
};

export default function PageHero({ id, eyebrow, title, subtitle, mediaKey, imageAlt }: Props) {
  const photo = mediaKey ? getMedia(mediaKey) : undefined;
  const chapter = !!id;
  const Heading = chapter ? "h2" : "h1";

  if (photo?.photo) {
    return (
      <section id={id} className={`relative flex items-end overflow-hidden bg-ink text-paper ${chapter ? "min-h-[70svh] border-t border-paper/10" : "min-h-[88svh]"}`}>
        <div className="absolute inset-0" data-parallax="0.12">
          <Image
            src={photo.photo}
            alt={imageAlt ?? ""}
            fill
            priority={!chapter}
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: photo.position ?? "50% 50%" }}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/5" aria-hidden="true" />
        <Reveal className="relative z-10 mx-auto w-full max-w-6xl px-6 pt-32 pb-16 sm:pb-20">
          <p className="type-eyebrow text-sage">{eyebrow}</p>
          <Heading className="type-title mt-5 max-w-3xl"><WordRise text={title} /></Heading>
          {subtitle && <p className="type-lead mt-6 max-w-2xl text-paper/85">{subtitle}</p>}
        </Reveal>
      </section>
    );
  }

  // Typography-led hero: a quiet forest field, the headline does the work.
  return (
    <section
      id={id}
      className={`relative overflow-hidden bg-ink px-6 text-paper ${chapter ? "border-t border-paper/10 pt-24 pb-16 sm:pt-28 sm:pb-20" : "pt-40 pb-20 sm:pt-48 sm:pb-24"}`}
      style={{
        backgroundImage:
          "radial-gradient(90% 120% at 100% 0%, rgba(22,139,235,0.16) 0%, rgba(13,14,16,0) 60%), linear-gradient(180deg, #141518 0%, #0d0e10 100%)",
      }}
    >
      {/* 2026-12-30 (owner): the app's splash design — rows of "P2P GLOBAL" lettering — as the background, faded at
          the edges and blended into the dark field so the headline stays easy to read. */}
      <div
        className="lettering-bg pointer-events-none absolute inset-0 bg-cover bg-center"
        aria-hidden="true"
        style={{
          backgroundImage: "url(/brand/lettering-p2p-global.webp)",
          mixBlendMode: "lighten",
          WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 18%, #000 55%, transparent 96%)",
          maskImage: "linear-gradient(180deg, transparent 0%, #000 18%, #000 55%, transparent 96%)",
        }}
      />
      {/* the blue glow drifts slowly as the chapter passes */}
      <div className="chapter-glow pointer-events-none absolute -inset-y-24 inset-x-0" data-parallax="0.35" aria-hidden="true" />
      <Reveal className="relative mx-auto max-w-6xl">
        <p className="type-eyebrow text-sage">{eyebrow}</p>
        <Heading className="type-title mt-5 max-w-4xl">
          <WordRise text={title} />
        </Heading>
        {subtitle && <p className="type-lead mt-6 max-w-2xl text-paper/80">{subtitle}</p>}
      </Reveal>
    </section>
  );
}
