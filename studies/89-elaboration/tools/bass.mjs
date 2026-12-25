// SPDX-License-Identifier: MPL-2.0
// Study 89 · step 2 counted on the held-out chorales (discussion #731): the engine's whole bass beside Bach's, under
// the cadences step 1 chose. What the line does (how it moves, where it lies, which member of the cadence's family it
// takes before the cadence) and how near Bach's it comes where the cadence is his. Calibration only: what is habitual.
// And the traits of the lines each source offers (the bridge's cheapest, the cheapest through a schema, the cheapest
// with applied dominants, the cheapest carrying a figure of counterpoint) beside Bach's, read from his four voices.
//   node studies/89-elaboration/tools/bass.mjs [--all] [--limit N] [--chorales 47,110,267]
import { chorales, heldOut } from "./corpus.mjs";
import * as P from "../kairotic/plan.mjs";
import * as B from "../kairotic/bass.mjs";
import * as core from "../kairotic/core.mjs";
import { tables } from "../kairotic/cadence_tables.mjs";
import { bassMovesOf } from "../../76-continuo/kairotic/under.mjs";
import * as S from "../kairotic/schemata.mjs";
import * as PM from "../../../packages/cac/assets/partimento.mjs";

const all = process.argv.includes("--all"), li = process.argv.indexOf("--limit"), limit = li > 0 ? Number(process.argv[li + 1]) : Infinity;
const pc = (m) => ((m % 12) + 12) % 12;
const ci = process.argv.indexOf("--chorales"), only = ci > 0 ? process.argv[ci + 1].split(",").map(Number) : null;
const cs = chorales().filter((c) => (only ? only.includes(c.chorale) : all || heldOut(c.chorale))).slice(0, limit);
const SK = S.skeletons(PM);
const TR = { bridge: {}, schema: {}, applied: {}, counterpoint: {}, Bach: {} }, TN = { bridge: 0, schema: 0, applied: 0, counterpoint: 0, Bach: 0 };
const addT = (k, tr) => { if (!tr) return; TN[k]++; for (const x of ["chromatic", "applied", "leaps", "octaves", "contrary", "parallel", "range", "pcs", "moves"]) TR[k][x] = (TR[k][x] || 0) + (tr[x] || 0); };
let withSchema = 0, schemaRank = 0, withFigure = 0, figureRank = 0; const figures = {};
const JE = {}, JB = {}; let nJ = 0;
const E = [], Bh = [], noneIds = [], acc = { phrases: 0, lines: 0, none: 0, loose: 0, keptAnte: 0, inside: 0, samePc: 0, quarters: 0, sameNote: 0, bachDrawn: 0, ms: 0,
  rangeE: 0, rangeB: 0, lowE: 0, lowB: 0, highE: 0, highB: 0, famSize: 0 };
for (const ch of cs) {
  const t0 = performance.now();
  const pr = B.problem(P.problem(ch.key, ch.phrases, tables)); pr.given.partimento = PM; pr.given.skeletons = SK;
  const out = core.solve(pr, { weights: {}, off: [] }, {});
  acc.ms += performance.now() - t0;
  // across each fermata: the engine's join and Bach's
  const chosenLines = out.trace.filter((e) => e.step === "bass").map((e) => e.alternatives[e.chosen]?.cand.bass);
  for (let i = 0; i + 1 < chosenLines.length; i++) if (chosenLines[i] && chosenLines[i + 1]) {
    nJ++; const ke = B.join_class(chosenLines[i].at(-1), chosenLines[i + 1][0]), kb = B.join_class(ch.phrases[i].satb.at(-1)[3], ch.phrases[i + 1].satb[0][3]);
    JE[ke] = (JE[ke] || 0) + 1; JB[kb] = (JB[kb] || 0) + 1; }
  out.trace.filter((e) => e.step === "bass").forEach((e, i) => {
    acc.phrases++;
    const a = e.alternatives[e.chosen], c = out.chosen.cadences[i], p = ch.phrases[i];
    if (!a || !c) { acc.none++; noneIds.push(p.id); return; }
    const bass = a.cand.bass, bach = p.satb.map((q) => q[3]), n = bass.length, q = B.quarters(n, c.hold || 0);
    acc.lines += e.remain; if (a.cand.loose) acc.loose++;
    const firstOf = (f) => e.alternatives.findIndex((x) => f(x.cand.source));
    const isFig = (s) => s.startsWith("counterpoint/");
    const bi = firstOf((s) => s === "bridge"), si = firstOf((s) => s !== "bridge" && s !== "join" && !isFig(s) && !s.endsWith("+applied")), ai = firstOf((s) => s.endsWith("+applied")), fi = firstOf(isFig);
    if (fi >= 0) { addT("counterpoint", e.alternatives[fi].cand.traits); withFigure++; figureRank += fi + 1; }
    for (const s of new Set(e.alternatives.map((x) => x.cand.source).filter(isFig))) figures[s] = (figures[s] || 0) + 1;
    if (bi >= 0) addT("bridge", e.alternatives[bi].cand.traits);
    if (si >= 0) { addT("schema", e.alternatives[si].cand.traits); withSchema++; schemaRank += si + 1; }
    if (ai >= 0) addT("applied", e.alternatives[ai].cand.traits);
    addT("Bach", B.bach_traits(pr.given.key, p.satb));
    if (pc(bass[q[0]]) === c.abs[0]) acc.keptAnte++;
    acc.famSize += B.family(pr.steps[1], { given: pr.given, fixed: out.chosen, index: i }, p, c).length;
    E.push(bass); Bh.push(bach);
    const rng = (xs) => Math.max(...xs) - Math.min(...xs);
    acc.rangeE += rng(bass); acc.rangeB += rng(bach); acc.lowE += Math.min(...bass); acc.lowB += Math.min(...bach); acc.highE += Math.max(...bass); acc.highB += Math.max(...bach);
    // where the cadence is Bach's (his last two basses, his one before), how near the rest of the line comes
    if ([0, 1, 2].every((k) => pc(bach[q[k]]) === c.abs[k])) {
      acc.inside++;
      for (let t = 0; t < q[0]; t++) { acc.quarters++; if (pc(bass[t]) === pc(bach[t])) acc.samePc++; if (bass[t] === bach[t]) acc.sameNote++; }
      if (e.alternatives.some((x) => x.cand.bass.every((m, t) => m === bach[t]))) acc.bachDrawn++;
    }
  });
  process.stderr.write(".");
}
const me = bassMovesOf(...E).pct, mb = bassMovesOf(...Bh).pct, f = (x) => x.toFixed(1), N = acc.phrases - acc.none;
console.log(`\n${cs.length} chorales${all ? "" : " (held out)"}, ${acc.phrases} phrases, the cheapest of everything (no draw); ${(acc.ms / cs.length / 1000).toFixed(1)} s a chorale`);
console.log(`no line: ${acc.none} (${noneIds.join(", ")}); chords freed (no line under step 1's chords): ${acc.loose}; lines a phrase: ${f(acc.lines / N)}`);
console.log(`before the cadence: step 1's bass kept in ${f((100 * acc.keptAnte) / N)} % (family of ${f(acc.famSize / N)} notes on average)`);
console.log(`moves      engine  Bach`);
for (const k of ["held", "step", "third", "wider"]) console.log(`  ${k.padEnd(8)} ${f(me[k]).padStart(6)} ${f(mb[k]).padStart(6)} %`);
console.log(`range (semitones) ${f(acc.rangeE / N)} / ${f(acc.rangeB / N)}; lowest ${f(acc.lowE / N)} / ${f(acc.lowB / N)}; highest ${f(acc.highE / N)} / ${f(acc.highB / N)} (MIDI)`);
console.log(`where the cadence is Bach's (${acc.inside} phrases), before it: same pitch class ${f((100 * acc.samePc) / acc.quarters)} %, same note ${f((100 * acc.sameNote) / acc.quarters)} %; his whole line among the lines drawn: ${acc.bachDrawn}`);
console.log(`lines through a schema in ${withSchema} phrases (the first of them ${f(schemaRank / Math.max(1, withSchema))}.º on average)`);
console.log(`across the fermata (${nJ} joins), engine / Bach %: ${["same", "octave", "step", "third", "fourth-fifth", "sixth-seventh", "wider"].map((k) => `${k} ${f((100 * (JE[k] || 0)) / nJ)} / ${f((100 * (JB[k] || 0)) / nJ)}`).join(", ")}`);
console.log(`lines carrying a figure of counterpoint in ${withFigure} phrases (the first of them ${f(figureRank / Math.max(1, withFigure))}.º on average); phrases with each: ${Object.entries(figures).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k.replace("counterpoint/", "")} ${v}`).join(", ")}`);
console.log(`traits a phrase    ${["chromatic", "applied", "leaps", "octaves", "contrary", "parallel", "range", "pcs"].map((x) => x.padStart(9)).join("")}`);
for (const k of ["bridge", "schema", "applied", "counterpoint", "Bach"]) console.log(`  ${(k === "bridge" ? "bridge, cheapest" : k === "schema" ? "schema, cheapest" : k === "applied" ? "+ applied, cheapest" : k === "counterpoint" ? "figure, cheapest" : "Bach").padEnd(20)}${["chromatic", "applied", "leaps", "octaves", "contrary", "parallel", "range", "pcs"].map((x) => (TR[k][x] / Math.max(1, TN[k])).toFixed(2).padStart(9)).join("")}  (${TN[k]} phrases)`);
