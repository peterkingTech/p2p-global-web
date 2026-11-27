"""Website translation tooling (run from the repository root).

  python scripts/i18n/translation-tools.py export <lang> <tier> <out.tsv>
      Writes the English strings that <lang> still lacks, for one tier, as "id ||| English" lines
      (newlines escaped as \\n). Existing translations are never re-exported.

  python scripts/i18n/translation-tools.py merge <lang> <in.tsv>
      Reads "id ||| translation" lines (a tab also works) and writes them into src/messages/<lang>.json, after checking
      that every placeholder ({name}, ICU plural/select blocks) and rich-text tag (<strong>…</strong>)
      matches the English exactly. Lines that fail a check are skipped and reported — those strings
      keep falling back to English (see src/i18n/request.ts), so a bad line can never break a page.

  python scripts/i18n/translation-tools.py status
      Shows, per language, how many of the English strings are translated.

Never translated: the network's name (Brand.name/fullName/globalName, Metadata.brandShort).
"""
import json, os, re, sys
from collections import OrderedDict as O

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
MSG = os.path.join(ROOT, "src", "messages")
NEVER = {("Brand", "name"), ("Brand", "fullName"), ("Brand", "globalName"), ("Metadata", "brandShort"), ("Hero", "eyebrowSuffix")}

# Tier 1: seen on every page or on the homepage. Tier 2: page bodies. Tier 3: long articles and the FAQ.
TIER1 = {"Metadata", "LanguageSwitcher", "Brand", "Nav", "Footer", "Hero", "HeroVideo", "HowItActuallyWorks", "ExploreFurther",
         "HowItWorksTopics", "JesusCenter", "Scripture", "SeedToNationsSection", "SeedToNations", "DiscipleMultiplication",
         "TreeJourney", "BodyOfChristEngine", "KingdomServiceNetwork", "Ecosystem", "GlobalCommunity", "KingdomStoriesPreview",
         "FinalCTA", "LearningJourney", "AppExperience", "Films", "FilmPlayer", "TopicFilms", "NotFound", "ErrorPage"}
TIER3 = {"KingdomStoryCategories", "Faq", "KingdomStoriesExperience"}


def load(lang):
    p = os.path.join(MSG, f"{lang}.json")
    return json.load(open(p, encoding="utf-8"), object_pairs_hook=O) if os.path.exists(p) else O()


def leaves(d, path=()):
    if isinstance(d, dict):
        for k, v in d.items():
            yield from leaves(v, path + (k,))
    elif isinstance(d, list):
        for i, v in enumerate(d):
            yield from leaves(v, path + (i,))
    else:
        yield path, d


def _key(d, k):
    """Path parts are names for objects and numbers only for lists ("01" is a name, not 1)."""
    if isinstance(d, list):
        return int(k)
    return str(k)


def get(d, path):
    for k in path:
        if isinstance(d, dict) and str(k) in d:
            d = d[str(k)]
        elif isinstance(d, list) and str(k).isdigit() and int(k) < len(d):
            d = d[int(k)]
        else:
            return None
    return d


def put(d, path, value, en):
    """Set value at path, creating dicts/lists shaped like the English structure."""
    for i, k in enumerate(path[:-1]):
        nxt_en = get(en, path[: i + 1])
        k = _key(d, k)
        if isinstance(d, dict):
            if k not in d or not isinstance(d[k], (dict, list)):
                d[k] = [None] * len(nxt_en) if isinstance(nxt_en, list) else O()
        elif d[k] is None or not isinstance(d[k], (dict, list)):
            d[k] = [None] * len(nxt_en) if isinstance(nxt_en, list) else O()
        d = d[k]
    d[_key(d, path[-1])] = value


def tier_of(path):
    return 1 if path[0] in TIER1 else 3 if path[0] in TIER3 else 2


def pid(path):
    return ".".join(str(p) for p in path)


def parse_id(s):
    return tuple(s.split("."))


def tokens(s):
    """Placeholders and tags that must survive translation unchanged."""
    s = str(s)
    # only real placeholders: "{name}" or the "{name, plural, …" head — not the words inside plural branches
    names = set(re.findall(r"\{\s*([A-Za-z_]\w*)\s*[,}]", s))
    plural = len(re.findall(r",\s*(?:plural|select|selectordinal)\s*,", s))
    tags = sorted(re.findall(r"</?([A-Za-z]+)>", s))
    return names, plural, tags


def export(lang, tier, out):
    en, loc = load("en"), load(lang)
    rows = []
    for path, v in leaves(en):
        if path[:2] in NEVER or not isinstance(v, str) or not v.strip():
            continue
        if tier_of(path) != tier:
            continue
        have = get(loc, path)
        if isinstance(have, str) and have.strip():
            continue
        rows.append(f"{pid(path)}\t{v.replace(chr(10), chr(92) + 'n')}")
    open(out, "w", encoding="utf-8").write("\n".join(rows) + ("\n" if rows else ""))
    print(f"{lang} tier {tier}: {len(rows)} strings → {out}")


def merge(lang, src):
    en, loc = load("en"), load(lang)
    ok, bad = 0, []
    for n, line in enumerate(open(src, encoding="utf-8"), 1):
        line = line.rstrip("\r\n")
        sep = " ||| " if " ||| " in line else "\t"
        if not line.strip() or sep not in line:
            continue
        key, text = line.split(sep, 1)
        path = parse_id(key.strip())
        english = get(en, path)
        if not isinstance(english, str):
            bad.append((key, "unknown id"))
            continue
        text = text.replace("\\n", "\n").strip()
        if not text:
            bad.append((key, "empty"))
            continue
        if tokens(english) != tokens(text):
            bad.append((key, f"placeholders/tags differ: {tokens(english)} vs {tokens(text)}"))
            continue
        put(loc, path, text, en)
        ok += 1
    # lists must not keep holes: fill any None with the English item so the structure stays valid
    for path, v in list(leaves(loc)):
        if v is None:
            put(loc, path, get(en, path), en)
    with open(os.path.join(MSG, f"{lang}.json"), "w", encoding="utf-8") as fh:
        json.dump(loc, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    print(f"{lang}: merged {ok}, skipped {len(bad)}")
    for k, why in bad:
        print("   skipped", k, "—", why)


def status():
    en = load("en")
    total = [p for p, v in leaves(en) if isinstance(v, str) and v.strip() and p[:2] not in NEVER]
    for f in sorted(os.listdir(MSG)):
        lang = f[:-5]
        if lang == "en":
            continue
        loc = load(lang)
        done = sum(1 for p in total if isinstance(get(loc, p), str) and get(loc, p).strip())
        print(f"{lang:6} {done:5}/{len(total)}  ({100 * done // len(total)}%)")


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "export":
        export(sys.argv[2], int(sys.argv[3]), sys.argv[4])
    elif cmd == "merge":
        merge(sys.argv[2], sys.argv[3])
    elif cmd == "status":
        status()
