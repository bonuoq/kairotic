// SPDX-License-Identifier: MPL-2.0
// Study 89 · how the cadence step does on the held-out chorales (discussion #731, how it is measured, 2): every
// chorale whose number is a multiple of 5, never counted in the tables. Each chorale is run as the engine runs it (each
// phrase after the cadence it chose for the one before); for each phrase, where in its ranking the first candidate that
// sounds Bach's notes is (the reader is cadences.cljc's matches?, the same that counted the tables). Against two others:
// uniform (any candidate left, alike) and each counted rule switched off in turn.
//   node studies/89-elaboration/tools/measure.mjs [held-out|calibration] [--rules]
import { chorales, heldOut } from "./corpus.mjs";
import * as C from "../kairotic/cadences.mjs";
import * as core from "../kairotic/core.mjs";
import { tables } from "../kairotic/cadence_tables.mjs";

const which = process.argv[2] || "held-out";
const set = chorales().filter((c) => (which === "held-out") === heldOut(c.chorale));

export function measure(style) {
  let n = 0, said = 0, top1 = 0, top3 = 0, remain = 0, uniform = 0, rank = 0, close1 = 0;
  for (const ch of set) {
    const { trace } = core.solve(C.problem(ch.key, ch.phrases, tables), style, {});
    trace.forEach((e, i) => {
      n++; remain += e.remain;
      const sat = ch.phrases[i].satb;
      const hits = e.alternatives.map((a, k) => (C.matches_QMARK_(a.cand, sat) ? k : -1)).filter((k) => k >= 0);
      // the close alone: the first candidate's last two bass notes and last chord's root are his, whatever comes before
      const c0 = e.alternatives[0] && e.alternatives[0].cand;
      if (c0 && e.alternatives.some((a) => C.matches_QMARK_(a.cand, sat) && a.cand.abs[1] === c0.abs[1] && a.cand.abs[2] === c0.abs[2])) close1++;
      if (!hits.length) return;
      said++; rank += hits[0] + 1;
      if (hits[0] === 0) top1++;
      if (hits[0] < 3) top3++;
      uniform += hits.length / e.remain;
    });
  }
  return { n, said, top1, top3, remain: remain / n, uniform, rank: rank / said, close1 };
}

const pct = (a, b) => `${(100 * a / b).toFixed(1)}%`;
const all = measure({ weights: {}, off: [] });
console.log(`${which}: ${set.length} chorales, ${all.n} phrases, one run each (the cheapest; no draws)`);
console.log(`  Bach's cadence among those left: ${all.said} (${pct(all.said, all.n)}); ${all.remain.toFixed(0)} candidates left a phrase on average`);
console.log(`  first: ${all.top1} (${pct(all.top1, all.n)}); among the first three: ${all.top3} (${pct(all.top3, all.n)}); his mean rank ${all.rank.toFixed(1)}`);
console.log(`  the first candidate's close alone (its last two bass notes, whatever the approach and the figure) his: ${all.close1} (${pct(all.close1, all.n)})`);
console.log(`  uniform among those left, first: ${all.uniform.toFixed(1)} expected (${pct(all.uniform, all.n)})`);
if (!process.argv.includes("--rules")) process.exit(0);
console.log("  each counted rule off in turn (first / first three):");
for (const r of [...C.counted_rules.map((r) => r.id), "cadence/soprano-antepenult"]) {
  const m = measure({ weights: {}, off: [r] });
  console.log(`    ${r.padEnd(28)} ${pct(m.top1, m.n)} / ${pct(m.top3, m.n)}`);
}
