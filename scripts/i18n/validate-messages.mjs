// Compiles every string in every src/messages/*.json with the same ICU
// formatter next-intl uses, and reports any that fail to parse.
// Run from the repository root:  node scripts/i18n/validate-messages.mjs
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { IntlMessageFormat } from "intl-messageformat";

const dir = join(process.cwd(), "src", "messages");
let bad = 0;

function walk(node, path, locale) {
  if (typeof node === "string") {
    try {
      // rich-text tags (<strong>…</strong>) are allowed, as in next-intl
      new IntlMessageFormat(node, locale, undefined, { ignoreTag: false });
    } catch (e) {
      bad++;
      console.log(`${locale}  ${path.join(".")}  →  ${e.message}`);
    }
  } else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) walk(v, [...path, k], locale);
  }
}

for (const file of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
  const locale = file.replace(/\.json$/, "");
  walk(JSON.parse(readFileSync(join(dir, file), "utf8")), [], locale);
}
console.log(bad ? `${bad} message(s) failed to compile` : "all messages compile");
process.exit(bad ? 1 : 0);
