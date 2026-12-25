// SPDX-License-Identifier: MPL-2.0
// Kairotic · @kairotic/melopoeia (from Studies 75 and 77) · what each sung sound is, as data (discussions #467, #536):
// a syllable or a mora → its phonemes ({onset, nucleus, coda}, the symbols of lang/ipa.edn), in a pronunciation the
// language's :phonemes give; and each phoneme → the targets a formant voice aims at while it sounds (lang/ipa.edn, the
// same for every language; tract.mjs turns them into curves, dsp/voice.dsp and dsp/noise.dsp sound them).
//
//   Greek (Study 75): a syllable as written → its letters and its nucleus in the pronunciation (attic, koine), a rough
//     breathing an h, and what changes before the next (γ before a velar ŋ)
//   Japanese (Study 77): the morae of a text → their onsets and vowels, what changes before i and u or within a word,
//     the moraic nasal N taking the place of what follows, Q holding the next consonant, R the vowel before it; sung
//     (tokyo) every vowel voiced, spoken (tokyo-spoken) the high vowels between voiceless consonants devoiced
//
// Nothing here is learnt: every value is in lang/*.edn, where it can be read and changed. The values of ipa.edn are the
// usual ones of formant synthesis (after Klatt 1980 and the vowel charts of Peterson & Barney), rounded, for a voice of
// middle size; `scaled` turns them for a smaller or larger one.
import { readEdn } from "./edn.mjs";
import { FILES } from "./languages.mjs";
import { loadLanguage } from "./language.mjs";
import { prosodyOf } from "./prosody.mjs";

export const TABLE = readEdn(FILES.ipa);

const engines = new Map();
const engine = (id) => { if (!engines.has(id)) engines.set(id, prosodyOf(loadLanguage(id))); return engines.get(id); };

/** The pronunciations a language offers, the first its default: grc attic, koine; ja tokyo, tokyo-spoken. */
export function pronunciations(id) {
  const P = loadLanguage(id).phonemes;
  if (!P) throw new Error(`sing~ does not know how ${id} sounds yet (no :phonemes in lang/${id}.edn)`);
  return Object.keys(P);
}

/** A pronunciation of a language by name, with what it extends (tokyo-spoken extends tokyo). */
export function pronunciation(id, name) {
  const all = loadLanguage(id).phonemes || {}, n = name || pronunciations(id)[0], P = all[n];
  if (!P) throw new Error(`${id} has no pronunciation ${n}: ${Object.keys(all).join(", ")}`);
  const base = P.extends ? pronunciation(id, String(P.extends).replace(/^:/, "")) : {};
  const { extends: _, ...own } = P;
  return { ...base, ...own };
}

// ─── Greek: a syllable as written (Study 75) ───

/** A Greek syllable as written → {onset, nucleus, coda}; text with no Greek vowel, an empty syllable. */
export function syllablePhonemes(text, P) {
  const clean = String(text || "").replace(/[^\p{L}\p{M}]/gu, "");
  const s = clean ? engine("grc").wordSyllables(clean)[0] : null;
  if (!s) return { onset: [], nucleus: [], coda: [] };
  const conv = (cs) => [...cs].flatMap((c) => P.letters[c] || []);
  const onset = conv(s.onset);
  if (s.rough && P.rough && !onset.length) onset.push(P.rough);
  return { onset, nucleus: (P.nuclei[s.vowel] || [...s.vowel].flatMap((v) => P.nuclei[v] || [])).slice(), coda: conv(s.coda) };
}

/** A pronunciation's assimilations applied across syllables: [{phoneme, before (a set), as}]. */
export function assimilate(syls, rules) {
  const flat = syls.flatMap((s, i) => ["onset", "nucleus", "coda"].flatMap((part) => s[part].map((p, j) => ({ i, part, j, p }))));
  flat.forEach((x, k) => {
    const nx = flat[k + 1];
    for (const r of rules) if (x.p === r.phoneme && nx && [].concat(r.before).includes(nx.p)) syls[x.i][x.part][x.j] = r.as;
  });
  return syls;
}

// ─── Japanese: the morae of a text (Study 77) ───

const STOPS = new Set(["p", "b", "t", "d", "k", "g", "ts", "dz", "tɕ", "dʑ"]);
const has = (set, x) => (set && set.includes ? set.includes(x) : !!(set && set.has && set.has(x)));

/** A text's units (morae, flattened) → [{onset, nucleus, coda}], one a mora. P: a pronunciation (ja's tokyo). */
export function moraPhonemes(units, P) {
  const vowel = (v) => (v ? P.vowels[v] || v : null);
  const out = units.map((u) => {
    if (u.kind === "N" || u.kind === "Q") return { onset: [], nucleus: [], coda: [], kind: u.kind };
    if (u.kind === "R") return { onset: [], nucleus: [vowel(u.vowel)], coda: [], kind: u.kind };
    let on = (u.onset && ((P["before-vowel"][u.onset] || {})[u.vowel] || P.onsets[u.onset])) || [];
    if (u.inWord > 0 && on.length) on = [P["within-word"][on[0]] || on[0], ...on.slice(1)];
    return { onset: [...on], nucleus: [vowel(u.vowel)], coda: [], kind: u.kind };
  });
  // N and Q by what follows (across a word's end too, not across a pause)
  out.forEach((m, k) => {
    const nx = out[k + 1], next = nx && !(units[k].pause || units[k].cut) ? nx.onset[0] || null : null;
    if (m.kind === "N") {
      const as = next && Object.entries(P.N.before).find(([, set]) => [].concat(set).includes(next) || has(set, next));
      m.nucleus = [as ? as[0] : P.N.as];
    } else if (m.kind === "Q") m.nucleus = [!next || STOPS.has(next) ? P.Q.closure : next];
  });
  // spoken: a high vowel between voiceless consonants, or after one before a pause, devoiced (:devoice)
  const DV = P.devoice;
  if (DV) out.forEach((m, k) => {
    const v = m.nucleus[0], dv = DV.vowels[v], voiceless = (p) => has(DV.voiceless, p);
    if (!dv || m.kind === "R" || m.nucleus.length !== 1 || !m.onset.length || !m.onset.every(voiceless)) return;
    const nx = out[k + 1], atPause = !nx || units[k].pause || units[k].cut;
    const nextOn = nx && !atPause ? (nx.onset[0] || (nx.kind === "Q" ? nx.nucleus[0] : null)) : null;
    const bp = DV["before-pause"], beforePause = atPause && bp && (bp === true || has(bp, v));
    if ((nextOn && voiceless(nextOn)) || beforePause) m.nucleus = [dv];
  });
  return out.map(({ kind, ...m }) => m);
}

// ─── German: a word read whole (lang/de-phonemes.edn) ───

const DE_VOWELS = "aeiouäöüy";
const isV = (c) => !!c && DE_VOWELS.includes(c);

/**
 * A German word's syllables, as written, with their classes (the stress engine's :accent: "S", "U", "Ue"…) → each
 * syllable's {onset, nucleus, coda}. The word is read whole, left to right, each letter group by the pronunciation's
 * tables; a vowel long or short by what follows it in the word; b d g voiceless at a syllable's end; then each sound
 * goes to the syllable its first letter is in (a double consonant across syllables, Waf-fen, sounds once, in the next).
 */
export function germanWord(syls, accents, P) {
  const low = syls.map((x) => String(x || "").toLowerCase().normalize("NFC").replace(/[^a-zäöüß]/g, ""));
  const word = low.join(""), at = [];               // at[i]: the syllable of the word's i-th letter
  low.forEach((x, k) => { for (let i = 0; i < x.length; i++) at.push(k); });
  const unstressed = (k) => ["U", "Ue"].includes(String((accents || [])[k] || "").replace(/^:/, ""));
  const toks = [];                                  // {k (syllable), from, to, kind: "v"|"c", ph: [..], letters}
  const ends = (i, n) => at[i] === at[i + n - 1];   // the group within one syllable
  const LET = P.letters || {}, DIG = P.digraphs || {};
  const groups = Object.keys(LET).sort((a, b) => b.length - a.length);
  let i = 0;
  while (i < word.length) {
    const c = word[i];
    // vowels: a digraph within one syllable, else one letter
    if (isV(c)) {
      const two = word.slice(i, i + 2);
      if (DIG[two] && ends(i, 2)) { toks.push({ k: at[i], from: i, to: i + 2, kind: "v", ph: [...DIG[two]], fixed: true, letters: two }); i += 2; continue; }
      // a vowel and an h that is not the next syllable's onset: long, the h silent
      if (word[i + 1] === "h" && ends(i, 2) && !isV(word[i + 2])) { toks.push({ k: at[i], from: i, to: i + 2, kind: "v", ph: null, long: true, letters: c }); i += 2; continue; }
      toks.push({ k: at[i], from: i, to: i + 1, kind: "v", ph: null, letters: c }); i += 1; continue;
    }
    // ch, s and r by their place; the other consonants by the table, the longest group first
    if (word.startsWith("ch", i) && !word.startsWith("chs", i)) {
      const prev = [...toks].reverse().find((t) => t.kind === "v");
      const ph = i === 0 ? P.ch.initial : prev && [].concat(P.ch.back).includes(prev.letters) || (prev && prev.letters === "au") ? P.ch["after-back"] : P.ch.else;
      toks.push({ k: at[i], from: i, to: i + 2, kind: "c", ph: [ph], letters: "ch" }); i += 2; continue;
    }
    if (c === "s" && word[i + 1] !== "c" && word[i + 1] !== "s") {
      const ph = i === 0 && [].concat(P.s["initial-before"]).includes(word[i + 1]) ? P.s["initial-as"] : isV(word[i + 1]) ? P.s["before-vowel"] : P.s.else;
      toks.push({ k: at[i], from: i, to: i + 1, kind: "c", ph: [ph], letters: "s" }); i += 1; continue;
    }
    if (c === "s" && word[i + 1] === "s") { toks.push({ k: at[i + 1], from: i, to: i + 2, kind: "c", ph: ["s"], letters: "ss" }); i += 2; continue; }
    if (c === "r") { const rr = word[i + 1] === "r"; toks.push({ k: at[rr ? i + 1 : i], from: i, to: i + (rr ? 2 : 1), kind: "c", ph: null, letters: "r", double: rr }); i += rr ? 2 : 1; continue; }
    const g = groups.find((x) => word.startsWith(x, i) && (x.length === 1 || ends(i, x.length) || x === "ng" || x === "nk"));
    if (!g) { i += 1; continue; }
    // a double consonant (ff, ll, tt…) sounds once: in the next syllable when it is cut between them
    if (g.length === 1 && word[i + 1] === c) { toks.push({ k: at[i + 1], from: i, to: i + 2, kind: "c", ph: [...LET[g]], letters: c + c, double: true }); i += 2; continue; }
    toks.push({ k: at[i], from: i, to: i + g.length, kind: "c", ph: [...LET[g]], letters: g }); i += g.length;
  }
  // each vowel: long or short by the consonants after it in the word, then its quality
  const two = new Set([].concat((P.length || {})["counts-two"] || []));
  toks.forEach((t, j) => {
    if (t.kind !== "v" || t.fixed) return;
    let n = 0;
    for (let m = j + 1; m < toks.length && toks[m].kind === "c"; m++) n += toks[m].double || two.has(toks[m].letters) ? 2 : 1;
    const closed = toks.slice(j + 1).some((x) => x.kind === "c" && x.k === t.k);
    const long = t.long || n === 0 || (n === 1 && !(closed && unstressed(t.k)) && !(closed && j + 2 === toks.length && t.k === syls.length - 1 && String((accents || [])[t.k] || "").replace(/^:/, "") === "F"));
    const V = P.vowels[t.letters] || { long: t.letters, short: t.letters };
    t.ph = [t.letters === "e" && unstressed(t.k) && !t.long ? V.unstressed || V.short : long ? V.long : V.short];
  });
  // -ig at the word's end, or before its last consonants: ɪç
  toks.forEach((t, j) => {
    if (t.letters === "g" && toks[j - 1] && toks[j - 1].letters === "i" && toks.slice(j + 1).every((x) => x.kind === "c") && j > 1) { t.ph = [P.ig]; toks[j - 1].ph = [P.vowels.i.short]; }
  });
  // r: an unstressed -er (ə r, or ɐ), else rolled in an onset, as the pronunciation says in a coda
  toks.forEach((t, j) => {
    if (t.letters !== "r") return;
    const v = toks[j - 1], nx = toks[j + 1];
    const coda = !nx || nx.kind === "c" || nx.k !== t.k;
    if (v && v.kind === "v" && v.letters === "e" && unstressed(v.k) && coda && v.k === t.k) { v.ph = [P.r.er[0]]; t.ph = P.r.er.slice(1); return; }
    t.ph = [coda && v && v.kind === "v" ? P.r.coda : P.r.onset];
  });
  // b d g (v z) voiceless at a syllable's end: the last consonants of a syllable, before another syllable's or the end
  toks.forEach((t, j) => {
    if (t.kind !== "c" || !t.ph || t.ph.length !== 1) return;
    const nx = toks[j + 1], last = !nx || (nx.k !== t.k && nx.kind === "c") || (nx.kind === "c" && toks.slice(j + 1).every((x) => x.kind === "c") ) || !nx;
    const endOfSyl = !nx || nx.k !== t.k ? !(nx && nx.kind === "v") : nx.kind === "c" && !toks.slice(j + 1).some((x) => x.kind === "v" && x.k === t.k);
    if ((last || endOfSyl) && P.devoice[t.ph[0]] && !(nx && nx.kind === "v")) t.ph = [P.devoice[t.ph[0]]];
  });
  // each syllable's share: its consonants before its first vowel the onset, its vowels the nucleus, the rest the coda
  const out = syls.map(() => ({ onset: [], nucleus: [], coda: [] }));
  for (const t of toks) {
    if (!t.ph || !t.ph.length) continue;
    const S = out[t.k];
    if (t.kind === "v") S.nucleus.push(...t.ph);
    else if (t.ph.every((p) => (TABLE[p] || {}).kind === "vowel")) (S.nucleus.length ? S.coda : S.nucleus).push(...t.ph);   // a vocalized r
    else (S.nucleus.length ? S.coda : S.onset).push(...t.ph);
  }
  return out;
}

// ─── any language: what a line of sung syllables says ───

/**
 * The syllables (or morae) a tree sings, as written, in order → their phonemes, one {onset, nucleus, coda} each.
 * id: "grc" or "ja"; pron: one of pronunciations(id). Japanese is read as one text (a mora's sound depends on its
 * neighbours and its word: the syllables' word ends and line ends, given as `ends` [" ", " / ", ""…], say where); a
 * long vowel's second mora (R) has no note of its own in a tree — the note before holds it —, so it has none here.
 * German is read a word at a time (the syllables up to a word's end), each syllable's class (`accents`: "S", "U",
 * "Ue"…, the tree's :accent) saying where an e is a schwa.
 */
export function phonemesOf(id, syls, { pron, ends, accents } = {}) {
  const P = pronunciation(id, pron);
  if (id === "grc") return assimilate(syls.map((t) => syllablePhonemes(t, P)), P.assimilate || []);
  if (id === "ja") {
    const end = (i) => (ends && ends[i]) ?? " ";
    // (a moraic nasal before a vowel or y within its word is written n', as Hepburn writes it)
    const text = syls.map((s, i) => String(s || "") + (s === "n" && end(i) === "" && /^[aeiouyāīūēō]/.test(syls[i + 1] || "") ? "'" : "") + end(i)).join("");
    const units = engine("ja").readText(text).flatMap((line) => line.units);
    const ph = moraPhonemes(units, P).filter((_, k) => units[k].kind !== "R");
    if (ph.length !== syls.length) throw new Error(`the text reads as ${ph.length} morae, the tree sings ${syls.length}`);
    return ph;
  }
  if (id === "de") {
    const out = [];
    for (let i = 0; i < syls.length;) {
      let j = i;
      while (j < syls.length - 1 && ((ends && ends[j]) ?? " ") === "") j++;
      out.push(...germanWord(syls.slice(i, j + 1), (accents || []).slice(i, j + 1), P));
      i = j + 1;
    }
    return out;
  }
  throw new Error(`sing~ does not know how ${id} sounds yet`);
}

/** The table scaled for a voice of another size: every formant and frication centre × size (1 a middle voice). */
export function scaled(table, size = 1) {
  const out = {};
  for (const [k, ph] of Object.entries(table)) out[k] = { ...ph, F: ph.F.map((f) => (f == null ? null : Math.round(f * size))), FC: ph.FC ? Math.round(ph.FC * size) : ph.FC, FNZ: ph.FNZ ? Math.round(ph.FNZ * size) : ph.FNZ };
  return out;
}

export default { TABLE, pronunciations, pronunciation, phonemesOf, moraPhonemes, syllablePhonemes, assimilate, scaled };
