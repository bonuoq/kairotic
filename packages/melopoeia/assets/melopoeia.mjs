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
// engine; stress.mjs reads a language whose accent is a stress found by rules (German).
import { loadLanguage, languageIds } from "./language.mjs";
import { prosodyOf } from "./prosody.mjs";
import { rhythmOf, toEdn } from "./rhythm.mjs";
import { stressOf } from "./stress.mjs";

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
    return { id, name: L["language/name"] || id, unit: L.unit, meters: metersOf(id).names, reads: !!(L.text && (L.syllabify || L.morae || L.stress)) };
  });
}

const stressEngines = new Map();
const stressEngineOf = (id) => { if (!stressEngines.has(id)) stressEngines.set(id, stressOf(loadLanguage(id))); return stressEngines.get(id); };

/**
 * A text in a language whose accent is a stress found by rules (German) → a tree in 4/4, a quarter a syllable, as
 * the chorales set their words: each line on the beats (1 and 3 strong, 2 and 4 weak) that put more of its prominence
 * (the language's :prominence of each class) on the strong ones — with an upbeat or without; the first line's first
 * strong syllable on the first beat, the last syllable of a line held a quarter more where the next line would
 * otherwise begin off its beat, and the last one to the bar's end. A note across a bar is tied. The clashes that are
 * left are prosody-claims' to show. Against Bach (1,834 phrases in 4/4 set a quarter a syllable, each read as a line):
 * 85.9 % of the syllables on the same kind of beat as his; 94.2 % of the stressed ones on a strong beat (his 91.2 %).
 */
function readStressed(id, text) {
  const S = stressEngineOf(id);
  const prom = loadLanguage(id).prominence || {};
  const lines = S.readText(text);
  const notes = [];                                   // {at, dur, lyric} in quarters
  let t = 0;
  lines.forEach((line, li) => {
    const syls = line.words.flatMap((w) => w.syls);
    if (!syls.length) return;
    // the beats that put more prominence on the strong ones: syllable 0 strong (par 0), or 1 after an upbeat (par 1)
    const weigh = (par) => syls.reduce((a, x, i) => a + ((i + par) % 2 === 0 ? 1 : -1) * (prom[x.class] || 0), 0);
    const par = weigh(0) >= weigh(1) ? 0 : 1;
    line.upbeat = par === 1;
    let start;
    if (li === 0) start = (4 - par) % 4;              // the first strong syllable on the first beat
    else { start = t; if ((start + par) % 2) { notes[notes.length - 1].dur += 1; start += 1; } }
    syls.forEach((x, i) => {
      const lyric = { syl: x.text };
      if (!(x.first && x.last)) lyric.wordpos = x.first ? ":i" : x.last ? ":t" : ":m";
      lyric.accent = ":" + x.class;
      if (i === syls.length - 1) lyric.lend = true;
      notes.push({ at: start + i, dur: 1, lyric });
    });
    t = start + syls.length;
    line.units = syls.map((x) => x.text);
    line.classes = syls.map((x) => x.class);
  });
  if (!notes.length) return { edn: toEdn([":voice", { lang: id }]), lines: [] };
  // the last note to the end of its bar
  const last = notes[notes.length - 1];
  last.dur += (4 - ((last.at + last.dur) % 4)) % 4;
  const end = last.at + last.dur;
  // into bars of four quarters, a note across a bar cut and tied; the first bar led by its rest
  const bars = [];
  for (let b = 0; b * 4 < end; b++) bars.push([":measure", b === 0 ? { meter: [4, 4] } : {}]);
  if (notes[0].at > 0) bars[0].push([":rest", { dur: notes[0].at }]);
  for (const n of notes) {
    let from = n.at, first = true;
    const stop = n.at + n.dur;
    while (from < stop) {
      const to = Math.min(stop, (Math.floor(from / 4) + 1) * 4);
      const a = { pitch: "b4", dur: to - from, ...(first ? n.lyric : {}) };
      if (to < stop) a.tie = true;
      bars[Math.floor(from / 4)].push([":note", a]);
      from = to; first = false;
    }
  }
  const tree = [":voice", { lang: id }, ...bars];
  return { edn: toEdn(tree), lines: lines.map((l) => ({ text: l.text, meter: "4/4", upbeat: !!l.upbeat, units: l.units || [], classes: l.classes || [] })) };
}

/** A text read in a language → its tree, as EDN, and its lines. A meter the language does not have is said. */
export function read(id, text, { meter } = {}) {
  const L = loadLanguage(id);
  if (L.accent && L.accent.source === "rules" && L.stress) {
    if (meter) throw new Error(`${L["language/name"] || id} is read a quarter a syllable, in 4/4: it has no meters`);
    return readStressed(id, text);
  }
  if (!(L.text && (L.syllabify || L.morae)))
    throw new Error(`${L["language/name"] || id} cannot be read from a text yet: it has no syllabifier (its classes are given to syllables already split, ${L.accent && L.accent.source})`);
  const { names, fallback } = metersOf(id);
  const m = meter || fallback;
  if (m && !names.includes(m)) throw new Error(`${L["language/name"] || id} has no meter ${m} (it has ${names.join(", ")})`);
  const r = rhythmOf(engineOf(id), String(text), { meter: m });
  return { edn: r.edn, lines: r.lines };
}

/**
 * The weights a language gives its classes and its kinds of clash, for judging a sung text against its meter
 * (mt/prosody-claims): {prominence: {class: n}, pairs: [[more, less, w]…]}; a language without them, empty.
 */
export function weights(id) {
  const L = loadLanguage(id);
  const pairs = Object.entries(L.pairs || {}).map(([k, w]) => { const [a, b] = JSON.parse(k); return [a, b, w]; });
  return { prominence: { ...(L.prominence || {}) }, pairs };
}

export default { read, languages, metersOf, engineOf, weights };
