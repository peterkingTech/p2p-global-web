"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { locales, getLocaleDef, LOCALE_COOKIE } from "@/i18n/locales";
import Flag from "@/components/ui/Flag";

function saveLocaleCookie(code: string) {
  document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=31536000; SameSite=Lax`;
}

type Props = {
  variant?: "light" | "dark";
  className?: string;
};

/**
 * Always-visible flag button that opens a list of every language as
 * "flag + native name". Flags are images (Windows shows letters for flag
 * emoji). Keyboard: Enter/Space/↓ opens; ↑/↓/Home/End move; Enter chooses;
 * Esc closes.
 */
export default function LanguageSwitcher({ variant = "light", className = "" }: Props) {
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const t = useTranslations("LanguageSwitcher");
  const current = getLocaleDef(locale);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() => Math.max(0, locales.findIndex((l) => l.code === locale)));
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const isDark = variant === "dark";

  function choose(code: string) {
    setOpen(false);
    buttonRef.current?.focus();
    if (code === locale) return;
    saveLocaleCookie(code);
    startTransition(() => {
      router.refresh();
    });
  }

  function openList() {
    setActive(Math.max(0, locales.findIndex((l) => l.code === locale)));
    setOpen(true);
  }

  // close on outside click
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // focus the list when it opens and keep the active option in view
  useEffect(() => {
    if (!open) return;
    listRef.current?.focus();
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function onListKey(e: React.KeyboardEvent) {
    const last = locales.length - 1;
    if (e.key === "ArrowDown") setActive((a) => Math.min(last, a + 1));
    else if (e.key === "ArrowUp") setActive((a) => Math.max(0, a - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(last);
    else if (e.key === "Enter" || e.key === " ") choose(locales[active].code);
    else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
      if (e.key === "Escape") buttonRef.current?.focus();
      return;
    } else return;
    e.preventDefault();
  }

  return (
    <div ref={rootRef} className={`relative shrink-0 ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${t("label")}: ${current.label}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        disabled={isPending}
        title={current.label}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openList();
          }
        }}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-full border text-base transition-colors ${
          isDark ? "border-paper/30 hover:border-paper/60" : "border-ink/20 hover:border-ink/40"
        } ${isPending ? "opacity-60" : ""}`}
      >
        <Flag emoji={current.flag} className="h-[14px]! rounded-[3px]" />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label={t("label")}
          aria-activedescendant={`${listId}-${active}`}
          onKeyDown={onListKey}
          className="absolute end-0 top-full z-[60] mt-2 max-h-[min(70vh,28rem)] w-64 overflow-y-auto rounded-2xl border border-paper/10 bg-ink p-1.5 text-paper shadow-2xl shadow-black/50 outline-none"
        >
          {locales.map((l, i) => {
            const selected = l.code === locale;
            return (
              <li
                key={l.code}
                id={`${listId}-${i}`}
                data-index={i}
                role="option"
                aria-selected={selected}
                onClick={() => choose(l.code)}
                onMouseEnter={() => setActive(i)}
                className={`flex min-h-10 cursor-pointer items-center gap-3 rounded-xl px-3 text-sm ${
                  i === active ? "bg-surface" : ""
                } ${selected ? "text-paper" : "text-paper/80"}`}
              >
                <Flag emoji={l.flag} className="h-[14px]!" />
                <span lang={l.code} dir={l.dir} className="flex-1 truncate">
                  {l.label}
                </span>
                {selected && (
                  <svg viewBox="0 0 24 24" className="h-4 w-4 text-emerald-bright" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <path d="M5 12.5 10 17 19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
