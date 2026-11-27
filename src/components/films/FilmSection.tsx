import FilmCard from "@/components/films/FilmCard";
import Reveal from "@/components/motion/Reveal";
import type { FilmId } from "@/content/films";

/** One or more films placed on the page they explain. */
export default function FilmSection({ ids, tone = "dark" }: { ids: FilmId[]; tone?: "dark" | "light" }) {
  return (
    <section className={tone === "dark" ? "bg-ink px-6 py-16 sm:py-20" : "bg-paper px-6 py-16 sm:py-20"}>
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        {ids.map((id) => (
          <Reveal key={id}>
            <FilmCard id={id} variant="inline" tone={tone} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
