// Saves the film data the local review mode serves (/api/films-review) as static JSON in public/films-data,
// so the live site shows exactly what localhost shows. Media URLs are stored relative ("02/master.m3u8");
// the player resolves them against FILMS_MEDIA_URL (src/lib/films/api.ts).
//
// Needs `npm run dev` (with .env.local review settings) and the video library's serve-media.mjs running.
//   node scripts/films/export-film-data.mjs [http://localhost:3000]
import { mkdirSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const site = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const out = join(root, "public", "films-data");

const siteLocales = [...readFileSync(join(root, "src", "i18n", "locales.ts"), "utf8").matchAll(/code:\s*"([^"]+)"/g)].map((m) => m[1]);

async function get(path) {
  const res = await fetch(site + path);
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json();
}
const save = (rel, data) => {
  const f = join(out, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, JSON.stringify(data));
};
const relative = (url) => url.replace(/^https?:\/\/[^/]+\//, "");

rmSync(out, { recursive: true, force: true });

const en = await get("/api/films-review/manifest?lang=en");
const filmLangs = new Set(en.videos.flatMap((v) => v.languages.map((l) => l.code)));
const manifestLangs = new Set([...siteLocales, ...filmLangs]);

for (const lang of manifestLangs) {
  const m = await get(`/api/films-review/manifest?lang=${encodeURIComponent(lang)}`);
  for (const v of m.videos) {
    if (v.media) v.media = { hls: relative(v.media.hls), mp4: relative(v.media.mp4), thumbnail: relative(v.media.thumbnail) };
  }
  save(`manifest/${lang}.json`, m);
}

let texts = 0;
for (const v of en.videos) {
  for (const code of new Set(["en", ...v.languages.map((l) => l.code)])) {
    save(`text/${v.id}/${code}.json`, await get(`/api/films-review/${v.id}/text?lang=${encodeURIComponent(code)}`));
    texts++;
  }
}
console.log(`manifests: ${manifestLangs.size}, texts: ${texts}, version: ${en.version}`);
