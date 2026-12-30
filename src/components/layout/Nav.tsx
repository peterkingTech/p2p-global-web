"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import TypewriterBrand from "@/components/layout/TypewriterBrand";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import ExplorePanel, { SearchIcon } from "@/components/layout/ExplorePanel";
import { useCurrentChapter } from "@/components/layout/useCurrentChapter";
import { navItems, exploreLinks, chapterIndex } from "@/content/copy";
import type { ExploreGroup } from "@/lib/exploreIndex";

const navIds = navItems.map((item) => item.href.slice(2));
const chapterIds = chapterIndex.map((c) => c.id);

export default function Nav({ explore }: { explore: ExploreGroup[] }) {
  const [open, setOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const t = useTranslations("Nav");
  const tFooter = useTranslations("Footer");
  const tBrand = useTranslations("Brand");
  const pathname = usePathname();
  // "You are here": the menu item for the part of the page being read, and the exact chapter in Explore.
  const currentNav = useCurrentChapter(navIds);
  const currentChapter = useCurrentChapter(chapterIds);
  const navCurrent = (href: string): "location" | "page" | undefined => {
    if (pathname === "/") return currentNav === href.slice(2) ? "location" : undefined;
    return href === "/#stories" && pathname.startsWith("/kingdom-stories/") ? "page" : undefined;
  };

  // Ctrl/⌘+K opens Explore from anywhere on the site.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(false);
        setExploreOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled || open || exploreOpen ? "border-b border-paper/10 bg-ink/90 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[76px] max-w-7xl items-center gap-3 px-6">
        <Link
          href="/"
          className="flex min-w-0 flex-1 items-center gap-2 xl:flex-initial xl:shrink-0"
          aria-label={tBrand("navName")}
          onClick={() => {
            setOpen(false);
            setExploreOpen(false);
          }}
        >
          <Image src="/brand/logo.png" alt="" width={140} height={93} priority className="h-8 w-auto shrink-0" />
          {/* laptops: the full menu needs the room, so the logo stands alone there; the name returns from 2xl */}
          <TypewriterBrand className="block min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-[9px] text-paper sm:text-[10px] xl:hidden 2xl:block 2xl:flex-initial 2xl:shrink-0 2xl:text-xs" />
        </Link>

        {/* Right-hand group: nav links are desktop-only, the flag and the
            hamburger stay visible at every width via the shared gap. */}
        <div className="flex shrink-0 items-center gap-3 xl:ms-auto xl:gap-6">
          <nav aria-label={t("primary")} className="hidden items-center gap-6 xl:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={navCurrent(item.href)}
                className="relative py-2 text-sm tracking-wide text-paper/75 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-center after:scale-x-0 after:rounded-full after:bg-sky after:transition-transform after:duration-300 hover:text-paper aria-[current]:text-paper aria-[current]:after:scale-x-100"
              >
                {t(item.key)}
              </a>
            ))}
            <Link
              href="/#join"
              className="rounded-full px-5 py-2 text-sm font-medium tracking-wide transition-colors bg-emerald-bright text-white hover:bg-emerald"
            >
              {t("experienceP2p")}
            </Link>
          </nav>

          {/* Explore: search plus the full chapter list. Icon only on phones and laptops, with its name from 2xl. */}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setExploreOpen((v) => !v);
            }}
            aria-expanded={exploreOpen}
            aria-controls="explore-panel"
            aria-haspopup="dialog"
            aria-label={t("searchLabel")}
            title={`${t("searchLabel")} (Ctrl+K)`}
            className={`flex h-10 shrink-0 items-center gap-2 rounded-full border px-2.5 text-sm text-paper/80 transition-colors hover:border-paper/40 hover:text-paper 2xl:px-4 ${
              exploreOpen ? "border-paper/40 bg-paper/10 text-paper" : "border-paper/15"
            }`}
          >
            <SearchIcon className="h-[18px] w-[18px]" />
            <span className="hidden 2xl:inline" aria-hidden="true">{t("exploreShort")}</span>
          </button>

          {/* Always visible on every screen size — never hidden behind the mobile menu. */}
          <LanguageSwitcher variant="dark" />

          <button
            type="button"
            aria-label={open ? t("closeMenu") : t("openMenu")}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => {
              setExploreOpen(false);
              setOpen((v) => !v);
            }}
            className="flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-1.5 xl:hidden"
          >
            <span
              className={`h-px w-6 bg-paper transition-transform ${open ? "translate-y-[3.5px] rotate-45" : ""}`}
            />
            <span
              className={`h-px w-6 bg-paper transition-transform ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* reading progress: a thin line along the header's lower edge that fills as the page is read */}
      <div
        aria-hidden="true"
        className={`read-progress pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-emerald-bright to-sky transition-opacity duration-500 ${scrolled ? "opacity-100" : "opacity-0"}`}
      />

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="max-h-[calc(100svh-5rem)] overflow-y-auto border-t border-paper/10 bg-ink xl:hidden"
          >
            <nav aria-label={t("primary")} className="flex flex-col gap-1 px-6 py-6">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={navCurrent(item.href)}
                  className="py-3 font-display text-2xl text-paper/80 aria-[current]:text-paper aria-[current]:underline aria-[current]:decoration-sky aria-[current]:decoration-2 aria-[current]:underline-offset-8"
                >
                  {t(item.key)}
                </a>
              ))}

              <p className="mt-6 type-eyebrow text-sage">{t("explore")}</p>
              <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1">
                {exploreLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="py-2 text-sm text-paper/70 hover:text-paper"
                  >
                    {tFooter(item.key)}
                  </Link>
                ))}
              </div>

              <Link
                href="/#join"
                onClick={() => setOpen(false)}
                className="mt-8 rounded-full bg-paper px-5 py-3 text-center text-sm font-medium tracking-wide text-ink"
              >
                {t("experienceP2p")}
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <ExplorePanel groups={explore} open={exploreOpen} onClose={() => setExploreOpen(false)} currentId={currentChapter} />
    </header>
  );
}
