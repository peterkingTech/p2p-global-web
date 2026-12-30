import CinematicMedia from "@/components/media/CinematicMedia";
import Reveal from "@/components/motion/Reveal";

type Props = {
  icon: string;
  title: string;
  body: string;
  mediaKey: string;
  reverse?: boolean;
};

/** Alternating image/text row — editorial layout, deliberately not a card grid. */
export default function FeatureRow({ icon, title, body, mediaKey, reverse = false }: Props) {
  return (
    <Reveal>
      <div className={`flex flex-col items-center gap-8 sm:flex-row ${reverse ? "sm:flex-row-reverse" : ""}`}>
        <div data-reveal="wipe" className="relative h-56 w-full shrink-0 overflow-hidden rounded-lg sm:h-72 sm:w-80">
          <CinematicMedia mediaKey={mediaKey} sizes="(min-width: 640px) 20rem, 100vw" parallax={0.08} />
        </div>
        <div className="text-center sm:text-left">
          <span className="text-3xl" aria-hidden="true">{icon}</span>
          <h3 className="type-card mt-3">{title}</h3>
          <p className="mt-3 max-w-md text-base leading-relaxed opacity-75">{body}</p>
        </div>
      </div>
    </Reveal>
  );
}
