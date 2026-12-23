// SPDX-License-Identifier: MPL-2.0
// Study 89 · coverage (discussion #731, how it is measured, 1): of Bach's cadences, how many the catalogue can say at
// all. For every phrase, the candidates whose notes are his (cadences.cljc's matches?, the reader the engine judges
// with); a phrase is covered when one of them passes every hard rule. The rest are listed by why: no formula of the
// catalogue sounds his notes, or a hard rule refuses each that does (named). Hard rules only: costs play no part.
//   node studies/89-elaboration/tools/coverage.mjs [calibration|held-out|all] [examples]
import { chorales, heldOut } from "./corpus.mjs";
import * as C from "../kairotic/cadences.mjs";
import * as core from "../kairotic/core.mjs";
import * as T from "../kairotic/tonal.mjs";

const which = process.argv[2] || "calibration", shown = Number(process.argv[3] || 0);
const set = chorales().filter((c) => which === "all" || (which === "held-out") === heldOut(c.chorale));
const style = { weights: {}, off: [] };
let n = 0, covered = 0;
const why = new Map(), shapes = new Map(), examples = new Map();
for (const ch of set) {
  const problem = C.problem(ch.key, ch.phrases, {});
  const step = problem.steps[0];
  ch.phrases.forEach((p, i) => {
    n++;
    const cands = C.candidates(T.read_key(ch.key), p.soprano);
    const end = p.satb.slice(-3);
    const mine = cands.filter((c) => C.matches_QMARK_(c, p.satb));
    const ctx = { given: problem.given, place: p, index: i, chosen: [] };
    const judged = mine.map((c) => core.judge(C.all_hard_rules, style, ctx, c));
    if (judged.some((j) => !j.refused)) { covered++; return; }
    const home = T.read_key(ch.key);
    const k = mine.length ? "refused by " + [...new Set(judged.map((j) => j.refused.rule))].join(" / ")
                          : "no formula sounds it";
    why.set(k, (why.get(k) || 0) + 1);
    if (!mine.length) { const lk = T.read_key(p.keys[p.keys.length - 1]);
      const s = `${lk.mode}|${end.map((q) => T.deg(lk, q[3])).join(",")}`; shapes.set(s, (shapes.get(s) || 0) + 1); }
    if (!examples.has(k)) examples.set(k, []);
    examples.get(k).push(`${p.id} (${p.keys[p.keys.length - 1]}): bass ${end.map((q) => q[3]).join(" ")}, soprano ${end.map((q) => q[0]).join(" ")}`);
  });
}
console.log(`${which}: ${set.length} chorales, ${n} phrases; Bach's cadence said by the catalogue in ${covered} (${(100 * covered / n).toFixed(1)}%)`);
for (const [k, v] of [...why].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${v} (${(100 * v / n).toFixed(1)}%) ${k}`);
  for (const e of (examples.get(k) || []).slice(0, shown)) console.log(`      ${e}`);
}
if (shapes.size) console.log("  the bass of those no formula sounds, over the key the corpus reads (kern.mjs), most common first:\n   ",
  [...shapes].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([s, v]) => `${s} ${v}`).join("; "));
