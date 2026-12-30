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

const isDev = process.env.NODE_ENV !== "production";

/** The origin (scheme + host) of an address, or nothing if it is unset or not a full URL. */
const originOf = (url?: string) => {
  try {
    return url ? new URL(url).origin : undefined;
  } catch {
    return undefined;
  }
};

// The films stream from R2 (see src/lib/films/api.ts); on localhost the review media server and API may be used.
const filmOrigins = [
  originOf(process.env.NEXT_PUBLIC_FILMS_MEDIA_URL) ?? "https://pub-b1d05389e5c341eca2e19c82a428ac51.r2.dev",
  originOf(process.env.NEXT_PUBLIC_FILMS_BASE_URL),
  originOf(process.env.NEXT_PUBLIC_FILMS_API),
  ...(isDev ? [originOf(process.env.FILMS_REVIEW_MEDIA_URL)] : []),
].filter((o, i, all): o is string => !!o && all.indexOf(o) === i);
const films = filmOrigins.join(" ");

/**
 * Content Security Policy: the page may only load code, styles and fonts from this site, and pictures, film data
 * and video from this site and the films' storage. Next.js adds small inline scripts for hydration, so script-src
 * keeps 'unsafe-inline' (nonces would make every page dynamic). hls.js plays the films through blob: workers and
 * media sources. No third-party scripts, frames or trackers are loaded.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${films}`,
  "font-src 'self'",
  `connect-src 'self' ${films}${isDev ? " ws: wss:" : ""}`,
  `media-src 'self' blob: ${films}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // AVIF first (smallest), WebP where AVIF is not supported.
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return Object.entries(chapters).map(([source, id]) => ({ source, destination: `/#${id}`, permanent: true }));
  },
};

export default withNextIntl(nextConfig);
