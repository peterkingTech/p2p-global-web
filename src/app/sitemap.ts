import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { kingdomStoryCategories } from "@/content/copy";

// One-page site: the home page holds every chapter (/#vision, /#how-it-works, …). Separate pages remain only for
// the individual Kingdom Stories and the legal pages.
const routes = ["", "/privacy", "/terms", ...kingdomStoryCategories.map((c) => `/kingdom-stories/${c.slug}`)];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
  }));
}
