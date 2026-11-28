// Film data for the website player: the same data the app's player uses (manifest + per-language text).
// Live site: a static copy in public/films-data (made by scripts/films/export-film-data.mjs from the app's
// content bundle), with the media streamed from FILMS_MEDIA_URL. Local review: NEXT_PUBLIC_FILMS_API can
// point at /api/films-review (development only) or at the app API.

const FILMS_API = process.env.NEXT_PUBLIC_FILMS_API?.replace(/\/$/, "");
const FILMS_DATA = "/films-data";

/** Where the films' HLS streams live: the Cloudflare R2 bucket p2p-films (uploaded by scripts/films/upload-to-r2.mjs). */
export const FILMS_MEDIA_URL = (process.env.NEXT_PUBLIC_FILMS_MEDIA_URL || "https://pub-b1d05389e5c341eca2e19c82a428ac51.r2.dev").replace(/\/$/, "");

export type FilmVoice = { key: string; name: string; gender: "male" | "female" };

export type FilmLanguage = {
  code: string;
  subtitles: boolean;
  overlays: boolean;
  audio: boolean;
  voices: FilmVoice[];
};

export type ManifestVideo = {
  id: string;
  group: string;
  order: number;
  duration: number;
  title: string;
  description: string;
  titleLanguage: string;
  media: { hls: string; mp4: string; thumbnail: string } | null;
  languages: FilmLanguage[];
};

export type Manifest = { version: string; mediaReady: boolean; preview: boolean; videos: ManifestVideo[] };

export type Cue = { t0: number; t1: number; text: string };

export type Overlay = {
  id: string;
  t: number;
  len: number;
  role: string;
  x: number;
  y: number;
  w?: number;
  anchor: "top" | "middle" | "bottom";
  align: "left" | "center";
  size: number;
  color: "cream" | "gold" | "muted";
  font: "serif" | "serif-italic" | "sans" | "sans-bold" | "script";
  text: string;
  ref?: string;
  brand?: boolean;
};

export type FilmText = {
  language: string;
  rtl: boolean;
  subtitles: "available" | "unavailable";
  overlaysLanguage: string;
  cues: Cue[];
  overlays: Overlay[];
  scriptureSources: { name: string; licence: string; credit: string }[];
};

const manifests = new Map<string, Promise<Manifest | null>>();
const texts = new Map<string, Promise<FilmText | null>>();

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { cache: "force-cache" });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

/** The film list in a language (cached for the visit). Null when the API cannot be reached. */
export function loadManifest(lang: string): Promise<Manifest | null> {
  if (!manifests.has(lang)) manifests.set(lang, FILMS_API ? getJson<Manifest>(`${FILMS_API}/manifest?lang=${encodeURIComponent(lang)}`) : staticManifest(lang));
  return manifests.get(lang)!;
}

async function staticManifest(lang: string): Promise<Manifest | null> {
  const m = (await getJson<Manifest>(`${FILMS_DATA}/manifest/${lang}.json`)) ?? (await getJson<Manifest>(`${FILMS_DATA}/manifest/en.json`));
  if (!m) return null;
  if (!FILMS_MEDIA_URL) return { ...m, mediaReady: false, videos: m.videos.map((v) => ({ ...v, media: null })) };
  const abs = (p: string) => `${FILMS_MEDIA_URL}/${p}`;
  return { ...m, videos: m.videos.map((v) => ({ ...v, media: v.media && { hls: abs(v.media.hls), mp4: abs(v.media.mp4), thumbnail: abs(v.media.thumbnail) } })) };
}

/** Timed subtitles and the film's own on-screen text in one language. */
export function loadText(id: string, lang: string): Promise<FilmText | null> {
  const key = `${id}|${lang}`;
  if (!texts.has(key)) texts.set(key, getJson<FilmText>(FILMS_API ? `${FILMS_API}/${id}/text?lang=${encodeURIComponent(lang)}` : `${FILMS_DATA}/text/${id}/${lang}.json`));
  return texts.get(key)!;
}

/** A voice key's language: "de-2" → "de"; "zh-TW" stays "zh-TW". */
export const voiceLanguage = (key: string) => (key.endsWith("-2") ? key.slice(0, -2) : key);

let hls: Promise<typeof import("hls.js")> | null = null;
/** The HLS player library, loaded once and shared (started early so it is ready when the picture is). */
export const loadHls = () => (hls ??= import("hls.js"));

/** Start fetching what a film needs before play is pressed (hover/focus/touch on a film card). */
export function warmFilms(lang: string) {
  if (!FILMS_API && !FILMS_MEDIA_URL) return;
  void loadManifest(lang);
  void loadHls();
}
