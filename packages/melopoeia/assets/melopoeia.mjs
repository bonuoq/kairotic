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
import { melodyTree } from "./rhythm.mjs";
import * as AO from "./aoidos.mjs";
import { TONOI, GENERA } from "./greek.mjs";
import { tetrachordSystem, JAPANESE } from "./scales.mjs";
import { phonemesOf, pronunciations } from "./phonemes.mjs";
import { curves } from "./tract.mjs";
import * as V from "./voice.mjs";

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

// ─── aoidos: a text sung (Study 74's engine, discussion #192) ───

const MODES = ["dorian", "phrygian", "lydian", "mixolydian", "aeolian", "ionian"];
/** A seeded draw: the same seed, the same melody. */
const seeded = (seed) => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/** @kairotic/rules's functions, given to aoidos (another package's: not imported). */
export const use = AO.use;
let rulesReady = null;
/**
 * @kairotic/rules brought from the first of its places that answers — npm:@kairotic/rules@x/dist/ (jsDelivr) or a
 * folder of the page (kairotic/packages/rules/) — and given to aoidos: a Promise, once.
 */
export function loadRules(origins) {
  if (rulesReady) return rulesReady;
  const base = (o) => (o.startsWith("npm:") ? "https://cdn.jsdelivr.net/npm/" + o.slice(4)
    : new URL(o, (typeof window !== "undefined" && window.KAIROTIC_BASE) || (typeof document !== "undefined" ? document.baseURI : import.meta.url)).href);
  const files = ["rules", "systems", "soft", "canon", "tonal"];
  const go = async (os, errors) => {
    if (!os.length) throw new Error("could not load @kairotic/rules (" + errors.join("; ") + ")");
    try { const ms = await Promise.all(files.map((f) => import(base(os[0]) + f + ".mjs"))); AO.use(Object.assign({}, ...ms)); return true; }
    catch (e) { return go(os.slice(1), [...errors, String((e && e.message) || e)]); }
  };
  rulesReady = go([...origins], []).catch((e) => { rulesReady = null; throw e; });
  return rulesReady;
}

/**
 * A text sung in a language (Ancient Greek or Japanese): its melody written by aoidos, a beat at a time, with its hard
 * rules and the accent's costs. opts: meter (the language's: Greek "hexameter", "free"…; Japanese "bekku", "morae");
 * the pitches — Greek: tonos (a Greek system: lydian, hyperdorian… — the default lydian) and genus (diatonic, chromatic,
 * enharmonic); Japanese: scale (Koizumi's tetrachords: in or miyako-bushi, the default, yo or ritsu, minyo, ryukyu)
 * and tuning (fifths, the default, or equal), on tonic (E); either: mode (a church mode: dorian… on tonic) —; final
 * (the degree it ends on, from the mese or the tonic), melisma (the most notes a syllable: 1 to 3), style ("greek",
 * learned from Mesomedes and the Delphic paeans, Greek's default; "plain": Fux's melodic costs and the accent's,
 * Japanese's), seed (none: the most likely melody, the cheapest at every beat; a number: one drawn by the style's
 * softmax, the same for the same seed)
 * → {edn (the tree), lines, count (how many melodies the rules allow, as a string), accent ([{rule, kept, applies,
 * where: [syllable…]}]), whys (each syllable's accent rules not kept there), system}.
 */
export function sing(id, text, { meter, tonos, genus = "diatonic", scale, tuning, mode, tonic = "E", final, melisma = 2, style, seed } = {}) {
  const L = loadLanguage(id);
  if (id !== "grc" && id !== "ja") throw new Error(`aoidos sings Ancient Greek (grc) and Japanese (ja) for now, not ${L["language/name"] || id}`);
  const ja = id === "ja";
  style = style || (ja ? "plain" : "greek");
  const { names, fallback } = metersOf(id);
  const m = meter || fallback;
  if (m && !names.includes(m)) throw new Error(`${L["language/name"] || id} has no meter ${m} (it has ${names.join(", ")})`);
  if (mode && !MODES.includes(mode)) throw new Error(`no church mode ${mode} (there are ${MODES.join(", ")})`);
  // (Japanese sings in Koizumi's scales, Greek in its tonoi; a church mode in either)
  const sc = mode || !ja ? null : scale || "in";
  const SCALES = Object.keys(JAPANESE.scales), ALIASES = Object.values(JAPANESE.scales).map((x) => x.alias).filter(Boolean);
  if (sc && !SCALES.includes(sc) && !ALIASES.includes(sc)) throw new Error(`no Japanese scale ${sc} (there are ${[...ALIASES, ...SCALES].join(", ")})`);
  if (tuning && !["fifths", "equal"].includes(tuning)) throw new Error(`no tuning ${tuning} (fifths or equal)`);
  if (tonos && ja) throw new Error("a Greek tonos sings Greek: Japanese sings in a scale ([:scale :in :E]) or a mode");
  if (scale && !ja) throw new Error("a Japanese scale sings Japanese: Greek sings in a tonos or a mode");
  const t = mode || ja ? null : tonos || "lydian";
  if (t && !(t in TONOI)) throw new Error(`no tonos ${t} (there are ${Object.keys(TONOI).join(", ")})`);
  if (t && !GENERA.includes(genus)) throw new Error(`no genus ${genus} (there are ${GENERA.join(", ")})`);
  const E = engineOf(id);
  const spec = { text: String(text), metre: m, prosody: { ...E, LANGUAGE: E.lang }, melisma: Math.max(1, Math.min(3, melisma | 0 || 1)),
                 ...(style === "greek" ? { style: "greek" } : {}),
                 ...(t ? { system: { tonos: t, genera: [genus] } }
                    : sc ? { system: tetrachordSystem(JAPANESE, { scale: sc, tonic, ...(tuning ? { tuning } : {}) }) }
                    : { key: { tonic, mode } }),
                 ...(final !== undefined && final !== null ? { final } : {}) };
  const A = AO.aoidos(spec);
  if (A.error) throw new Error(A.error);
  const count = A.count();
  if (count === 0n) throw new Error("no melody keeps every rule on this text (try more notes a syllable, or another final)");
  const U = seed === undefined || seed === null ? A.engine({ temp: 0 }) : A.engine({ temp: 1, r: seeded(seed) });
  if (!U) throw new Error("no melody found");
  const rep = A.accentReport(U);
  const accent = Object.entries(rep).map(([rule, [kept, applies, where]]) => ({ rule, kept, applies, where }));
  const RULE_TEXT = ja
    ? { "acute-rise": "the voice does not rise where the word's pitch rises", peak: "the kernel does not hold its word's highest note",
        "after-accent": "the voice does not fall after the kernel" }
    : { "acute-rise": "the voice does not rise to the acute", peak: "the accented syllable does not hold its word's highest note",
        "circumflex-fall": "the circumflex does not fall within its syllable", "after-accent": "the voice does not fall after the accent",
        grave: "the voice falls after a grave" };
  const whyOf = A.syllables.map(() => []);
  for (const a of accent) for (const i of a.where) whyOf[i].push(RULE_TEXT[a.rule] || a.rule);
  const r = melodyTree(E, String(text), { meter: m }, A, U);
  // (each syllable's accent rules not kept, as the analysis layer's :why on its first note: the tree's text is EDN)
  return { edn: r.edn, lines: r.lines, count: String(count), accent,
           whys: whyOf.map((w) => w.join("; ")),
           system: t ? `${t} ${genus}` : sc ? A.S.name || `${sc} on ${tonic}` : `${tonic} ${mode}` };
}

/**
 * Notes sung by Study 75's voice (sing~, discussion #536): each note {t, dur (seconds), midi, syl (the syllable it
 * begins, or none: it goes on with the one before), end (what follows the syllable in the text: " " a word's end,
 * " / " a line's, "" within a word), accent (its class, the tree's :accent: German's "U", "Ue" sing an e as a schwa)} → the phonemes of each syllable in the language's pronunciation, the curves the
 * voice follows (tract.mjs) and, unless {curvesOnly}, the sound, both Faust programs played along them and mixed.
 * opts: pron (grc: attic, koine; ja: tokyo, tokyo-spoken; de: sung, spoken; the first by default), size (the voice: 0.8 large … 1.25
 * small, 1.1 by default), fixed {vibrato jitter ring open tilt} (the sliders the curves do not move), noise (its level),
 * tuneF1 (true: a vowel's first formant raised above a high pitch).
 * → Promise of {sound (Float32Array at sr), sr, offset (where the first note's time falls in the sound: its first
 *   consonants come before), duration, syllables [{text, start, end, phonemes}] (seconds, the sound's own time)}.
 */
export async function voice(id, notes, { pron, size = 1.1, fixed = {}, noise = 1, tuneF1 = true, curvesOnly = false } = {}) {
  const P = pron || pronunciations(id)[0];
  const sung = notes.filter((n) => n.syl);
  const ph = phonemesOf(id, sung.map((n) => n.syl), { pron: P, ends: sung.map((n) => n.end ?? " "), accents: sung.map((n) => n.accent || null) });
  let k = 0;
  const ns = notes.map((n) => (n.syl ? { t: n.t, dur: n.dur, midi: n.midi, syl: n.syl, ph: ph[k++] } : { t: n.t, dur: n.dur, midi: n.midi, syl: "" }));
  const C = curves(ns, { pron: P, size, tuneF1 });
  const syllables = C.syllables.map((s, i) => ({ text: s.text, start: s.start + C.offset, end: s.end + C.offset,
    phonemes: [...(ph[i] || {}).onset || [], ...(ph[i] || {}).nucleus || [], ...(ph[i] || {}).coda || []] }));
  const out = { sr: V.SR, offset: C.offset, duration: C.duration, syllables, frames: C.frames.length };
  if (curvesOnly) return out;
  const VV = await V.voices();
  const fx = { vibrato: 25, jitter: 8, ring: 0.3, ...fixed };
  return { ...out, sound: V.mix(VV.voice.play(C, { fixed: fx }), VV.noise.play(C, { fixed: fx }), { noise }) };
}

export { pronunciations };
export default { read, languages, metersOf, engineOf, weights, use, loadRules, sing, voice, pronunciations };
