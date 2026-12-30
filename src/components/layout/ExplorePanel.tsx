"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { ExploreGroup, ExploreItem } from "@/lib/exploreIndex";

type Props = {
  groups: ExploreGroup[];
  open: boolean;
  onClose: () => void;
  /** The chapter the visitor is reading, marked in the list. */
  currentId: string | null;
};

/** Lower case without accents, so "priere" finds "Prière" and "biblia" finds "Bíblia". */
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();

type Hit = ExploreItem & { group: string; rank: number };

/**
 * Explore: every chapter of the page and every Kingdom Story in one panel under the header. With an empty search
 * it is the chapter menu, grouped; typing narrows it to matches. Opened from the header button or Ctrl/⌘+K, closed
 * with Escape, a click outside or choosing an entry; focus stays inside while open and returns to the button.
 */
export default function ExplorePanel({ groups, open, onClose, currentId }: Props) {
  const t = useTranslations("Nav");
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const hits = useMemo<Hit[] | null>(() => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    if (!words.length) return null;
    const out: Hit[] = [];
    for (const g of groups) {
      for (const item of g.items) {
        const label = fold(item.label);
        const hay = `${label} ${fold(item.description)} ${fold(g.label)}`;
        if (!words.every((w) => hay.includes(w))) continue;
        const rank = label.startsWith(words[0]) ? 0 : words.every((w) => label.includes(w)) ? 1 : 2;
        out.push({ ...item, group: g.label, rank });
      }
    }
    return out.sort((a, b) => a.rank - b.rank);
  }, [query, groups]);

  // Open: remember where focus was, lock the page behind, focus the search field. Close: undo all three.
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = overflow;
      setQuery("");
      before?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;

  const links = () => Array.from(panelRef.current?.querySelectorAll<HTMLAnchorElement>("a[data-explore]") ?? []);

  const go = (item: ExploreItem) => {
    onClose();
    if (item.id && pathname === "/") {
      // Same page: let the browser make the jump, which honours the header offset (scroll-margin-top).
      requestAnimationFrame(() => {
        if (window.location.hash === `#${item.id}`) document.getElementById(item.id!)?.scrollIntoView();
        else window.location.hash = item.id!;
      });
    } else {
      router.push(item.href);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    const list = links();
    const active = document.activeElement;
    const index = list.indexOf(active as HTMLAnchorElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (active === inputRef.current) {
        if (e.key === "ArrowDown") list[0]?.focus();
        return;
      }
      const next = index + (e.key === "ArrowDown" ? 1 : -1);
      if (next < 0) inputRef.current?.focus();
      else list[Math.min(next, list.length - 1)]?.focus();
    }
    if (e.key === "Tab") {
      // Keep focus inside the panel while it is open.
      const focusables = [inputRef.current, ...list].filter(Boolean) as HTMLElement[];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const entry = (item: ExploreItem, showDescription: boolean, group?: string) => {
    const here = !!item.id && item.id === currentId;
    return (
      <li key={item.href}>
        <a
          data-explore
          href={item.href}
          aria-current={here ? "location" : undefined}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            go(item);
          }}
          className="group flex items-start gap-3 rounded-lg px-3 py-2 text-paper/80 outline-offset-0 transition-colors hover:bg-paper/[0.06] hover:text-paper focus-visible:bg-paper/[0.08] focus-visible:text-paper aria-[current=location]:text-paper"
        >
          <span
            aria-hidden="true"
            className={`mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full ${here ? "bg-sky" : "bg-paper/15 group-hover:bg-paper/40"}`}
          />
          <span className="min-w-0">
            <span className="block text-[0.95rem] leading-snug">{item.label}</span>
            {showDescription && (
              <span className="mt-0.5 block truncate text-xs text-paper/60">
                {group ? `${group} · ` : ""}
                {item.description}
              </span>
            )}
          </span>
        </a>
      </li>
    );
  };

  return (
    <div className="fixed inset-x-0 top-[76px] bottom-0 z-40 bg-ink/70 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={panelRef}
        id="explore-panel"
        role="dialog"
        aria-modal="true"
        aria-label={t("searchLabel")}
        onKeyDown={onKeyDown}
        className="mx-auto mt-3 flex max-h-[calc(100svh-76px-1.5rem)] w-[calc(100%-1.5rem)] max-w-5xl flex-col overflow-hidden rounded-2xl border border-paper/10 bg-forest text-paper shadow-2xl shadow-black/50"
      >
        <div className="flex items-center gap-3 border-b border-paper/10 ps-4 pe-3 transition-colors sm:px-5 focus-within:border-sky/70">
          <SearchIcon className="h-5 w-5 shrink-0 text-paper/60" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const first = hits?.[0];
                if (first) {
                  e.preventDefault();
                  go(first);
                }
              }
            }}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            aria-describedby="explore-status"
            autoComplete="off"
            spellCheck={false}
            className="explore-input h-14 min-w-0 flex-1 bg-transparent text-base text-paper placeholder:text-paper/55 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          <button
            type="button"
            onClick={onClose}
            className="-me-2 flex h-11 w-11 shrink-0 items-center justify-center text-paper/70 hover:text-paper sm:me-0 sm:h-auto sm:w-auto sm:rounded-md sm:border sm:border-paper/15 sm:px-2 sm:py-1 sm:text-[11px] sm:font-medium sm:tracking-wide sm:hover:border-paper/40"
          >
            {/* Phones get a close cross; keyboards see the key that closes the panel. */}
            <svg viewBox="0 0 24 24" className="h-5 w-5 sm:hidden" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
            <span className="hidden sm:inline">Esc</span>
            <span className="sr-only"> {t("closeMenu")}</span>
          </button>
        </div>

        <p id="explore-status" className="sr-only" aria-live="polite">
          {hits ? (hits.length ? t("results", { count: hits.length }) : t("noResults")) : ""}
        </p>

        <div className="overflow-y-auto overscroll-contain px-3 py-4 sm:px-4">
          {hits ? (
            hits.length ? (
              <ul className="space-y-0.5">{hits.map((h) => entry(h, true, h.group))}</ul>
            ) : (
              <p className="px-3 py-8 text-center text-paper/70">{t("noResults")}</p>
            )
          ) : (
            <div className="gap-6 sm:columns-2 lg:columns-3">
              {groups.map((g) => (
                <section key={g.key} aria-labelledby={`explore-${g.key}`} className="mb-5 break-inside-avoid">
                  <h2 id={`explore-${g.key}`} className="type-eyebrow px-3 pb-2 !text-[0.68rem] text-sage">
                    {g.label}
                  </h2>
                  <ul className="space-y-0.5">{g.items.map((item) => entry(item, false))}</ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function SearchIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}
