// SPDX-License-Identifier: MPL-2.0
// Study 94 · the engines measured on one task (engine/measure.cljc does it; this only starts it in Node and reads the
// corpus, which stays in studies/): the melodies of melodies.edn, and the held-out chorales' phrases (a chorale whose
// number is a multiple of 5), each in the key its last quarter is in.
//   node studies/94-figured-bass/tools/measure.mjs [--chorales 12] [--engines bridge,partimento] [--out rows.edn]
import { writeFileSync } from "node:fs";
import { chorales, heldOut } from "../../89-elaboration/tools/corpus.mjs";
import * as M from "../kairotic/measure.mjs";

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const n = Number(arg("--chorales", 12)), engines = arg("--engines", null), out = arg("--out", null);
const key = (s) => { const [tonic, mode] = s.split(" "); return { tonic, mode }; };
const held = chorales().filter((c) => heldOut(c.chorale)).slice(0, n).map((c) => ({
  id: `chorale ${c.chorale}`, name: `chorale ${c.chorale}`, key: key(c.phrases[0].keys.at(-1)),
  phrases: c.phrases.map((p) => ({ soprano: p.soprano, strong: p.strong, key: key(p.keys.at(-1)) })) }));
const groups = { melodies: await M.loadMelodies(), chorales: held };
const all = [];
for (const [name, ms] of Object.entries(groups)) {
  const rows = M.written(ms, { ...(engines ? { engines: engines.split(",") } : {}), each: () => process.stderr.write(".") });
  all.push(...rows.map((r) => ({ ...r, group: name })));
  const s = M.summary(rows);
  console.log(`\n${name}: ${rows.length} phrases`);
  console.log("engine        answered  lines  first fits  any fits  ends on ①  steps leaps held range   s a phrase");
  for (const [id, e] of Object.entries(s.engines)) if (e.phrases)
    console.log(`${id.padEnd(13)} ${String(e.answered).padStart(8)} ${e.lines.toFixed(1).padStart(6)} ${String(e["first-fits"]).padStart(11)} ${String(e["any-fits"]).padStart(9)} ${String(e["ends-root"]).padStart(10)}  ${e.steps.toFixed(1).padStart(5)} ${e.leaps.toFixed(1).padStart(5)} ${e.held.toFixed(1).padStart(4)} ${e.range.toFixed(1).padStart(5)} ${(e.ms / 1000).toFixed(1).padStart(8)}`);
  console.log("apart (first basses, share of quarters):", Object.entries(s.apart).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(", "));
}
if (out) writeFileSync(out, ";; Study 94: every engine's figured basses under every phrase (tools/measure.mjs). Holds Bach's sopranos (CC BY-NC-SA): not for the repository.\n" + M.toEdn(all) + "\n");
