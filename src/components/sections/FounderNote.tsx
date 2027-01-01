// Founder's welcome — sits in the "who P2P is" chapter, right after About (anchor: /#founder).
// Computers: statement left, photo column right. Phones: the photo floats top right inside the
// statement, under the heading, and the text wraps around it and continues below.
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import Reveal from "@/components/motion/Reveal";

// 2027-01-01 (owner): the photo on the app's "P2P GLOBAL" lettering, not the plain studio grey.
const PHOTO = "/media/photos/founder-peter-victor-eze-p2p.webp";

export default async function FounderNote() {
  const t = await getTranslations("FounderNote");
  const paragraphs = ["p2", "p3", "p4", "p5"] as const;

  return (
    <section id="founder" className="scroll-mt-24 bg-paper py-24 text-ink">
      <div className="mx-auto grid max-w-5xl gap-12 px-6 md:grid-cols-[1.35fr_1fr] md:items-start">
        <Reveal>
          <p className="type-eyebrow text-emerald">{t("eyebrow")}</p>
          <h2 className="type-section mt-4">{t("heading")}</h2>
          <div className="mt-6 space-y-5 text-pretty text-lg leading-relaxed text-ink/75">
            {/* Phone only: photo floated right, text flows around and under it */}
            <figure className="float-right mb-3 ml-4 w-[54%] md:hidden">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-ink">
                <Image src={PHOTO} alt={t("photoAlt")} fill sizes="54vw" className="object-cover object-[50%_35%]" />
              </div>
              <figcaption className="mt-2 leading-tight">
                <span className="block font-display text-lg text-ink">{t("name")}</span>
                <span className="mt-1 block whitespace-nowrap text-[clamp(7px,1.95vw,10px)] tracking-normal text-ink/55">{t("role")}</span>
              </figcaption>
            </figure>
            <p className="text-ink/90 md:text-xl">{t("p1")}</p>
            {paragraphs.map((key) => (
              <p key={key}>{t(key)}</p>
            ))}
            <p className="text-ink/90">{t("closing")}</p>
          </div>
        </Reveal>

        <Reveal className="hidden md:block">
          <figure className="mx-auto w-full max-w-sm md:sticky md:top-28">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-ink shadow-xl shadow-ink/20">
              <Image src={PHOTO} alt={t("photoAlt")} fill sizes="24rem" className="object-cover object-[50%_35%]" />
            </div>
            <figcaption className="mt-5">
              <p className="font-display text-2xl text-ink">{t("name")}</p>
              <p className="mt-1.5 whitespace-nowrap text-xs tracking-wide text-ink/55">{t("role")}</p>
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
