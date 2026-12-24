// SPDX-License-Identifier: MPL-2.0
// Study 89 · the catalogue of Bach's cadences (discussion #731, step 1b): every phrase of the chorales, its cadence read
// from his four voices by engine/reading.cljc (the chord on each of the last three quarters, on the beat and its
// eighth; what the V carries), figured, and the formula of IJzerman's it is an instance of, or none with its shape.
// Writes data/catalogue.json (from the corpus: CC BY-NC-SA, it stays in the study) and prints the count by formula and
// the shapes with no formula, commonest first, for the musician to name.
//   node studies/89-elaboration/tools/catalogue.mjs [--check]
import { readFileSync, writeFileSync } from "node:fs";
import { PHRASES, heldOut } from "./corpus.mjs";
import * as R from "../kairotic/reading.mjs";
import * as T from "../kairotic/tonal.mjs";

const here = (p) => new URL(p, import.meta.url);
const entries = [];
// the last phrase of each chorale, which closes in the chorale's key
const lastOf = new Map(PHRASES.filter((p) => p.satb.length >= 3).map((p) => [p.chorale, p.id]));
for (const p of PHRASES) {
  if (p.satb.length < 3) continue;
  const r = R.read_cadence(p, lastOf.get(p.chorale) === p.id);
  const at = r.at, sop = p.satb.map((q) => q[0]);
  entries.push({
    id: p.id, chorale: p.chorale, heldOut: heldOut(p.chorale), key: r.key.name, mode: r.key.mode,
    soprano: [at - 1, at].map((q) => T.deg(r.key, sop[q])), bass: r.bass, figured: r.figured, figure: r.figure,
    formula: r.formula || null, hold: r.hold, shape: r.shape,
  });
}
const text = JSON.stringify({
  about: "Bach's chorale cadences as Study 89 reads them (tools/catalogue.mjs, engine/reading.cljc). From the chorales of studies/_shared/chorales (CC BY-NC-SA 4.0): this file is under the same licence and stays in the study.",
  entries,
}, null, 0).replace(/\},\{/g, "},\n{");
const file = here("../data/catalogue.json");
if (process.argv.includes("--check")) {
  if (readFileSync(file, "utf8") !== text + "\n") { console.error("✗ data/catalogue.json is not what the reader reads: run tools/catalogue.mjs"); process.exit(1); }
  console.log("✓ data/catalogue.json up to date");
} else writeFileSync(file, text + "\n");

const count = (xs) => [...xs.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]);
const named = entries.filter((e) => e.formula);
console.log(`${entries.length} phrases; ${named.length} (${(100 * named.length / entries.length).toFixed(1)} %) an instance of a formula`);
for (const [f, n] of count(entries.map((e) => e.formula || "none"))) console.log(`  ${f.padEnd(14)} ${n}`);
console.log("no formula, by shape (the bass in movable do · his chords · the mode), commonest first:");
for (const [s, n] of count(entries.filter((e) => !e.formula).map((e) => e.shape)).slice(0, 30)) console.log(`  ${String(n).padStart(3)}  ${s}`);
