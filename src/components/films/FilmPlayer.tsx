"use client";

// The website's one shared film player — built to match the P2P app's player.
//
// • Picture: the app's text-free master as an HLS stream with one audio track per voice (hls.js; Safari plays HLS
//   natively). Switching voice changes the audio track only — same picture, same time, same speed.
// • Text: subtitles and the film's own on-screen text are drawn here, in the chosen language, from the app's API.
// • Only languages the API returns are offered (the live API returns PUBLISHED languages only).
// • Until the films are online (manifest media = null) the player falls back to the website's English copy, whose
//   text is part of the picture — it then says plainly that the film is in English and offers no other language.
// • No viewing statistics are sent.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import type HlsType from "hls.js";
import { loadHls, loadManifest, loadText, voiceLanguage, type FilmText, type ManifestVideo, type Overlay } from "@/lib/films/api";
import { filmLanguage } from "@/lib/films/languages";
import Flag from "@/components/ui/Flag";
import { filmPoster, filmSrc, type FilmId } from "@/content/films";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const;
const PREF_KEY = "p2p.films.lang.v1";
const SPEED_KEY = "p2p.films.speed";
const posKey = (id: string) => `p2p.films.pos.${id}`;

const COLORS = { cream: "#F6F1E7", gold: "#E9C27A", muted: "#BFD3DE" } as const;
const GOLD = "#E9C27A";

type Prefs = { site: string; voice?: string; sub?: string };

const store = {
  get<T>(s: Storage | undefined, k: string): T | null {
    try {
      const v = s?.getItem(k);
      return v ? (JSON.parse(v) as T) : null;
    } catch {
      return null;
    }
  },
  set(s: Storage | undefined, k: string, v: unknown) {
    try {
      s?.setItem(k, JSON.stringify(v));
    } catch {
      /* storage blocked: the choice simply isn't remembered */
    }
  },
};
const ls = () => (typeof window === "undefined" ? undefined : window.localStorage);
const ss = () => (typeof window === "undefined" ? undefined : window.sessionStorage);

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};
const norm = (s: string) => s.toLowerCase().replace(/[\s“”„«»"'’.,;:!?…–—\-]/g, "");

// ── icons ───────────────────────────────────────────────────────────────
const Svg = ({ d, className = "h-5 w-5" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const I = {
  play: "M8 5.5v13l11-6.5-11-6.5Z",
  pause: "M8 5v14M16 5v14",
  close: "M6 6l12 12M18 6 6 18",
  full: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  exitFull: "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5",
  speaker: "M11 5 6 9H3v6h3l5 4V5ZM16 9a4 4 0 0 1 0 6",
  translate: "M4 5h9M8.5 3v2M6 5c1 4 4 7 7 8M11 5c-1 4-4 7-7 8M14 20l4-9 4 9M15.5 17h5",
  check: "M5 12.5 10 17 19 7",
  replay: "M4 12a8 8 0 1 0 2.3-5.6M4 4v5h5",
  person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0",
};

// ── on-screen text and subtitles (formulas match the app) ────────────────
function OverlayText({ o, now, W, H, rtl }: { o: Overlay; now: number; W: number; H: number; rtl: boolean }) {
  const k = H / 1080;
  const fade = Math.min(0.6, o.len / 4) || 0.01;
  const opacity = Math.max(0, Math.min(1, Math.min((now - o.t) / fade, (o.t + o.len - now) / 0.4)));
  const size = Math.max(9, o.size * k);
  const center = o.align === "center";
  const left = center ? W * 0.06 : o.x * W;
  const width = o.w ? o.w * W : center ? W * 0.88 : W * Math.max(0.2, 0.92 - o.x);
  const serif = o.font === "serif" || o.font === "serif-italic" || o.font === "script";
  const style: React.CSSProperties = {
    position: "absolute",
    left,
    width,
    opacity,
    transition: "opacity 240ms linear",
    color: COLORS[o.color] ?? COLORS.cream,
    fontFamily: serif ? "Georgia, 'Times New Roman', serif" : "var(--font-body), Inter, system-ui, sans-serif",
    fontStyle: o.font === "serif-italic" || o.font === "script" ? "italic" : "normal",
    fontWeight: o.font === "sans-bold" ? 700 : o.font === "sans" ? 600 : 400,
    fontSize: size,
    lineHeight: `${size * 1.3}px`,
    letterSpacing: o.role === "ref" || o.role === "label" || o.brand ? 2.4 * k : undefined,
    textShadow: "0 1px 6px rgba(0,0,0,.75)",
    textAlign: center ? "center" : rtl ? "right" : "left",
    direction: rtl ? "rtl" : "ltr",
    whiteSpace: "pre-line",
    pointerEvents: "none",
  };
  if (o.anchor === "top") style.top = o.y * H;
  else if (o.anchor === "bottom") style.bottom = (1 - o.y) * H;
  else {
    style.top = "50%";
    style.transform = `translateY(calc(-50% + ${(o.y - 0.5) * H}px))`;
  }
  return (
    <div style={style}>
      {o.text}
      {o.ref && (
        <div
          style={{
            color: GOLD,
            fontFamily: "var(--font-body), Inter, system-ui, sans-serif",
            fontStyle: "normal",
            fontWeight: 600,
            fontSize: Math.max(8, 26 * k),
            lineHeight: 1.6,
            letterSpacing: 2 * k,
            textTransform: "uppercase",
          }}
        >
          {o.ref}
        </div>
      )}
    </div>
  );
}

type Sheet = null | "lang" | "speed";

type AudioTrackList = { length: number; [i: number]: { label: string; enabled: boolean } };
/** Safari's native HLS: enable the audio track whose label is the voice key. */
function enableNativeTrack(video: HTMLVideoElement | null, key: string) {
  const tracks = (video as (HTMLVideoElement & { audioTracks?: AudioTrackList }) | null)?.audioTracks;
  if (!tracks) return;
  for (let i = 0; i < tracks.length; i++) tracks[i].enabled = tracks[i].label === key;
}

// Full screen, including Safari's prefixed versions (iPad, older Macs). iPhone Safari has neither for a page element.
type FsDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
const fsElement = () => document.fullscreenElement ?? (document as FsDoc).webkitFullscreenElement ?? null;
async function fsRequest(el: HTMLElement): Promise<boolean> {
  const e = el as FsEl;
  try {
    if (e.requestFullscreen) await e.requestFullscreen({ navigationUI: "hide" });
    else if (e.webkitRequestFullscreen) await e.webkitRequestFullscreen();
    else return false;
    return !!fsElement() || !!e.webkitRequestFullscreen;
  } catch {
    return false;
  }
}
async function fsExit() {
  const d = document as FsDoc;
  if (d.exitFullscreen) await d.exitFullscreen();
  else await d.webkitExitFullscreen?.();
}

const SELECT =
  "min-h-10 w-full min-w-0 cursor-pointer rounded-lg border border-white/20 bg-black/40 px-2.5 text-sm text-white outline-none focus-visible:border-[#E9C27A]";

export default function FilmPlayer({ id, fallbackTitle, onClose }: { id: FilmId; fallbackTitle: string; onClose: () => void }) {
  const t = useTranslations("FilmPlayer");
  const locale = useLocale();

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<HlsType | null>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const resumeDone = useRef(false);
  const applyVoiceRef = useRef<() => void>(() => undefined);

  const [mounted, setMounted] = useState(false);
  const [mv, setMv] = useState<ManifestVideo | null | undefined>(undefined); // undefined = loading
  const [voice, setVoice] = useState("en");
  const [sub, setSub] = useState<string>("en"); // "off" or a language code
  const [subText, setSubText] = useState<FilmText | null>(null);
  const [ovText, setOvText] = useState<FilmText | null>(null);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [speedError, setSpeedError] = useState(false);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [controls, setControls] = useState(true);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [box, setBox] = useState({ W: 0, H: 0 });
  // full screen: "native" = the browser's own; "page" = the player turned sideways to fill the screen where a page
  // cannot go full screen (iPhone Safari). On a phone held upright the picture is turned to landscape either way,
  // unless the browser could lock the screen to landscape itself (Android).
  const [full, setFull] = useState<"off" | "native" | "page">("off");
  const [locked, setLocked] = useState(false);
  const [portraitPhone, setPortraitPhone] = useState(false);
  const isFull = full !== "off";
  const turned = isFull && portraitPhone && !locked;

  // English fallback: films not online yet → the website's own copy (English text already in the picture).
  const fallback = mv === null || (mv !== undefined && !mv.media);
  const languages = useMemo(() => (fallback || !mv ? [] : mv.languages), [fallback, mv]);
  // the visitor's site language first, then English (the original), then the rest
  const rank = (code: string) => (code === locale ? 0 : code === "en" ? 1 : 2);
  const ordered = [...languages].sort((a, b) => rank(a.code) - rank(b.code) || filmLanguage(a.code).label.localeCompare(filmLanguage(b.code).label));
  const audioLangs = ordered.filter((l) => l.audio && (l.voices.length > 0 || l.code === "en"));
  const subLangs = ordered.filter((l) => l.subtitles);
  const has = (code: string, what: "audio" | "subtitles") => languages.some((l) => l.code === code && l[what]);
  const overlayLang = sub !== "off" ? sub : has(locale, "subtitles") ? locale : "en";
  const title = mv && mv.titleLanguage !== "en" ? mv.title : fallbackTitle;

  useEffect(() => {
    void loadHls(); // in parallel with the film list, not after it
    const id0 = window.setTimeout(() => setMounted(true), 0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(id0);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // 1. Film data for this site language.
  useEffect(() => {
    let live = true;
    void loadManifest(locale).then((m) => {
      if (!live) return;
      const v = m?.videos.find((x) => x.id === id) ?? null;
      setMv(v);
      if (!v || !v.media) return;
      const speedSaved = store.get<number>(ss(), SPEED_KEY);
      if (speedSaved && (SPEEDS as readonly number[]).includes(speedSaved)) setSpeed(speedSaved);
      // defaults follow the site language; only choices the visitor made override them (and only for this language)
      const p = store.get<Prefs>(ls(), PREF_KEY);
      const mine = p && p.site === locale ? p : null;
      const allVoices = v.languages.flatMap((l) => (l.audio ? l.voices.map((x) => x.key) : []));
      const own = v.languages.find((l) => l.code === locale && l.audio)?.voices[0]?.key;
      setVoice(mine?.voice && allVoices.includes(mine.voice) ? mine.voice : own ?? "en");
      const subOk = (c: string) => v.languages.some((l) => l.code === c && l.subtitles);
      setSub(mine?.sub && (mine.sub === "off" || subOk(mine.sub)) ? mine.sub : subOk(locale) ? locale : "en");
    });
    return () => {
      live = false;
    };
  }, [id, locale]);

  // 2. Subtitle and on-screen text for the chosen languages.
  useEffect(() => {
    if (!mv?.media) return;
    let live = true;
    if (sub !== "off") void loadText(id, sub).then((x) => live && setSubText(x));
    void loadText(id, overlayLang).then((x) => live && setOvText(x));
    return () => {
      live = false;
    };
  }, [id, mv, sub, overlayLang]);

  // 3. Attach the picture: HLS (Safari natively, others via hls.js), or the English fallback file.
  const attach = useCallback(async () => {
    // the <video> exists only once mounted; a cached film list can arrive before that (second film of a visit)
    const video = videoRef.current;
    if (!mounted || !video || mv === undefined) return;
    setFailed(false);
    hlsRef.current?.destroy();
    hlsRef.current = null;
    if (!mv?.media) {
      video.src = filmSrc(id);
      return;
    }
    // hls.js first: it can switch voices everywhere. Some browsers (e.g. recent Chrome) also claim native HLS but
    // offer no audio-track switching, so native playback is used only where hls.js cannot run (older iPhones),
    // and Safari's native audioTracks handle the voice there.
    const { default: Hls } = await loadHls();
    if (Hls.isSupported()) {
      // start on the light 540p picture (first 6 s ≈ 0.8 MB) so play begins at once; the ABR then steps up to 1080p
      // from the next segment instead of re-fetching the opening in 1080p before showing anything
      const hls = new Hls({ capLevelToPlayerSize: true, startLevel: 0, testBandwidth: false });
      hlsRef.current = hls;
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) setFailed(true);
      });
      hls.on(Hls.Events.AUDIO_TRACKS_UPDATED, () => applyVoiceRef.current());
      hls.loadSource(mv.media.hls);
      hls.attachMedia(video);
      if (process.env.NODE_ENV !== "production") (window as Window & { __p2pFilmHls?: HlsType }).__p2pFilmHls = hls; // local testing only
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = mv.media.hls;
    } else {
      video.src = mv.media.mp4; // no HLS at all: original audio only
    }
  }, [id, mv, mounted]);

  useEffect(() => {
    void attach();
    const v = videoRef.current;
    return () => {
      if (v) store.set(ls(), posKey(id), v.currentTime);
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
  }, [attach, id]);

  // 4. Choose the voice's audio track — same picture, same position, same speed.
  const applyVoice = useCallback(() => {
    const hls = hlsRef.current;
    if (hls) {
      const i = hls.audioTracks.findIndex((a) => a.name === voice);
      if (i >= 0 && hls.audioTrack !== i) hls.audioTrack = i;
      return;
    }
    enableNativeTrack(videoRef.current, voice);
  }, [voice]);

  useEffect(() => {
    applyVoiceRef.current = applyVoice;
    applyVoice();
  }, [applyVoice, mv]);

  const applySpeed = useCallback((s: number) => {
    const v = videoRef.current as (HTMLVideoElement & { preservesPitch?: boolean }) | null;
    if (!v) return true;
    try {
      v.preservesPitch = true;
      v.playbackRate = s;
      return Math.abs(v.playbackRate - s) < 0.01;
    } catch {
      return false;
    }
  }, []);

  // 5. Clock: subtitles and on-screen text follow the video's own time (in sync at every speed).
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const v = videoRef.current;
      if (v) setNow((p) => (Math.abs(p - v.currentTime) > 0.03 ? v.currentTime : p));
      raf = requestAnimationFrame(tick);
    };
    if (playing) raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // 6. The 16:9 picture box, as large as fits, never cropped.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      const W = Math.min(width, (height * 16) / 9);
      setBox({ W, H: (W * 9) / 16 });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [mounted]);

  // controls hide 3.5 s after the last interaction while playing
  const poke = useCallback(() => {
    setControls(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) setControls(false);
    }, 3500);
  }, []);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      setEnded(false);
      void v.play().catch(() => undefined);
    } else v.pause();
    poke();
  }, [poke]);

  const seek = useCallback((s: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(s, (v.duration || duration) - 0.1));
    setNow(v.currentTime);
  }, [duration]);

  const exitFull = useCallback(async () => {
    try {
      (screen.orientation as ScreenOrientation & { unlock?: () => void })?.unlock?.();
    } catch {
      /* nothing locked */
    }
    setLocked(false);
    rotatedIn.current = false;
    if (fsElement()) await fsExit().catch(() => undefined);
    setFull("off");
  }, []);
  const toggleFull = useCallback(async () => {
    if (full !== "off") return exitFull();
    const root = rootRef.current;
    if (root && (await fsRequest(root))) {
      setFull("native");
      try {
        // phones: show the film in landscape (allowed only while full screen; Android Chrome, not iOS)
        if (window.matchMedia("(pointer: coarse)").matches) {
          await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.("landscape");
          setLocked(true);
        }
      } catch {
        /* cannot lock: the picture is turned instead */
      }
    } else {
      setFull("page");
    }
  }, [full, exitFull]);
  useEffect(() => {
    const on = () => {
      if (!fsElement()) setFull((f) => (f === "native" ? "off" : f));
    };
    document.addEventListener("fullscreenchange", on);
    document.addEventListener("webkitfullscreenchange", on);
    return () => {
      document.removeEventListener("fullscreenchange", on);
      document.removeEventListener("webkitfullscreenchange", on);
    };
  }, []);
  // phones: turning to landscape makes the film full screen (browsers allow this on a user's rotation, not only on a tap);
  // turning back upright leaves the full screen that the rotation started
  const fullRef = useRef(full);
  useEffect(() => {
    fullRef.current = full;
  }, [full]);
  const rotatedIn = useRef(false);
  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    const landscape = window.matchMedia("(orientation: landscape)");
    const on = async () => {
      if (landscape.matches && fullRef.current === "off" && rootRef.current && (await fsRequest(rootRef.current))) {
        rotatedIn.current = true;
        setFull("native");
      } else if (!landscape.matches && rotatedIn.current) {
        rotatedIn.current = false;
        if (fsElement()) await fsExit().catch(() => undefined);
        setFull("off");
      }
    };
    const so = (screen as Screen & { orientation?: ScreenOrientation }).orientation;
    if (so?.addEventListener) so.addEventListener("change", on);
    else window.addEventListener("orientationchange", on);
    return () => {
      if (so?.removeEventListener) so.removeEventListener("change", on);
      else window.removeEventListener("orientationchange", on);
    };
  }, []);
  useEffect(() => {
    const q = window.matchMedia("(orientation: portrait) and (pointer: coarse)");
    const on = () => setPortraitPhone(q.matches);
    on();
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);

  const close = useCallback(() => {
    const v = videoRef.current;
    if (v) store.set(ls(), posKey(id), v.currentTime);
    void exitFull();
    onClose();
  }, [id, onClose, exitFull]);

  const remember = (patch: Partial<Prefs>) => {
    const p = store.get<Prefs>(ls(), PREF_KEY);
    const base: Prefs = p && p.site === locale ? p : { site: locale };
    store.set(ls(), PREF_KEY, { ...base, ...patch });
  };
  const chooseVoice = (key: string) => {
    setVoice(key);
    remember({ voice: key });
  };
  const chooseSub = (code: string) => {
    setSub(code);
    remember({ sub: code });
  };
  const chooseSpeed = (s: number) => {
    if (applySpeed(s)) {
      setSpeed(s);
      setSpeedError(false);
      store.set(ss(), SPEED_KEY, s);
    } else {
      applySpeed(speed);
      setSpeedError(true);
    }
    setSheet(null);
  };

  // keyboard: Space/K play-pause, ←/→ ±10 s, F full screen, C subtitles, Esc menu → full screen → player
  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (k === "escape") {
      e.preventDefault();
      if (sheet) setSheet(null);
      else if (isFull) void exitFull();
      else close();
      return;
    }
    if (sheet) return;
    if (k === " " || k === "k") {
      e.preventDefault();
      togglePlay();
    } else if (k === "arrowright") seek((videoRef.current?.currentTime ?? 0) + 10);
    else if (k === "arrowleft") seek((videoRef.current?.currentTime ?? 0) - 10);
    else if (k === "f") void toggleFull();
    else if (k === "c" && !fallback && subLangs.length) chooseSub(sub === "off" ? (has(locale, "subtitles") ? locale : "en") : "off");
    poke();
  };

  useEffect(() => {
    rootRef.current?.focus();
  }, [mounted]);

  // ── derived text on the picture ──
  const { W, H } = box;
  const visibleOverlays = !fallback && ovText ? ovText.overlays.filter((o) => now >= o.t - 0.05 && now <= o.t + o.len + 0.05) : [];
  const cue = !fallback && sub !== "off" && subText ? subText.cues.find((c) => now >= c.t0 && now <= c.t1) : undefined;
  const bottomBusy = visibleOverlays.some((o) => o.anchor === "bottom");
  const sameLang = subText && ovText && subText.language === ovText.overlaysLanguage;
  const duplicate = !!cue && !!sameLang && visibleOverlays.some((o) => norm(o.text).includes(norm(cue.text)));
  const subRtl = subText?.rtl ?? false;

  const voiceLang = voiceLanguage(voice);
  const audioMissing = !fallback && mv && locale !== "en" && !has(locale, "audio");
  const subsMissing = !fallback && mv && locale !== "en" && !has(locale, "subtitles");
  const credits = !fallback ? (subText ?? ovText)?.scriptureSources ?? [] : [];

  if (!mounted) return null;

  return createPortal(
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      onKeyDown={onKey}
      onMouseMove={poke}
      onTouchStart={poke}
      className="fixed inset-0 z-[100] flex flex-col bg-black text-[#F6F1E7] outline-none"
      style={{
        fontFamily: "var(--font-body), Inter, system-ui, sans-serif",
        // phone held upright in full screen: lay the player on its side so the film fills the screen
        ...(turned ? { inset: "auto", top: 0, left: "100%", width: "100dvh", height: "100dvw", transform: "rotate(90deg)", transformOrigin: "top left" } : null),
      }}
    >
      {/* picture */}
      <div ref={stageRef} className="relative flex flex-1 items-center justify-center overflow-hidden" onClick={() => (sheet ? setSheet(null) : togglePlay())}>
        <div className="relative" style={{ width: W, height: H }}>
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full bg-black"
            poster={filmPoster(id)}
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              setDuration(v.duration);
              applySpeed(speed);
              applyVoice();
              const pos = store.get<number>(ls(), posKey(id)) ?? 0;
              if (!resumeDone.current && pos > 5 && pos < v.duration - 5) v.currentTime = pos;
              resumeDone.current = true;
              void v.play().catch(() => undefined);
            }}
            onPlay={() => {
              setPlaying(true);
              poke();
            }}
            onPause={() => {
              setPlaying(false);
              setControls(true);
              if (videoRef.current) store.set(ls(), posKey(id), videoRef.current.currentTime);
            }}
            onEnded={() => {
              setEnded(true);
              setControls(true);
              store.set(ls(), posKey(id), 0);
            }}
            onSeeked={(e) => setNow(e.currentTarget.currentTime)}
            onError={() => setFailed(true)}
          />
          {visibleOverlays.map((o) => (
            <OverlayText key={o.id} o={o} now={now} W={W} H={H} rtl={!!ovText?.rtl} />
          ))}
          {cue && !duplicate && (
            <div
              className="pointer-events-none absolute inset-x-0 flex justify-center px-4"
              style={{ top: bottomBusy ? Math.max(6, H * 0.04) : H - Math.max(44, H * 0.17) }}
            >
              <span
                dir={subRtl ? "rtl" : "ltr"}
                className="whitespace-pre-line text-center"
                style={{
                  fontSize: Math.min(26, Math.max(14, H * 0.042)),
                  fontWeight: 500,
                  lineHeight: 1.35,
                  background: "rgba(0,0,0,.62)",
                  borderRadius: 6,
                  padding: "4px 10px",
                  color: COLORS.cream,
                }}
              >
                {cue.text}
              </span>
            </div>
          )}

          {ended && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-black/75" onClick={(e) => e.stopPropagation()}>
              <span className="flex h-14 w-14 items-center justify-center rounded-full" style={{ background: GOLD, color: "#000" }}>
                <Svg d={I.check} className="h-7 w-7" />
              </span>
              <p className="font-display text-2xl">{t("thanks")}</p>
              <div className="flex gap-3">
                <button type="button" onClick={() => { setEnded(false); seek(0); void videoRef.current?.play(); }} className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-medium text-black" style={{ background: GOLD }}>
                  <Svg d={I.replay} className="h-4 w-4" /> {t("watchAgain")}
                </button>
                <button type="button" onClick={close} className="min-h-11 rounded-full border border-white/40 px-5 text-sm">
                  {t("close")}
                </button>
              </div>
            </div>
          )}

          {failed && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/80 px-6 text-center" onClick={(e) => e.stopPropagation()}>
              <p className="max-w-md leading-relaxed">{t("error")}</p>
              <button type="button" onClick={() => void attach()} className="min-h-11 rounded-full px-5 text-sm font-medium text-black" style={{ background: GOLD }}>
                {t("retry")}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* top bar */}
      <div className={`absolute inset-x-0 top-0 flex items-center gap-3 bg-gradient-to-b from-black/80 to-transparent px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-6 transition-opacity duration-300 sm:px-6 ${controls ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        {/* divs, not <p>: the site-wide `p { text-wrap: pretty }` would let the title wrap */}
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold tracking-[0.2em] uppercase" style={{ color: GOLD }}>
            {t("kicker")}
          </div>
          <div className="truncate text-[15px] font-medium sm:text-lg">{title}</div>
        </div>
        <button type="button" onClick={() => void toggleFull()} aria-label={isFull ? t("exitFullscreen") : t("fullscreen")} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10">
          <Svg d={isFull ? I.exitFull : I.full} />
        </button>
        <button type="button" onClick={close} aria-label={t("close")} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10">
          <Svg d={I.close} />
        </button>
      </div>

      {/* notices */}
      {(fallback || audioMissing || speedError) && controls && (
        <div className="pointer-events-none absolute inset-x-0 top-20 flex justify-center px-4">
          <p className="max-w-xl rounded-xl bg-black/75 px-4 py-2 text-center text-sm leading-relaxed text-white/90">
            {speedError
              ? t("speedUnavailable")
              : fallback
                ? t("englishOnly")
                : subsMissing
                  ? t("allMissing", { lang: filmLanguage(locale).label })
                  : t("audioMissing", { lang: filmLanguage(locale).label })}
          </p>
        </div>
      )}

      {/* bottom bar */}
      <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-4 pt-8 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-opacity duration-300 sm:px-6 ${controls ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        {/* phones: the progress bar gets its own row above the buttons */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <button type="button" onClick={togglePlay} aria-label={playing ? t("pause") : t("play")} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-black" style={{ background: GOLD }}>
            <Svg d={playing ? I.pause : I.play} />
          </button>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(now, duration || 0)}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label={t("position")}
            aria-valuetext={`${fmt(now)} / ${fmt(duration)}`}
            className="order-first h-7 w-full min-w-0 basis-full cursor-pointer sm:order-none sm:h-11 sm:flex-1 sm:basis-0"
            style={{ accentColor: GOLD }}
          />
          <span className="shrink-0 text-xs tabular-nums text-white/80">
            {fmt(now)} / {fmt(duration)}
          </span>
          <span className="flex-1 sm:hidden" aria-hidden="true" />
          {!fallback && mv && (
            <button
              type="button"
              onClick={() => setSheet(sheet === "lang" ? null : "lang")}
              aria-label={t("languagesLabel")}
              aria-haspopup="dialog"
              aria-expanded={sheet === "lang"}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold"
              style={{ borderColor: sheet === "lang" ? GOLD : "rgba(255,255,255,.25)" }}
            >
              <Flag emoji={filmLanguage(voiceLang).flag} className="h-[12px]!" />
              <span className="uppercase">{voiceLang}</span>
              <svg viewBox="0 0 24 24" className="h-3 w-3 text-white/70" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d={sheet === "lang" ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          {!fallback && subLangs.length > 0 && (
            <button
              type="button"
              onClick={() => chooseSub(sub === "off" ? (has(locale, "subtitles") ? locale : "en") : "off")}
              aria-label={sub === "off" ? t("subtitlesOn") : t("subtitlesOff")}
              aria-pressed={sub !== "off"}
              className={`flex h-11 shrink-0 items-center rounded-full px-3 text-xs font-bold ${sub === "off" ? "text-white/50" : "text-white"}`}
            >
              CC
            </button>
          )}
          <button
            type="button"
            onClick={() => setSheet(sheet === "speed" ? null : "speed")}
            aria-label={t("speedLabel", { speed: speed.toFixed(speed % 1 ? 2 : 1).replace(/0$/, "") })}
            aria-haspopup="dialog"
            aria-expanded={sheet === "speed"}
            className="flex h-9 shrink-0 items-center rounded-full border px-2.5 text-xs font-semibold tabular-nums"
            style={{ borderColor: speed !== 1 || sheet === "speed" ? GOLD : "rgba(255,255,255,.25)", color: speed !== 1 ? GOLD : undefined }}
          >
            {`${speed % 1 ? speed : speed.toFixed(1)}x`}
          </button>
        </div>
      </div>

      {/* LANGUAGE menu: a small panel above the controls with two dropdowns */}
      {sheet === "lang" && (
        <div
          role="dialog"
          aria-label={t("languagesLabel")}
          className="absolute end-3 bottom-[calc(6.25rem+env(safe-area-inset-bottom))] sm:bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 w-[min(18rem,calc(100%-1.5rem))] rounded-2xl border border-white/10 p-4 shadow-2xl shadow-black/60 sm:end-6"
          style={{ background: "#121813" }}
        >
          <label className="block">
            <span className="text-[11px] font-semibold tracking-[0.2em] uppercase" style={{ color: GOLD }}>
              {t("voice")}
            </span>
            <span className="mt-1.5 flex items-center gap-2">
              <Flag emoji={filmLanguage(voiceLang).flag} className="h-[14px]! shrink-0" />
              <select value={voice} onChange={(e) => chooseVoice(e.target.value)} className={SELECT} style={{ colorScheme: "dark" }}>
                {audioLangs.map((l) => {
                  const info = filmLanguage(l.code);
                  // a language without named narrators (the original English) has one "Original" choice
                  const voices: { key: string; name: string; gender?: "male" | "female" }[] = l.voices.length ? l.voices : [{ key: l.code, name: "" }];
                  const who = (vo: (typeof voices)[number]) =>
                    vo.gender === "female" ? t("woman") : vo.gender === "male" ? t("man") : t("original");
                  return (
                    <optgroup key={l.code} label={l.code === "en" ? `${info.label} · ${t("original")}` : info.label}>
                      {voices.map((vo) => (
                        <option key={vo.key} value={vo.key}>
                          {vo.name ? `${info.label} · ${vo.name} (${who(vo)})` : `${info.label} · ${who(vo)}`}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </span>
          </label>

          <label className="mt-4 block">
            <span className="text-[11px] font-semibold tracking-[0.2em] uppercase" style={{ color: GOLD }}>
              {t("subtitles")}
            </span>
            <span className="mt-1.5 flex items-center gap-2">
              {sub === "off" ? (
                <span className="flex h-[14px] w-5 shrink-0 items-center justify-center text-xs text-white/60" aria-hidden="true">⊘</span>
              ) : (
                <Flag emoji={filmLanguage(sub).flag} className="h-[14px]! shrink-0" />
              )}
              <select value={sub} onChange={(e) => chooseSub(e.target.value)} className={SELECT} style={{ colorScheme: "dark" }}>
                <option value="off">{t("off")}</option>
                {subLangs.map((l) => (
                  <option key={l.code} value={l.code}>
                    {filmLanguage(l.code).label}
                  </option>
                ))}
              </select>
            </span>
          </label>

          {credits.length > 0 && (
            <div className="mt-3 space-y-0.5 text-[10px] leading-relaxed text-white/50">
              {credits.map((c) => (
                <div key={c.name}>{c.credit}</div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SPEED sheet */}
      {sheet === "speed" && (
        <div role="dialog" aria-label={t("speedTitle")} className="absolute end-3 bottom-[calc(6.25rem+env(safe-area-inset-bottom))] sm:bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 w-44 rounded-2xl border border-white/10 p-3 shadow-2xl shadow-black/60 sm:end-6" style={{ background: "#121813" }}>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase" style={{ color: GOLD }}>
            {t("speedTitle")}
          </p>
          <ul role="radiogroup" aria-label={t("speedTitle")} className="mt-2 space-y-0.5">
            {SPEEDS.map((s) => {
              const sel = s === speed;
              return (
                <li key={s}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    onClick={() => chooseSpeed(s)}
                    className="flex min-h-9 w-full items-center justify-between rounded-lg px-2.5 text-sm"
                    style={{ background: sel ? "rgba(232,197,122,.10)" : undefined, color: sel ? GOLD : undefined }}
                  >
                    <span className="tabular-nums">{`${s % 1 ? s : s.toFixed(1)}x`}</span>
                    {s === 1 && <span className="text-xs text-white/50">{t("normal")}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>,
    document.body,
  );
}
