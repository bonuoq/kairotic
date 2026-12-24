// SPDX-License-Identifier: MPL-2.0
// Study 89 · how habitual the engine's cadences are on the held-out chorales (discussion #731): each chorale run as the
// engine runs it; for each phrase, how many times Bach closes a calibration phrase with the engine's choice (the same
// mode, the soprano's last two notes, the bass's three notes and their figures, from data/catalogue.json), and where the
// first candidate that sounds Bach's own notes is in the ranking. A cadence Bach writes at least twice there is habitual.
//   node studies/89-elaboration/tools/habitual.mjs [--plan] [rule-id …]   (--plan: the plan of the chorale first, plan.cljc)
import { readFileSync } from "node:fs";
import { chorales, heldOut } from "./corpus.mjs";
import * as C from "../kairotic/cadences.mjs";
import * as core from "../kairotic/core.mjs";
import * as T from "../kairotic/tonal.mjs";
import * as P from "../kairotic/plan.mjs";
import { tables } from "../kairotic/cadence_tables.mjs";

// node tools/habitual.mjs [rule-id …]: optional rules to switch on (each in place of the rule it replaces)
const plan = process.argv.includes("--plan");
const on = process.argv.slice(2).filter((a) => a !== "--plan");
const cat = JSON.parse(readFileSync(new URL("../data/catalogue.json", import.meta.url))).entries;
const shape = (mode, sop, bass, figured) => [mode, sop.join(","), bass.join("-"), figured.join(" ")].join("|");
const seen = new Map();
for (const e of cat) if (!e.heldOut) { const k = shape(e.mode, e.soprano, e.bass, e.figured); seen.set(k, (seen.get(k) || 0) + 1); }

let n = 0, habitual = 0, never = 0, ranks = [], top3 = 0;
for (const ch of chorales().filter((c) => heldOut(c.chorale))) {
  const { trace } = core.solve((plan ? P.problem : C.problem)(ch.key, ch.phrases, tables), { weights: {}, off: [], on }, {});
  trace.filter((e) => e.step === "cadences").forEach((e, i) => {
    const a = e.alternatives[e.chosen]; if (!a) return;
    n++;
    const c = a.cand, s = C.sop({ given: { memo: new Map() }, place: ch.phrases[i] }, c);
    const k = shape(c.key.mode, [s[1], s[2]], c.bass, C.figured_bass(c));
    const times = seen.get(k) || 0;
    if (times >= 2) habitual++; if (times === 0) never++;
    const b = e.alternatives.findIndex((x) => C.matches_QMARK_(x.cand, ch.phrases[i].satb));
    if (b >= 0) { ranks.push(b); if (b < 3) top3++; }
  });
}
ranks.sort((x, y) => x - y);
console.log(`${plan ? "with the plan: " : ""}${on.length ? on.join(" + ") + " on: " : ""}${n} held-out phrases: the engine's cadence habitual (Bach ≥ 2 times there) ${(100 * habitual / n).toFixed(1)} %, never in Bach ${(100 * never / n).toFixed(1)} %; Bach's own in the top 3 ${(100 * top3 / n).toFixed(1)} %, his median rank ${ranks[ranks.length >> 1] + 1}`);
