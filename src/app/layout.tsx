import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import BackToTop from "@/components/layout/BackToTop";
import ScrollFx from "@/components/motion/ScrollFx";
import { siteUrl } from "@/lib/site";
import { defaultOgImage } from "@/lib/seo";
import { getExploreIndex } from "@/lib/exploreIndex";
import { getLocaleDir } from "@/i18n/locales";
import "./globals.css";

// Fraunces: a contemporary editorial serif for headings and Scripture.
// Inter: a neutral, highly legible sans for body text and UI. Both are
// variable fonts, so all weights load from a single file each.
const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  axes: ["opsz"],
});

const body = Inter({
  variable: "--font-body",
  subsets: ["latin", "latin-ext", "cyrillic", "greek"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  const title = t("title");
  const description = t("description");
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${t("brandShort")}`,
    },
    description,
    applicationName: t("brandShort"),
    keywords: ["peer-to-peer discipleship", "Christian discipleship", "Bible study", "Kingdom School", "discipleship network"],
    openGraph: {
      title,
      description: t("shortDescription"),
      url: "/",
      siteName: t("brandShort"),
      type: "website",
      images: [defaultOgImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: t("shortDescription"),
      images: [defaultOgImage],
    },
  };
}

const clientNamespaces = [
  "Brand",
  "ErrorPage",
  "FilmPlayer",
  "Films",
  "Footer",
  "Hero",
  "KingdomStoriesExperience",
  "LanguageSwitcher",
  "Nav",
  "HowTo",
];

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const allMessages = await getMessages();
  // Only the namespaces that interactive (client) components read travel to the browser; everything else is
  // rendered on the server. Add a namespace here when a client component starts using it.
  const messages = Object.fromEntries(
    Object.entries(allMessages).filter(([ns]) => clientNamespaces.includes(ns)),
  );
  const dir = getLocaleDir(locale);
  const skipLabel = (await getTranslations("Nav"))("skipToContent");
  const explore = await getExploreIndex();

  return (
    <html lang={locale} dir={dir} data-scroll-behavior="smooth" className={`${display.variable} ${body.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-paper text-ink antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-[60] focus:rounded-full focus:bg-paper focus:px-5 focus:py-2.5 focus:text-sm focus:text-ink">
          {skipLabel}
        </a>
        <NextIntlClientProvider messages={messages}>
          <Nav explore={explore} />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
          <Footer />
          <BackToTop />
          <ScrollFx />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
