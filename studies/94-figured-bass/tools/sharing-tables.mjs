// SPDX-License-Identifier: MPL-2.0
// Study 94 · figured bass: which voices move, counted on the chorales' `lines` (studies/_shared/chorales/phrases.json),
// every chorale but those numbered a multiple of 5 (discussions #731, #353):
//   node studies/94-figured-bass/tools/sharing-tables.mjs
// A voice moves on a quarter when a note of its own begins inside it. rates: "voice|its way to the next quarter|did it
// move on the quarter before|how many of the voices below it move" → [times it moves, times]; the voices are read from the
// bass up, so each is asked given those below. motion: how two voices go, where just two move and both in two eighths.
// broken: how often the chorales do what the engine's rules between voices refuse (said, not used).
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../../../", import.meta.url), out = new URL("studies/94-figured-bass/kairotic/sharing-tables.mjs", root);
const P = JSON.parse(readFileSync(new URL("studies/_shared/chorales/phrases.json", root), "utf8")).phrases;
const VOICES = ["soprano", "alto", "tenor", "bass"];
const way = (d) => ((d = Math.abs(d)), d === 0 ? "same" : d <= 2 ? "step" : d <= 4 ? "third" : d <= 7 ? "fourth-fifth" : "more");
const rates = {}, motion = {}, broken = { "two together, dissonant": 0, "two together": 0 };
let phrases = 0, quarters = 0;
for (const p of P) {
  if (Number(p.chorale) % 5 === 0) continue;
  phrases++;
  let before = [false, false, false, false];
  for (let q = 0; q < p.satb.length - 1; q++) {
    const inside = VOICES.map((v) => p.lines[v].filter(([on]) => on > q + 1e-9 && on < q + 1 - 1e-9)), moves = inside.map((x) => x.length > 0);
    quarters++;
    for (let v = 3, below = 0; v >= 0; v--) {
      const r = (rates[[VOICES[v], way(p.satb[q + 1][v] - p.satb[q][v]), before[v] ? "moved" : "still", Math.min(2, below)].join("|")] ??= [0, 0]);
      r[1]++; if (moves[v]) { r[0]++; below++; }
    }
    const two = [0, 1, 2, 3].filter((v) => moves[v]);
    if (two.length === 2 && two.every((v) => inside[v].length === 1 && Math.abs(inside[v][0][0] - q - 0.5) < 1e-9)) {
      const [a, b] = two.map((v) => inside[v][0][1]), [da, db] = [a - p.satb[q][two[0]], b - p.satb[q][two[1]]], i = Math.abs(a - b) % 12;
      const m = da * db < 0 ? "contrary" : da * db === 0 ? "oblique" : [3, 4, 8, 9].includes(i) ? "parallel" : "similar";
      motion[m] = (motion[m] || 0) + 1;
      broken["two together"]++; if ([1, 2, 6, 10, 11].includes(i)) broken["two together, dissonant"]++;
    }
    before = moves;
  }
}
writeFileSync(out, `// SPDX-License-Identifier: MPL-2.0
// Source of the counts: Craig Stuart Sapp's digital edition of the 370 chorales, © 2009, CC BY-NC-SA 4.0,
// https://github.com/craigsapp/bach-370-chorales. Counts taken from it; none of the edition's content is included.
// Written by tools/sharing-tables.mjs from studies/_shared/chorales/phrases.json, the chorales numbered a multiple of 5
// left out: which voices move on a quarter (what the keys say is in the tool's header). Do not edit by hand.
export const SHARING_TABLES = ${JSON.stringify({ source: "Bach's chorales, lines (phrases.json), chorales whose number is not a multiple of 5", phrases, quarters, rates, motion, broken })};
`);
console.log(`${phrases} phrases, ${quarters} quarters, ${Object.keys(rates).length} contexts`, motion, broken);
