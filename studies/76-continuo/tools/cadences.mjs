// SPDX-License-Identifier: MPL-2.0
// Kairotic — Study 76: one count of the cadences (#353, the review thread: two counts, 1.21 and 2.43 bits, had been given
// for the same thing). Bach's and ours, labelled and costed as the bridge itself does — under.mjs's cadenceLabel,
// cadenceContext, cadenceCost over UNDER_TABLES' cadences (held-out chorales are not in them), the final chord by
// functions.mjs's chordOf — in bits. Over the decks' `continuo` / `continuo-before` trials, and with answer files given
// (Study 71's exports), Bach found by how often he writes our cadence for that soprano ending.
// Usage: node tools/cadences.mjs [answers.json …]
import { readFileSync } from "node:fs";
import { cadenceLabel, cadenceContext, cadenceCost } from "../kairotic/under.mjs";
import { UNDER_TABLES } from "../kairotic/under-tables.mjs";
import { chordOf } from "../kairotic/functions.mjs";

const here = (p) => new URL(p, import.meta.url);
const DECKS = ["deck-fixed", "deck-skeleton", "deck-judged"];
const phrases = Object.fromEntries(JSON.parse(readFileSync(here("../../_shared/chorales/phrases.json"))).phrases.map((p) => [p.id, p]));
const TAB = UNDER_TABLES.cadences, LN2 = Math.log(2);
const labelOf = (satb, key) => { const n = satb.length, c = chordOf(satb[n - 1]); return c ? cadenceLabel(c.root, satb[n - 2][3], satb[n - 1][3], key) : null; };

// (the first answer to each trial, over every file given)
const first = new Map();
for (const f of process.argv.slice(2)) {
  const d = JSON.parse(readFileSync(f, "utf8"));
  for (const a of d.answers) { const k = `${a.deck || d.deck}|${a.id}`, o = first.get(k); if (!o || a.at < o.at) first.set(k, a); }
}

const bits = { bach: [], ours: [] }, rows = { own: [0, 0], common: [0, 0], rare: [0, 0] };
let rare = 0, n = 0;
for (const name of DECKS) {
  const D = JSON.parse(readFileSync(here(`../../_shared/chorales/${name}.json`)));
  for (const t of D.trials) {
    if (t.variant !== "continuo" && t.variant !== "continuo-before") continue;
    const p = phrases[t.phrase], key = p.key, ctx = cadenceContext(p.satb.map((c) => c[0]), key);
    const lb = labelOf(p.satb, key), lo = labelOf(t.bridge.satb, key);
    if (lb === null || lo === null) continue;
    const cb = cadenceCost(TAB, ctx, lb), co = cadenceCost(TAB, ctx, lo);
    bits.bach.push(cb / LN2); bits.ours.push(co / LN2); n++;
    const pr = Math.exp(-co); if (pr < 0.05) rare++;
    const a = first.get(`${D.drawn}|${t.id}`);
    if (!a || a.outcome === "unsure") continue;
    const row = lo === lb ? "own" : pr >= 0.05 ? "common" : "rare";
    rows[row][1]++; if (a.outcome === "found") rows[row][0]++;
  }
}
const mean = (a) => (a.reduce((s, x) => s + x, 0) / a.length).toFixed(2);
console.log(`${n} phrases: Bach's cadences ${mean(bits.bach)} bits a phrase under his table, ours ${mean(bits.ours)}; ours under one in twenty for that soprano ending: ${rare} (${((100 * rare) / n).toFixed(0)}%)`);
if (first.size) for (const [k, [f, m]] of Object.entries(rows)) console.log(`  ${k === "own" ? "his own cadence" : k === "common" ? "another, he writes it ≥ 5% there" : "another, < 5% there"}: Bach found ${f} of ${m}${m ? ` (${((100 * f) / m).toFixed(0)}%)` : ""}`);
