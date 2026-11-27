// LOCAL REVIEW ONLY — never active in production.
//
// Reproduces the app API's /manifest and /:id/text responses from the app's own content bundle
// (P2P-GLOBAL artifacts/api-server/data/intro-videos/bundle.txt) with every language that has been worked on
// shown for review — the same as the app API's INTRO_VIDEOS_PREVIEW_ALL on localhost. Media comes from the
// video library's local server (_APP/serve-media.mjs). The logic mirrors routes/introVideos.ts and
// lib/introVideos.ts in the app repository; the app's data is read, never copied.
// Imported only by the route handlers under src/app/api/films-review (server side).
import { readFileSync } from "node:fs";
import type { FilmText, Manifest } from "@/lib/films/api";

type Status = string;
type Unit = { id: string; t0: number; t1: number; cues: { t0: number; t1: number; len: number }[] };
type Bundle = {
  version: string;
  timing: { videos: { id: string; group: string; order: number; duration: number; units: Unit[]; overlays: (FilmText["overlays"][number] & { ref?: string })[] }[] };
  langs: Record<string, { code: string; rtl?: boolean; scriptureSources?: FilmText["scriptureSources"]; videos: Record<string, { title: string; description: string; units?: Record<string, string>; overlays?: Record<string, string>; status?: Record<string, Status> }> }>;
  voices?: Record<string, Record<string, { name: string; gender: "male" | "female" }>>;
};

export function reviewEnabled(): boolean {
  return process.env.NODE_ENV !== "production" && !!process.env.FILMS_REVIEW_BUNDLE && !!process.env.FILMS_REVIEW_MEDIA_URL;
}

let cached: Bundle | null = null;
function bundle(): Bundle {
  cached ??= JSON.parse(readFileSync(process.env.FILMS_REVIEW_BUNDLE!, "utf8")) as Bundle;
  return cached;
}

const worked = (s?: Status) => !!s && s !== "not_started" && s !== "withdrawn";

function voicesFor(videoId: string, lang: string) {
  return Object.entries(bundle().voices ?? {})
    .filter(([key, per]) => (key.endsWith("-2") ? key.slice(0, -2) : key) === lang && per[videoId])
    .sort(([a], [b]) => a.length - b.length || a.localeCompare(b))
    .map(([key, per]) => ({ key, ...per[videoId] }));
}

export function reviewManifest(lang: string): Manifest {
  const b = bundle();
  const base = process.env.FILMS_REVIEW_MEDIA_URL!.replace(/\/$/, "");
  return {
    version: b.version,
    mediaReady: true,
    preview: true,
    videos: b.timing.videos.map((v) => {
      const own = b.langs[lang]?.videos?.[v.id];
      const en = b.langs.en.videos[v.id];
      const languages = Object.keys(b.langs)
        .map((code) => {
          const st = b.langs[code]?.videos?.[v.id]?.status ?? {};
          const ok = (k: string) => code === "en" || worked(st[k]);
          return { code, subtitles: ok("subtitles"), overlays: ok("overlays"), audio: ok("audio"), voices: ok("audio") ? voicesFor(v.id, code) : [] };
        })
        .filter((l) => l.subtitles || l.audio || l.overlays);
      return {
        id: v.id,
        group: v.group,
        order: v.order,
        duration: v.duration,
        title: own?.title ?? en.title,
        description: own?.description ?? en.description,
        titleLanguage: own?.title ? lang : "en",
        media: { hls: `${base}/${v.id}/master.m3u8`, mp4: `${base}/${v.id}/web.mp4`, thumbnail: `${base}/${v.id}/thumb.jpg` },
        languages,
      };
    }),
  };
}

const NO_SPACES = /[぀-ヿ㐀-鿿豈-﫿฀-๿]/;
function wrap(t: string): string {
  const a = Array.from(t);
  if (a.length <= 44) return t;
  if (NO_SPACES.test(t)) {
    const m = Math.ceil(a.length / 2);
    return a.slice(0, m).join("") + "\n" + a.slice(m).join("");
  }
  const mid = t.lastIndexOf(" ", Math.floor(t.length / 2) + 6);
  return mid > 0 ? t.slice(0, mid) + "\n" + t.slice(mid + 1) : t;
}
/** Same as the app API's splitUnit: one translated sentence → the unit's cues, in proportion to the original. */
function splitUnit(u: Unit, text: string) {
  const t = (text ?? "").trim();
  if (!t) return [];
  if (u.cues.length <= 1) return [{ t0: u.t0, t1: u.t1, text: wrap(t) }];
  const total = u.cues.reduce((s, c) => s + c.len, 0) || 1;
  const chars = NO_SPACES.test(t);
  const words = chars ? Array.from(t) : t.split(/\s+/);
  const out: { t0: number; t1: number; text: string }[] = [];
  let wi = 0;
  let acc = 0;
  const L = Array.from(t).length;
  for (let k = 0; k < u.cues.length; k++) {
    acc += u.cues[k].len;
    const target = k === u.cues.length - 1 ? L : Math.round((acc / total) * L);
    const part: string[] = [];
    let n = out.reduce((s, c) => s + Array.from(c.text.replace(/\n/g, chars ? "" : " ")).length + (chars ? 0 : 1), 0);
    while (wi < words.length && (k === u.cues.length - 1 || n + Array.from(words[wi]).length / 2 <= target || part.length === 0)) {
      part.push(words[wi]);
      n += Array.from(words[wi]).length + (chars ? 0 : 1);
      wi++;
    }
    if (part.length) out.push({ t0: u.cues[k].t0, t1: u.cues[k].t1, text: wrap(part.join(chars ? "" : " ")) });
    else if (out.length) out[out.length - 1].t1 = u.cues[k].t1;
  }
  return out;
}

export function reviewText(id: string, lang: string): FilmText | null {
  const b = bundle();
  const v = b.timing.videos.find((x) => x.id === id);
  if (!v) return null;
  const L = b.langs[lang]?.videos?.[id];
  const en = b.langs.en.videos[id];
  const subOk = lang === "en" || (!!L && worked(L.status?.subtitles));
  const ovOk = lang === "en" || (!!L && worked(L.status?.overlays));
  const cues = subOk && L ? v.units.flatMap((u) => splitUnit(u, L.units?.[u.id] ?? "")) : [];
  const overlays = v.overlays.map((o) => {
    const own = ovOk ? L?.overlays?.[o.id] : undefined;
    const ref = ovOk ? L?.overlays?.[`${o.id}.ref`] : undefined;
    return { ...o, text: own ?? en.overlays?.[o.id] ?? o.text ?? "", ref: o.ref ? (ref ?? en.overlays?.[`${o.id}.ref`] ?? o.ref) : undefined };
  });
  return {
    language: lang,
    rtl: !!b.langs[lang]?.rtl,
    subtitles: subOk ? "available" : "unavailable",
    overlaysLanguage: ovOk ? lang : "en",
    cues,
    overlays,
    scriptureSources: ovOk || subOk ? (b.langs[lang]?.scriptureSources ?? []) : [],
  };
}
