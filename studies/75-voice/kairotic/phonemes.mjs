// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 75 · voice: what each sound is, as data (discussions #467, #536). A syllable as written → its
// phonemes (onset, nucleus, coda), in a pronunciation chosen among reconstructions (Greek's: ../lang/grc.edn, in the
// shape of a language's :phonemes); each phoneme → the targets a formant voice aims at while it sounds (../lang/
// ipa.edn, the same for every language; tract.mjs turns them into curves, voice.dsp and noise.dsp sound them). A
// language whose own engine gives the phonemes (Japanese's morae, #536) hands them to the voice as they are.
//
// Nothing here is learnt: every number can be read and changed — the page shows the table as EDN and sings with
// what is edited. The values are the usual ones of formant synthesis (after Klatt 1980 and the vowel charts of
// Peterson & Barney), rounded, for a voice of middle size; `size` scales them for a smaller or larger voice.
//
// A phoneme: {kind: "vowel" | "stop" | "affricate" | "fricative" | "nasal" | "liquid" | "h",
//             F: [F1 F2 F3 F4] Hz and B: [B1 B2 B3 B4] Hz — where the tract is (a consonant's are its locus: where
//                the formants of the vowels next to it start from or go to; null: the neighbour's),
//             AV voicing 0–1, AH aspiration 0–1, AF frication 0–1, FC FB the frication's centre and bandwidth Hz,
//             ms its own duration (a consonant's; a vowel takes what the note leaves it),
//             a stop also: closure ms, burst (0–1), vot ms (the aspiration after the burst; long: φ θ χ),
//             an affricate: its closure and burst, then fric ms of frication; a nasal also: FNZ Hz, its antiformant}

import { wordSyllables } from "../../74-aoidos/kairotic/prosody.mjs";
import { loadEdn } from "./edn.mjs";

// the sounds, and Greek's pronunciations, are data: ../lang/ipa.edn and ../lang/grc.edn (discussion #536: a language
// as data; the voice reads its :phonemes)
export const TABLE = await loadEdn(new URL("../lang/ipa.edn", import.meta.url));
export const VOWELS = Object.fromEntries(Object.entries(TABLE).filter(([, p]) => p.kind === "vowel"));
export const CONSONANTS = Object.fromEntries(Object.entries(TABLE).filter(([, p]) => p.kind !== "vowel"));
export const GREEK = await loadEdn(new URL("../lang/grc.edn", import.meta.url));
export const PRONUNCIATIONS = GREEK.phonemes;

/** A syllable as written (a word's syllable, from aoidos's MEI or prosody.mjs) → {onset, nucleus, coda: [phoneme…]}.
 *  Text that is not Greek (or has no vowel) gives an empty syllable. */
export function syllablePhonemes(text, pron = "attic") {
  const P = PRONUNCIATIONS[pron] || PRONUNCIATIONS.attic;
  const clean = String(text || "").replace(/[^\p{L}\p{M}]/gu, "");
  const s = clean ? wordSyllables(clean)[0] : null;
  if (!s) return { onset: [], nucleus: [], coda: [] };
  const conv = (cs) => [...cs].flatMap((c) => P.letters[c] || []);
  const onset = conv(s.onset);
  if (s.rough && P.rough && !onset.length) onset.push(P.rough);
  return { onset, nucleus: (P.nuclei[s.vowel] || [...s.vowel].flatMap((v) => P.nuclei[v] || [])).slice(), coda: conv(s.coda) };
}

/** A line's syllables (texts) → their phonemes, with what depends on the next (the pronunciation's :assimilate: γ
 *  before a velar is ŋ, ἄγγελος). */
export function linePhonemes(texts, pron = "attic") {
  const P = PRONUNCIATIONS[pron] || PRONUNCIATIONS.attic;
  return assimilate(texts.map((t) => syllablePhonemes(t, pron)), P.assimilate || []);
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

/** The table scaled for a voice of another size: every formant and frication centre × size (1 a middle voice). */
export function scaled(table, size = 1) {
  const out = {};
  for (const [k, ph] of Object.entries(table)) out[k] = { ...ph, F: ph.F.map((f) => (f == null ? null : Math.round(f * size))), FC: ph.FC ? Math.round(ph.FC * size) : ph.FC, FNZ: ph.FNZ ? Math.round(ph.FNZ * size) : ph.FNZ };
  return out;
}

/** The table as EDN, as the page shows it to be read and edited: a map from each phoneme (a string) to its targets
 *  (kind a keyword, nil a value left to the neighbours). */
export function tableEdn(table = TABLE) {
  const v = (x) => (x === null || x === undefined ? "nil" : Array.isArray(x) ? "[" + x.map(v).join(" ") + "]" : typeof x === "string" ? ":" + x : String(x));
  const order = ["kind", "F", "B", "AV", "AH", "AF", "FC", "FB", "FNZ", "ms", "closure", "burst", "vot", "fric"];
  return "{" + Object.entries(table).map(([k, ph]) =>
    JSON.stringify(k) + " {" + order.filter((f) => ph[f] !== undefined).map((f) => `:${f} ${v(ph[f])}`).join(" ") + "}").join("\n ") + "}";
}
