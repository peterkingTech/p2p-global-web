import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// The site is one page: every former page is now a chapter of the home page. The old addresses redirect to the
// chapter's anchor so links, bookmarks and search results keep working.
const chapters: Record<string, string> = {
  "/vision": "vision",
  "/about": "about",
  "/how-it-works": "how-it-works",
  "/how-it-works/getting-started": "getting-started",
  "/how-it-works/profile": "profile",
  "/how-it-works/messaging": "messaging",
  "/how-it-works/prayer": "prayer",
  "/how-it-works/study-together": "study-together",
  "/how-it-works/peer-circles": "study-together",
  "/how-it-works/grain": "grain",
  "/discipleship": "discipleship",
  "/how-it-works/peer-guide": "peer-guide",
  "/how-it-works/living-tree": "living-tree",
  "/how-it-works/generational-forest": "generational-forest",
  "/how-it-works/learning": "learning",
  "/how-it-works/kingdom-school": "kingdom-school",
  "/how-it-works/bible": "bible",
  "/kingdom-stories": "stories",
  "/kingdom-wins": "kingdom-wins",
  "/families": "families",
  "/churches": "churches",
  "/gifts": "gifts",
  "/missions": "missions",
  "/films": "films",
  "/faq": "faq",
  "/join": "join",
};

const nextConfig: NextConfig = {
  async redirects() {
    return Object.entries(chapters).map(([source, id]) => ({ source, destination: `/#${id}`, permanent: true }));
  },
};

export default withNextIntl(nextConfig);
