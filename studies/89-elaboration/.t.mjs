import { chorales } from "./tools/corpus.mjs";
import * as P from "./kairotic/plan.mjs";
import * as B from "./kairotic/bass.mjs";
import * as S from "./kairotic/schemata.mjs";
import * as core from "./kairotic/core.mjs";
import { tables } from "./kairotic/cadence_tables.mjs";
import * as PM from "../../packages/cac/assets/partimento.mjs";
const ch = chorales().find((c) => c.chorale === Number(process.argv[2] || 47));
const sk = S.skeletons(PM); console.log(sk.length, "skeletons", sk.map((s) => s.id + ":" + s.notes.length).join(" "));
const pr = B.problem(P.problem(ch.key, ch.phrases, tables)); pr.given.partimento = PM; pr.given.skeletons = sk;
const t0 = performance.now();
const out = core.solve(pr, { weights: {}, off: [] }, {});
console.log("ms", Math.round(performance.now() - t0));
out.trace.filter((e) => e.step === "bass").forEach((e, i) => {
  const src = {}; e.alternatives.forEach((a) => (src[a.cand.source] = (src[a.cand.source] || 0) + 1));
  const bt = B.bach_traits(pr.given.key, ch.phrases[i].satb);
  console.log(i + 1, e.remain, JSON.stringify(src), "| Bach chrom", bt.chromatic, "applied", bt.applied);
  e.alternatives.filter((a) => a.cand.source !== "bridge").slice(0, 3).forEach((a, k) => console.log("   ", a.cost.toFixed(1), "rank", e.alternatives.indexOf(a) + 1, a.cand["source-why"], "| chrom", a.cand.traits.chromatic, "applied", a.cand.traits.applied));
});
console.log("--- applied variants");
out.trace.filter((e) => e.step === "bass").forEach((e, i) => e.alternatives.filter((a) => a.cand.source.endsWith("+applied")).forEach((a) =>
  console.log(i + 1, "rank", e.alternatives.indexOf(a) + 1, a.cost.toFixed(1), a.cand.source, a.cand.bass.join(" "), a.cand.figures.join(" "), "chrom", a.cand.traits.chromatic, "applied", a.cand.traits.applied)));
