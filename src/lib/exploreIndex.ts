import { getLocale, getTranslations } from "next-intl/server";
import { chapterIndex, kingdomStoryCategories } from "@/content/copy";

export type ExploreItem = {
  /** Anchor id on the home page, when the item is a chapter. */
  id?: string;
  href: string;
  label: string;
  /** Shown under the name and matched by search. */
  description: string;
};

export type ExploreGroup = { key: string; label: string; items: ExploreItem[] };

/** Story names are stored in capitals (the cards set them that way); in a list they read better as titles. */
const titleCase = (s: string, locale: string) =>
  s === s.toLocaleUpperCase(locale) && s !== s.toLocaleLowerCase(locale)
    ? s.toLocaleLowerCase(locale).replace(/(^|[\s(/-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toLocaleUpperCase(locale))
    : s;

/**
 * The Explore panel's contents in the visitor's language: every chapter of the one-page site (grouped as in the
 * footer) and the Kingdom Story pages. Built on the server so only the names, not the whole message catalogue,
 * travel to the browser.
 */
export async function getExploreIndex(): Promise<ExploreGroup[]> {
  const locale = await getLocale();
  const t = await getTranslations();
  const tFooter = await getTranslations("Footer");
  const tNav = await getTranslations("Nav");
  const tStories = await getTranslations("KingdomStoryCategories");

  // getTranslations() without a namespace takes any full key; the keys come from the fixed chapter index.
  const msg = (key: string) => t(key as Parameters<typeof t>[0]);
  const has = (key: string) => t.has(key as Parameters<typeof t.has>[0]);

  const groups: ExploreGroup[] = [];
  for (const c of chapterIndex) {
    const labelKey = "label" in c ? c.label : `${c.ns}.heroEyebrow`;
    const descriptionKey = "description" in c ? c.description : `${c.ns}.metaDescription`;
    const item: ExploreItem = {
      id: c.id,
      href: `/#${c.id}`,
      label: has(labelKey) ? msg(labelKey) : c.id,
      description: has(descriptionKey) ? msg(descriptionKey) : "",
    };
    let group = groups.find((g) => g.key === c.group);
    if (!group) {
      group = { key: c.group, label: tFooter(c.group), items: [] };
      groups.push(group);
    }
    group.items.push(item);
  }

  groups.push({
    key: "stories",
    label: tNav("stories"),
    items: kingdomStoryCategories.map((c) => ({
      href: `/kingdom-stories/${c.slug}`,
      label: titleCase(tStories(`${c.slug}.title`), locale),
      description: tStories(`${c.slug}.body`),
    })),
  });

  return groups;
}
