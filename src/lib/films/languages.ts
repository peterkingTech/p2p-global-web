import { getLocaleDef, isValidLocale } from "@/i18n/locales";

/** Film languages that are not website languages (the films add Naija Pidgin). */
const FILM_ONLY: Record<string, { label: string; flag: string; dir: "ltr" | "rtl" }> = {
  pcm: { label: "Naija Pidgin", flag: "🇳🇬", dir: "ltr" },
};

/** Native name, flag and direction of a film language, from the website's own language list. */
export function filmLanguage(code: string): { label: string; flag: string; dir: "ltr" | "rtl" } {
  if (FILM_ONLY[code]) return FILM_ONLY[code];
  if (isValidLocale(code)) {
    const d = getLocaleDef(code);
    return { label: d.label, flag: d.flag, dir: d.dir };
  }
  return { label: code, flag: "🏳️", dir: "ltr" };
}
