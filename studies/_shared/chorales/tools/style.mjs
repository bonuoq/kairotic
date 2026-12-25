// SPDX-License-Identifier: MPL-2.0
// The chorale style of aoidos (discussion #536): how the sopranos of Bach's chorales move, learned as aoidos's Greek
// style was learned from Mesomedes (Study 74's style.mjs), and written for @kairotic/melopoeia as data:
//   node studies/_shared/chorales/tools/style.mjs            → packages/melopoeia/styles/chorale.edn
//   node studies/_shared/chorales/tools/style.mjs --check    (fails if the file is not what the corpus gives)
//
// - A phrase of phrases.json with its words in lyrics.json (the first text) is a melody aoidos could have written: a
//   syllable per syllable struck on a quarter, its beats the quarters it lasts, the soprano's pitch on each quarter
//   (its eighths left out: aoidos writes a note a beat). Its degrees are counted in the chorale's key, from the tonic
//   at the first of its octaves at or above C4 (G4 for G, C4 for C, B♭4 for B♭: the soprano's register). A phrase with a syllable on a weak eighth is left out.
// - The chorales with an even number calibrate, the odd ones are set aside to measure. The first phrase of a chorale
//   keeps aoidos's rule for the start, the last its rule for the end; the others neither.
// - The weights: Study 74's fit (the conditional logit of every note written, among those the hard rules allow, pulled
//   towards aoidos's own weights), first alone, then with the formula's weight beside them. A note out of the key (a
//   modulation's raised 4th, a minor key's raised 6th…) is not learned from, and is counted.
// - The formula: Study 74's learnFormula, the degrees of a line's last five syllables, the last line of a chorale
//   ("final") apart from the others ("cadence").
// The corpus is CC BY-NC-SA 4.0; the table counted from it is MPL-2.0 and says so (THIRD_PARTY.md).

import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as AO from "../../../../packages/melopoeia/assets/aoidos.mjs";
import * as R1 from "../../../../packages/rules/assets/rules.mjs";
import * as R2 from "../../../../packages/rules/assets/systems.mjs";
import * as R3 from "../../../../packages/rules/assets/soft.mjs";
import * as R4 from "../../../../packages/rules/assets/canon.mjs";
import * as R5 from "../../../../packages/rules/assets/tonal.mjs";
import { choicesOf, fit, score, learnFormula } from "../../../74-aoidos/kairotic/style.mjs";

AO.use({ ...R1, ...R2, ...R3, ...R4, ...R5 });
const here = dirname(fileURLToPath(import.meta.url));
const data = join(here, "..");
export const target = join(here, "..", "..", "..", "..", "packages", "melopoeia", "styles", "chorale.edn");

export const AMBITUS = [-5, 12], MAX_REPEAT = 8, TONIC_FROM = 60;
/** How many octaves above aoidos's tonic (G2 for G, E3 for E) the soprano's is: the first at or above C4 (TONIC_FROM). */
export const octavesUp = (K) => Math.ceil((TONIC_FROM - K.midi(0, 0)) / 12);
// (the classes that bear a stress: a word's stressed syllable, a heavy suffix's, a lexical monosyllable)
export const STRESSED = ["S", "S2", "C"];
// (every soft rule at weight 1, as the fit reads them: Study 74's way)
const ONES = Object.fromEntries([...Object.keys(R3.defaultWeights()), ...Object.keys(AO.prosodyWeights()), "formula", "stress-height"].map((id) => [id, 1]));

/** A phrase and its words → aoidos's time ({syllables, beats: the soprano's MIDI a quarter}), or null. */
export function pieceOf(p, ly) {
  const qs = ly.texts[0].quarters, sop = p.lines.soprano;
  if (qs.some((q) => q.off)) return null;
  const at = (t) => { for (const [s, m, d] of sop) if (t >= s - 1e-9 && t < s + d - 1e-9) return m; return null; };
  const syllables = [], beats = [];
  let word = 0;
  qs.forEach((q, i) => {
    if (q.state === "new" && q.syl) {
      syllables.push({ text: q.syl, accent: null, word, line: 0, first: q.kind === "begin" || q.kind === "single",
                       last: q.kind === "end" || q.kind === "single", lineEnd: false, beats: 1, stressed: STRESSED.includes(q.stress) });
      if (q.kind === "end" || q.kind === "single") word++;
    } else if (syllables.length) syllables[syllables.length - 1].beats++;
    else return;
    beats.push(at(i));
  });
  if (!syllables.length || beats.some((m) => m === null)) return null;
  syllables[syllables.length - 1].lineEnd = true;
  return { syllables, beats };
}

/** The phrases, each {p, piece, first, final, calib (an even chorale)}. */
export function phrases() {
  const P = JSON.parse(readFileSync(join(data, "phrases.json"))).phrases, L = JSON.parse(readFileSync(join(data, "lyrics.json"))).phrases;
  const byId = new Map(P.map((p) => [p.id, p])), last = new Map();
  for (const p of P) last.set(p.chorale, Math.max(last.get(p.chorale) || 0, +p.id.split("-")[1]));
  const out = [];
  for (const [id, ly] of Object.entries(L)) {
    const p = byId.get(id);
    if (!p || !ly.texts || !ly.texts[0]) continue;
    const piece = pieceOf(p, ly);
    if (piece) out.push({ p, piece, first: id.endsWith("-1"), final: +id.split("-")[1] === last.get(p.chorale), calib: p.chorale % 2 === 0 });
  }
  return out;
}

/** Each phrase as aoidos and its melody: {A, U (a code a beat), skip, final}. */
export function engines(set, opts = {}) {
  return set.map(({ p, piece, first, final }) => {
    const key = { tonic: p.key.tonic, mode: p.key.mode }, K = R5.keyOf(key);
    const rules = { start: first ? { degrees: opts.starts || [-3, 0, 2, 4, 7] } : { off: true },
                    final: final ? { degrees: opts.finals || [0, 7] } : { off: true } };
    const { starts, finals, stress, ...o } = opts; o.stress = stress;
    const A = AO.aoidos({ time: piece.syllables, key, ambitus: AMBITUS, maxRepeat: MAX_REPEAT, melisma: 3, rules, weights: { ...ONES, "stress-height": o.stress ? 1 : 0 }, ...o });
    const U = piece.beats.map((m) => { const dr = R5.degreeOf(K, m - 12 * octavesUp(K)); return dr ? R5.codeOf3(dr.d, dr.r) : undefined; });
    return { A, U, skip: [], final };
  });
}

const round = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +v.toFixed(2)]));

/** The style, counted: {weights, formula, measured {…}}. */
export function countStyle() {
  const all = phrases(), calib = all.filter((x) => x.calib), aside = all.filter((x) => !x.calib);
  const ok = (c) => c.obs >= 0;
  // the degrees a chorale starts on (each at least 1 % of the calibration's) and ends on (5 %: the tonic; the soprano's
  // other endings, a 3rd or a 5th over the tonic's chord, need the other voices)
  const degreesAt = (set, at, share) => { const n = {}; for (const x of set) { const K = R5.keyOf({ tonic: x.p.key.tonic, mode: x.p.key.mode }); const r = R5.degreeOf(K, at(x.piece.beats) - 12 * octavesUp(K)); if (r && !r.r) n[r.d] = (n[r.d] || 0) + 1; }
    const N = Object.values(n).reduce((a, b) => a + b, 0); return Object.keys(n).map(Number).filter((d) => n[d] >= share * N).sort((a, b) => a - b); };
  const starts = degreesAt(calib.filter((x) => x.first), (b) => b[0], 0.01), finals = degreesAt(calib.filter((x) => x.final), (b) => b[b.length - 1], 0.05);
  const E = engines(calib, { starts, finals });
  const C0 = E.flatMap((e) => choicesOf(e).choices), CH = C0.filter(ok);
  const F = fit(CH);
  const formula = learnFormula(E, (line, pi) => (E[pi].final ? "final" : "cadence"));
  const CF = engines(calib, { formula, starts, finals }).flatMap((e) => choicesOf(e).choices).filter(ok);
  const FF = fit(CF, { w0: { ...F.w, formula: 1 } });
  const weights = round(FF.w);
  // the stress-height rule, off by default: its weight fitted beside the others, and what it changes in the notes set aside
  const CS = engines(calib, { formula, starts, finals, stress: true }).flatMap((e) => choicesOf(e).choices).filter(ok);
  const FS = fit(CS, { w0: { ...FF.w, "stress-height": 0 } });
  const EA = engines(aside, { formula, starts, finals });
  const A0 = EA.flatMap((e) => choicesOf(e).choices), CA = A0.filter(ok);
  const CAS = engines(aside, { formula, starts, finals, stress: true }).flatMap((e) => choicesOf(e).choices).filter(ok);
  const uniform = CA.reduce((a, c) => a - Math.log(c.cands.length), 0) / CA.length;
  const own = score(CA, { ...R3.defaultWeights(), ...AO.prosodyWeights() }), learned = score(CA, weights), withStress = score(CAS, round(FS.w));
  return {
    weights, formula, starts, finals, stressHeight: +FS.w["stress-height"].toFixed(2),
    measured: { phrases: [calib.length, aside.length], choices: [CH.length, CA.length], outOfKey: [C0.length - CH.length, A0.length - CA.length],
                uniform: +uniform.toFixed(3), own: +own.perChoice.toFixed(3), learned: +learned.perChoice.toFixed(3), cheapest: learned.first,
                withStress: +withStress.perChoice.toFixed(3) },
  };
}

const ednMap = (o) => "{" + Object.entries(o).sort(([a], [b]) => (isNaN(a) || isNaN(b) ? a.localeCompare(b) : a - b))
  .map(([k, v]) => (isNaN(k) ? ":" + k : k) + " " + v).join(" ") + "}";

/** The style file's text. */
export function styleEdn(S) {
  const m = S.measured, f = S.formula;
  return [
    ";; SPDX-License-Identifier: MPL-2.0",
    ";; The chorale style of aoidos (discussion #536): how the sopranos of Bach's chorales move, counted by the tool",
    ";; style.mjs beside the chorales in Kairotic's studies, from the Chorale Corpus' words on Craig Stuart Sapp's edition",
    ";; of the 370 chorales, both CC BY-NC-SA 4.0; this table, only numbers counted from them, is MPL-2.0 (THIRD_PARTY.md).",
    ";; Do not edit it: change the tool and run it again.",
    `;; Calibrated on ${m.phrases[0]} phrases (the even chorales, ${m.choices[0]} notes), measured on ${m.phrases[1]} (the odd ones, ${m.choices[1]} notes):`,
    `;; the log-likelihood of a written note, a choice, ${m.learned} (aoidos's own weights ${m.own}, every allowed note alike ${m.uniform});`,
    `;; the written note the cheapest in ${m.cheapest} of ${m.choices[1]}. Notes out of the key, not learned from: ${m.outOfKey[0]} and ${m.outOfKey[1]}.`,
    "{:name \"chorale\"",
    " :source \"the sopranos of Bach's chorales, with the words he set (Chorale Corpus, CC BY-NC-SA 4.0)\"",
    ` :ambitus [${AMBITUS.join(" ")}]  ; degrees from the tonic`,
    ` :tonic-from ${TONIC_FROM}     ; degree 0, the tonic, sounds at the first of its octaves at or above this MIDI note (C4): G4, C4, B♭4`,
    ` :max-repeat ${MAX_REPEAT}`,
    ` :rules {:start {:degrees [${S.starts.join(" ")}]} :final {:degrees [${S.finals.join(" ")}]}}  ; where the chorales start (each at least 1 %) and end (5 %: the soprano's other endings need the other voices)`,
    ` :stress-height ${S.stressHeight}  ; the rule's weight when it is on (off by default): fitted beside the others; with it the notes set aside ${m.withStress} a choice`,
    ` :melisma 1          ; a note a syllable, as the chorales mostly sing`,
    ` :weights ${ednMap(S.weights)}`,
    " :formula {:cadence [" + f.cadence.map(ednMap).join("\n                      ") + "]",
    "           :final [" + f.final.map(ednMap).join("\n                   ") + "]",
    `           :recite ${ednMap(f.recite)}`,
    `           :last ${ednMap(f.last)}`,
    `           :unseen ${f.unseen}}}`,
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const text = styleEdn(countStyle());
  if (process.argv.includes("--check")) {
    const now = readFileSync(target, "utf8");
    if (now !== text) { console.error("✗ " + target + " is not what the corpus gives: run the tool again"); process.exit(1); }
    console.log("✓ " + target);
  } else { writeFileSync(target, text); console.log("✓ " + target); }
}
