// The site's public address, used for share previews (og:image), the sitemap and canonical links. Share apps
// (WhatsApp, Facebook, iMessage…) need a full public URL here — a localhost fallback leaves every link preview blank.
//  1. NEXT_PUBLIC_SITE_URL, once a custom domain is live (set it in Netlify's environment variables);
//  2. URL, which Netlify sets to the site's main address on every build;
//  3. VERCEL_URL, should the site ever be deployed there;
//  4. the current Netlify address for production builds, localhost while developing.
const vercelUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined;
const fallback = process.env.NODE_ENV === "production" ? "https://p2p-global.netlify.app" : "http://localhost:3000";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || vercelUrl || fallback).replace(/\/$/, "");
