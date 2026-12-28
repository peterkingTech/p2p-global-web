import type { Metadata } from "next";

/** Shared social image — two people sharing an open Bible (2000px, Unsplash License). */
/** The link-preview picture (WhatsApp, Facebook, iMessage, LinkedIn, X): the P2P logo on the site's forest green,
 * 1200×630 — the size share apps expect. Text stays off the image: the apps show the title and description beside it. */
export const defaultOgImage = { url: "/brand/share.png", width: 1200, height: 630, alt: "P2P Global" };

const SITE_NAME = "P2P Global";

/**
 * Per-page metadata with a canonical URL and matching Open Graph / Twitter
 * data. Child `openGraph` objects replace the root one rather than merging,
 * so siteName and image are repeated here deliberately.
 */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
      images: [defaultOgImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [defaultOgImage],
    },
  };
}
