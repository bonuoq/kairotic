// SPDX-License-Identifier: MPL-2.0
// Kairotic · @kairotic/melopoeia · what the package's boxes ask of it (discussion #536): a text read in a language
// and given back as a musical tree, its syllables (or morae) timed and carrying their lyrics (:syl, :accent, :qty,
// :lend) — the core's lyrics layer.
//
//   read(lang, text, {meter}) → {edn, lines}   lang a language's id ("grc", "ja"); meter a meter of the language
//                                               (Greek: "hexameter", "free"…) or a reading (Japanese: "bekku",
//                                               "morae"), its default when left out
//   languages() → [{id, name, unit, meters}]   what there is to read in
//
// The languages are data (lang/*.edn, inside languages.mjs); prosody.mjs, morae.mjs and rhythm.mjs are Study 77's
// engine, unchanged.
import { loadLanguage, languageIds } from "./language.mjs";
import { prosodyOf } from "./prosody.mjs";
import { rhythmOf } from "./rhythm.mjs";

const engines = new Map();
/** The prosody engine of a language, made once. */
export function engineOf(id) {
  if (!engines.has(id)) engines.set(id, prosodyOf(loadLanguage(id)));
  return engines.get(id);
}

/** The meters (or readings) a language offers, and the one taken when none is asked for. */
export function metersOf(id) {
  const L = loadLanguage(id), lines = L.lines || {};
  if (L.unit === "mora") return { names: Object.keys(lines.readings || {}), fallback: lines["default-reading"] || null };
  const names = Object.keys(lines.meters || {});
  return { names, fallback: names.includes("free") ? "free" : names[0] || null };
}

/** The languages there are to read in. */
export function languages() {
  return languageIds().map((id) => {
    const L = loadLanguage(id);
    return { id, name: L["language/name"] || id, unit: L.unit, meters: metersOf(id).names, reads: !!(L.text && (L.syllabify || L.morae)) };
  });
}

/** A text read in a language → its tree, as EDN, and its lines. A meter the language does not have is said. */
export function read(id, text, { meter } = {}) {
  const L = loadLanguage(id);
  if (!(L.text && (L.syllabify || L.morae)))
    throw new Error(`${L["language/name"] || id} cannot be read from a text yet: it has no syllabifier (its classes are given to syllables already split, ${L.accent && L.accent.source})`);
  const { names, fallback } = metersOf(id);
  const m = meter || fallback;
  if (m && !names.includes(m)) throw new Error(`${L["language/name"] || id} has no meter ${m} (it has ${names.join(", ")})`);
  const r = rhythmOf(engineOf(id), String(text), { meter: m });
  return { edn: r.edn, lines: r.lines };
}

export default { read, languages, metersOf, engineOf };
