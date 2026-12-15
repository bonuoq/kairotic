// SPDX-License-Identifier: MPL-2.0
// Study 71 · weights-answers.mjs (#353): the listener's answers to the weights deck, read against what each pair changed.
//   node studies/71-blind/tools/weights-answers.mjs answers.json [deck: studies/_shared/chorales/deck-weights.json]
// Per feature: main against the weight off (decided, no difference), and how it was heard (whole or a passage, a voice).
// Per change counted (chromatic notes, leaps, suspensions, 7ths, 6/4s, a different key path, the quarters' notes or the
// eighths only): in the pairs where the sides differ in it, how often the side preferred had less of it. And each pair's
// reasons and marks beside what changed, so a reason that names nothing counted shows as such.
import { readFileSync } from "node:fs";
const D = JSON.parse(readFileSync(process.argv[3] || "studies/_shared/chorales/deck-weights.json", "utf8")), T = Object.fromEntries(D.trials.map((t) => [t.id, t]));
const A0 = JSON.parse(readFileSync(process.argv[2], "utf8")).answers.filter((a) => a.deck === D.drawn && T[a.id]);
// (the first answer to each pair; later ones are repeats)
const seen = new Set(), A = A0.filter((a) => (seen.has(a.id) ? false : seen.add(a.id)));
const C = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return c; };
const pOf = (k, n) => { let p = 0; for (let i = 0; i <= n; i++) if (C(n, i) <= C(n, k) + 1e-12) p += C(n, i) / 2 ** n; return Math.min(1, p); };
console.log(`${A.length} pairs answered (${A0.length - A.length} repeats left out) · deck ${D.drawn}`);
for (const f of Object.keys(D.features)) {
  const xs = A.filter((a) => T[a.id].feature === f), m = xs.filter((a) => a.preferred === "main").length, o = xs.filter((a) => a.preferred === "off").length;
  const how = {}; for (const a of xs) { const h = a.heard ? `${a.heard.diffOnly ? "passage" : "whole"}·${a.heard.voice}` : "?"; how[h] = (how[h] || 0) + 1; }
  console.log(`  ${f.padEnd(9)} main ${m} · off ${o} · no difference ${xs.filter((a) => a.preferred === "same").length} · unsure ${xs.filter((a) => a.preferred === "unsure").length}   (p ${pOf(m, m + o).toFixed(2)})   heard ${JSON.stringify(how)}   — ${D.features[f]}`);
}
const dec = A.filter((a) => a.preferred === "main" || a.preferred === "off");
const side = (t, a) => (a.preferred === "main" ? ["a", "b"] : ["b", "a"]);
console.log(`\nWhat changed: in the pairs where the sides differ in it, the side preferred had less / more (p against a coin)`);
for (const k of ["chromatic", "leaps", "suspensions", "sevenths", "sixFour", "keyChanges"]) {
  let l = 0, m = 0; for (const a of dec) { const t = T[a.id], [P, O] = side(t, a), x = t.changes.counts[P][k], y = t.changes.counts[O][k]; if (x === y) continue; x < y ? l++ : m++; }
  console.log(`  ${k.padEnd(12)} ${l} / ${m}   p ${pOf(Math.min(l, m), l + m).toFixed(2)}`);
}
const byKind = { "a different key path": (t) => !!t.changes.keys, "the eighths only": (t) => t.changes.eighthsOnly };
for (const [k, f] of Object.entries(byKind)) { const xs = dec.filter((a) => f(T[a.id])); console.log(`  ${k}: ${xs.length} decided, main ${xs.filter((a) => a.preferred === "main").length}`); }
console.log(`\nThe reasons, beside what changed:`);
for (const a of A) { const t = T[a.id], c = t.changes; if (!a.why && !(a.marks || []).length) continue;
  console.log(`  ${t.phrase} · ${t.feature} · ${a.preferred}${a.why ? ` · «${a.why}»` : ""}${(a.marks || []).map((m) => ` [${m.of} q${m.quarter}${m.voice ? " " + m.voice : ""}]`).join("")}`);
  console.log(`      changed: ${Object.entries(c.voices).map(([v, q]) => `${v} q${q.join(",")}`).join("; ")}${c.keys ? ` · keys ${c.keys.a} / ${c.keys.b}` : ""}${c.figures ? ` · ${c.figures} figures` : ""}`); }
