// Uploads the films' streaming files (what the website player loads) from the video library to Cloudflare R2,
// using R2's S3-compatible API with Node's built-in crypto (no extra packages or programs).
// Only: master.m3u8, thumb.jpg, web.mp4 (English fallback), v540/, v1080/, audio-*/ — not the web-<lang>.mp4 copies.
// Files already in the bucket with the same size are skipped, so re-running only sends new or changed files.
//
// Needs a git-ignored .env.r2 in the project root: R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY.
// Public address: https://pub-b1d05389e5c341eca2e19c82a428ac51.r2.dev (CORS: GET/HEAD from any origin, Range header).
//   node scripts/films/upload-to-r2.mjs [--dry-run]
import { createHash, createHmac } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const env = Object.fromEntries(
  readFileSync(join(root, ".env.r2"), "utf8")
    .split(/\r?\n/)
    .filter((l) => /^\w+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]),
);
for (const k of ["R2_ACCOUNT_ID", "R2_BUCKET", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"]) {
  if (!env[k]) throw new Error(`.env.r2: ${k} is empty`);
}
const MEDIA = process.env.FILMS_MEDIA_DIR || join(root, "..", "P2P-GLOBAL-VIDEO-LIBRARY", "_APP", "media");
const DRY = process.argv.includes("--dry-run");
const HOST = `${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;

// ---- AWS Signature V4 (region "auto", service "s3") ----
const sha = (d) => createHash("sha256").update(d).digest("hex");
const hmac = (k, d) => createHmac("sha256", k).update(d).digest();
const enc = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
function signed(method, key, query = {}, extra = {}) {
  const amzDate = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  const day = amzDate.slice(0, 8);
  const path = `/${env.R2_BUCKET}${key ? "/" + key.split("/").map(enc).join("/") : ""}`;
  const qs = Object.keys(query).sort().map((k) => `${enc(k)}=${enc(query[k])}`).join("&");
  const headers = { host: HOST, "x-amz-content-sha256": "UNSIGNED-PAYLOAD", "x-amz-date": amzDate };
  const names = Object.keys(headers).sort();
  const canonical = [method, path, qs, names.map((n) => `${n}:${headers[n]}\n`).join(""), names.join(";"), "UNSIGNED-PAYLOAD"].join("\n");
  const scope = `${day}/auto/s3/aws4_request`;
  const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha(canonical)].join("\n");
  const kSign = hmac(hmac(hmac(hmac("AWS4" + env.R2_SECRET_ACCESS_KEY, day), "auto"), "s3"), "aws4_request");
  const auth = `AWS4-HMAC-SHA256 Credential=${env.R2_ACCESS_KEY_ID}/${scope}, SignedHeaders=${names.join(";")}, Signature=${hmac(kSign, toSign).toString("hex")}`;
  return { url: `https://${HOST}${path}${qs ? "?" + qs : ""}`, headers: { ...headers, ...extra, authorization: auth } };
}

async function listExisting() {
  const have = new Map();
  let token;
  do {
    const q = { "list-type": "2", "max-keys": "1000", ...(token ? { "continuation-token": token } : {}) };
    const { url, headers } = signed("GET", "", q);
    const res = await fetch(url, { headers });
    const xml = await res.text();
    if (!res.ok) throw new Error(`list ${res.status}: ${xml.slice(0, 300)}`);
    for (const m of xml.matchAll(/<Contents>[\s\S]*?<Key>([\s\S]*?)<\/Key>[\s\S]*?<Size>(\d+)<\/Size>[\s\S]*?<\/Contents>/g)) {
      have.set(m[1].replace(/&amp;/g, "&"), Number(m[2]));
    }
    token = /<IsTruncated>true<\/IsTruncated>/.test(xml) ? xml.match(/<NextContinuationToken>([\s\S]*?)<\/NextContinuationToken>/)?.[1] : undefined;
  } while (token);
  return have;
}

// ---- what to send ----
const TYPES = { ".ts": "video/mp2t", ".m3u8": "application/vnd.apple.mpegurl", ".mp4": "video/mp4", ".jpg": "image/jpeg" };
const files = [];
for (const film of readdirSync(MEDIA).filter((d) => /^\d\d$/.test(d))) {
  const dir = join(MEDIA, film);
  for (const f of ["master.m3u8", "thumb.jpg", "web.mp4"]) files.push(`${film}/${f}`);
  for (const sub of readdirSync(dir).filter((d) => d === "v540" || d === "v1080" || d.startsWith("audio-"))) {
    for (const f of readdirSync(join(dir, sub))) files.push(`${film}/${sub}/${f}`);
  }
}
const cacheFor = (k) => (k.endsWith(".ts") ? "public, max-age=31536000, immutable" : k.endsWith(".m3u8") ? "public, max-age=3600" : "public, max-age=86400");
// playlists last, so a film is only reachable once its segments are there
const order = (k) => (k.endsWith(".m3u8") ? (k.endsWith("master.m3u8") ? 2 : 1) : 0);
files.sort((a, b) => order(a) - order(b));

const have = await listExisting();
const todo = files.filter((k) => have.get(k) !== statSync(join(MEDIA, k)).size);
const bytes = todo.reduce((s, k) => s + statSync(join(MEDIA, k)).size, 0);
console.log(`${files.length} files, ${have.size} already in bucket, ${todo.length} to upload (${(bytes / 1048576).toFixed(0)} MB)`);
if (DRY || !todo.length) process.exit(0);

let done = 0, sent = 0, failed = 0;
const started = Date.now();
async function put(k) {
  const body = readFileSync(join(MEDIA, k));
  for (let attempt = 1; attempt <= 4; attempt++) {
    const { url, headers } = signed("PUT", k, {}, { "content-type": TYPES[extname(k)] || "application/octet-stream", "cache-control": cacheFor(k) });
    try {
      const res = await fetch(url, { method: "PUT", headers, body });
      if (res.ok) return void (sent += body.length);
      if (attempt === 4) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`);
    } catch (e) {
      if (attempt === 4) { failed++; console.log(`FAILED ${k}: ${e.message}`); return; }
    }
    await new Promise((r) => setTimeout(r, 1000 * attempt));
  }
}
// segments in parallel, then playlists (each group finishes before the next starts)
for (const group of [0, 1, 2]) {
  const queue = todo.filter((k) => order(k) === group);
  await Promise.all(Array.from({ length: 24 }, async () => {
    while (queue.length) {
      await put(queue.shift());
      if (++done % 500 === 0) console.log(`${done}/${todo.length}  ${(sent / 1048576).toFixed(0)} MB  ${((sent / 1048576) / ((Date.now() - started) / 1000)).toFixed(1)} MB/s`);
    }
  }));
}
console.log(`Done: ${done - failed} uploaded, ${failed} failed, ${(sent / 1048576).toFixed(0)} MB in ${((Date.now() - started) / 60000).toFixed(1)} min`);
if (failed) process.exit(1);
