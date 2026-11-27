// Client for the P2P Global app's film API (/api/intro-videos) — the same data the app's player uses.
// Only PUBLISHED languages are returned by the live API, so the website never offers a language that is
// not ready. For local review, NEXT_PUBLIC_FILMS_API can point at /api/films-review (development only).

export const FILMS_API = (
  process.env.NEXT_PUBLIC_FILMS_API || "https://workspaceapi-server-production-6d56.up.railway.app/api/intro-videos"
).replace(/\/$/, "");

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
  if (!manifests.has(lang)) manifests.set(lang, getJson<Manifest>(`${FILMS_API}/manifest?lang=${encodeURIComponent(lang)}`));
  return manifests.get(lang)!;
}

/** Timed subtitles and the film's own on-screen text in one language. */
export function loadText(id: string, lang: string): Promise<FilmText | null> {
  const key = `${id}|${lang}`;
  if (!texts.has(key)) texts.set(key, getJson<FilmText>(`${FILMS_API}/${id}/text?lang=${encodeURIComponent(lang)}`));
  return texts.get(key)!;
}

/** A voice key's language: "de-2" → "de"; "zh-TW" stays "zh-TW". */
export const voiceLanguage = (key: string) => (key.endsWith("-2") ? key.slice(0, -2) : key);
