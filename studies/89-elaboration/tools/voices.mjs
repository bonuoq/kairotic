// SPDX-License-Identifier: MPL-2.0
// Study 89 · step 4 counted on the held-out chorales (discussion #731): the alto and the tenor bach-4 writes between the
// soprano and the line step 2 chose, its figures obeyed, beside Bach's. How many phrases have voices, how many lines
// step 2 refuses because none fit under them, and how the inner voices move and lie (the cheapest realization, no draw).
// Calibration only: what is habitual.
// With --traits, how often Bach's voices do what step 4 lets as traits (voices.cljc's trait-rates), on the calibration
// chorales, a quarter at a time: 7th chords, complete or with a tone left out, among them.
//   node studies/89-elaboration/tools/voices.mjs [--limit N] [--chorales 5,10,15]
//   node studies/89-elaboration/tools/voices.mjs --traits
import { chorales, heldOut } from "./corpus.mjs";
import * as P from "../kairotic/plan.mjs";
import * as B from "../kairotic/bass.mjs";
import * as V from "../kairotic/voices.mjs";
import * as core from "../kairotic/core.mjs";
import { tables } from "../kairotic/cadence_tables.mjs";
import * as S from "../kairotic/schemata.mjs";
import * as PM from "../../../packages/cac/assets/partimento.mjs";

if (process.argv.includes("--traits")) {
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const tonic = (k) => { const m = /^([A-G])([#b]?)/.exec(k); return (PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12) % 12; };
  let q = 0, n = 0; const c = { "tenor-above-alto": 0, "alto-above-soprano": 0, "soprano-alto-apart": 0, "alto-tenor-apart": 0, "leading-tone-doubled": 0 };
  for (const ch of chorales().filter((x) => !heldOut(x.chorale))) for (const p of ch.phrases) { n++; p.satb.forEach(([s, a, t, b], i) => { q++;
    if (t > a) c["tenor-above-alto"]++; if (a > s) c["alto-above-soprano"]++; if (s - a > 12) c["soprano-alto-apart"]++; if (a - t > 12) c["alto-tenor-apart"]++;
    const lt = (tonic(p.keys[i]) + 11) % 12; if ([s, a, t, b].filter((m) => ((m % 12) + 12) % 12 === lt).length >= 2) c["leading-tone-doubled"]++; }); }
  // an inverted 7th chord with a tone left out (and complete): the four voices' pitch classes read as a 7th chord
  const m = (x) => ((x % 12) + 12) % 12;
  const seventh = (sq) => { const S = new Set(sq.map(m));
    for (const r of S) { const iv = [...S].map((p) => m(p - r)), th = iv.find((x) => x === 3 || x === 4), fi = iv.find((x) => x === 6 || x === 7 || x === 8);
      const sv = iv.find((x) => x === 10 || x === 11 || (x === 9 && iv.includes(3) && iv.includes(6)));
      if (sv == null || (th == null && fi == null) || !iv.every((x) => [0, th, fi, sv].includes(x))) continue;
      const inv = { 0: "7", [th]: "6/5", [fi]: "6/4/3", [sv]: "4/2" }[m(sq[3] - r)];
      return `${inv} ${th == null ? "without its 3rd" : fi == null ? "without its 5th" : "complete"}`; }
    return null; };
  const sv = {};
  for (const ch of chorales().filter((x) => !heldOut(x.chorale))) for (const p of ch.phrases) for (const sq of p.satb) { const k = seventh(sq); if (k) sv[k] = (sv[k] || 0) + 1; }
  Object.assign(c, sv);
  console.log(`${n} phrases, ${q} quarters (calibration)`);
  for (const [k, v] of Object.entries(c)) console.log(`  ${k.padEnd(22)} ${v} (${(v / q).toFixed(5)})`);
  process.exit(0);
}
const li = process.argv.indexOf("--limit"), limit = li > 0 ? Number(process.argv[li + 1]) : Infinity;
const ci = process.argv.indexOf("--chorales"), only = ci > 0 ? process.argv[ci + 1].split(",").map(Number) : null;
const cs = chorales().filter((c) => (only ? only.includes(c.chorale) : heldOut(c.chorale))).slice(0, limit);
const SK = S.skeletons(PM);
const acc = { seventh: 0, phrases: 0, voiced: 0, noLine: 0, noVoices: 0, refused: 0, lines: 0, alts: 0, ms: 0, counts: [] };
const why = {}, moves = { engine: {}, Bach: {} }, lie = { engine: [0, 0, 0, 0], Bach: [0, 0, 0, 0] };
const cls = (d) => (d === 0 ? "held" : d <= 2 ? "step" : d <= 4 ? "third" : "wider");
const tally = (who, satb) => {
  for (const v of [1, 2]) for (let t = 1; t < satb.length; t++) { const k = cls(Math.abs(satb[t][v] - satb[t - 1][v])); moves[who][k] = (moves[who][k] || 0) + 1; }
  for (const q of satb) { lie[who][0] += q[0] - q[1]; lie[who][1] += q[1] - q[2]; lie[who][2] += q[2] - q[3]; lie[who][3]++; }
};
for (const ch of cs) {
  const t0 = performance.now();
  const pr = V.problem(B.problem(P.problem(ch.key, ch.phrases, tables))); pr.given.partimento = PM; pr.given.skeletons = SK;
  const out = core.solve(pr, { weights: {}, off: [] }, {});
  acc.ms += performance.now() - t0;
  const bass = out.trace.filter((e) => e.step === "bass");
  for (const e of bass) { acc.refused += e.refused.filter((j) => j.refused.rule === "bass/inner-voices" || j.refused.rule === "bass/seventh-prepared").length;
                          acc.seventh += e.refused.filter((j) => j.refused.rule === "bass/seventh-prepared").length; acc.lines += e.remain; }
  out.trace.filter((e) => e.step === "voices").forEach((e, i) => {
    acc.phrases++;
    const line = out.chosen.bass[i];
    if (!line) { acc.noLine++; return; }
    if (e.chosen == null) {
      acc.noVoices++;
      const f = V.inner_fit({ given: out.given, fixed: out.chosen, index: i }, ch.phrases[i], line);
      const w = (f.why || "?").replace(/^.*: quarter \d+, /, ""); why[w] = (why[w] || 0) + 1; return;
    }
    acc.voiced++; acc.alts += e.remain;
    const c = e.alternatives[e.chosen].cand; if (c.count != null) acc.counts.push(Number(c.count));
    tally("engine", c.satb); tally("Bach", ch.phrases[i].satb);
  });
  process.stderr.write(".");
}
const f = (x) => x.toFixed(1), pct = (o) => { const n = Object.values(o).reduce((a, b) => a + b, 0); return (k) => f((100 * (o[k] || 0)) / n); };
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };
console.log(`\n${cs.length} chorales (held out), ${acc.phrases} phrases, the cheapest of everything (no draw); ${(acc.ms / cs.length / 1000).toFixed(1)} s a chorale`);
console.log(`alto and tenor written: ${acc.voiced}; no line: ${acc.noLine}; no voices under the line (none fitted any line): ${acc.noVoices}`);
if (acc.noVoices) console.log(`  where they stop: ${Object.entries(why).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join("; ")}`);
console.log(`lines refused for want of voices: ${f(acc.refused / acc.phrases)} a phrase, ${f(acc.seventh / acc.phrases)} of them a 7th no voice can prepare (bass/seventh-prepared) (${f(acc.lines / acc.phrases)} left); realizations drawn ${f(acc.alts / Math.max(1, acc.voiced))}, counted in all: median ${med(acc.counts)} (${acc.counts.length} counted in time)`);
const me = pct(moves.engine), mb = pct(moves.Bach);
console.log(`inner voices' moves   engine  Bach`);
for (const k of ["held", "step", "third", "wider"]) console.log(`  ${k.padEnd(8)}          ${me(k).padStart(6)} ${mb(k).padStart(6)} %`);
const L = (w, k) => f(lie[w][k] / lie[w][3]);
console.log(`apart (semitones), engine / Bach: soprano–alto ${L("engine", 0)} / ${L("Bach", 0)}, alto–tenor ${L("engine", 1)} / ${L("Bach", 1)}, tenor–bass ${L("engine", 2)} / ${L("Bach", 2)}`);
