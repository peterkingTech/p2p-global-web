/* eslint-disable @next/next/no-img-element -- tiny local SVGs; next/image adds nothing here */

/**
 * A country flag as an image, so it shows on every system (Windows has no flag emoji and shows letters).
 * Takes the flag emoji already used in the language lists and maps its two regional-indicator letters to
 * the matching SVG in /public/flags (flag-icons, MIT licence — see public/flags/LICENSE.txt).
 */
export function countryFromFlagEmoji(flag: string): string | null {
  const cps = Array.from(flag).map((c) => c.codePointAt(0) ?? 0);
  if (cps.length !== 2 || cps.some((c) => c < 0x1f1e6 || c > 0x1f1ff)) return null;
  return cps.map((c) => String.fromCharCode(c - 0x1f1e6 + 97)).join("");
}

export default function Flag({ emoji, className = "" }: { emoji: string; className?: string }) {
  const cc = countryFromFlagEmoji(emoji);
  if (!cc) return <span className={className} aria-hidden="true">{emoji}</span>;
  return (
    <img
      src={`/flags/${cc}.svg`}
      alt=""
      aria-hidden="true"
      width={20}
      height={15}
      loading="lazy"
      decoding="async"
      className={`inline-block h-[0.95em] w-auto shrink-0 rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.15)] ${className}`}
    />
  );
}
