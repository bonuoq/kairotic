// SPDX-License-Identifier: MPL-2.0
// Study 76 · the screen (#353): realize every held-out phrase once (the engine as it stands, with its eighths), take the
// measures of Bach's and of ours, and fit the pair model by chorale (5-fold): how often it tells Bach's from ours, and
// which measures it leans on. node studies/76-continuo/tools/screen.mjs [phrases] [λ] [out.json]
import fs from "fs";
import { realize, eighthsOf, rng, isHeldOut } from "../kairotic/realize.mjs";
import { MEASURES, measuresOf, fitScreen, screenP } from "../kairotic/screen.mjs";
const N = Number(process.argv[2] || 1e9), lambda = Number(process.argv[3] || 10), out = process.argv[4];
const P = JSON.parse(fs.readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url))).phrases.filter((p) => isHeldOut(p) && p.lines).slice(0, N);
const cut = (p) => { const n = p.satb.length; return Object.fromEntries(Object.entries(p.lines).map(([v, L]) => [v, L.filter(([on]) => on < n - 1e-6).map(([on, m, d]) => [on, m, Math.min(d, n - on)])])); };
const pairs = [];
P.forEach((p, i) => {
  const x = realize(p, { r: rng(300 + i) }); if (!x.satb) return;
  const e = eighthsOf(p, x, { r: rng(900 + i) }); if (!e) return;
  pairs.push({ chorale: p.chorale, bach: measuresOf({ satb: p.satb, lines: cut(p), key: p.key }), ours: measuresOf({ satb: x.satb, lines: e.lines, key: p.key }) });
});
const fold = (c) => Math.floor(Number(c) / 5) % 5;
let right = 0;
for (let f = 0; f < 5; f++) {
  const m = fitScreen(pairs.filter((p) => fold(p.chorale) !== f).map((p) => p.bach.map((x, i) => x - p.ours[i])), { lambda });
  for (const p of pairs.filter((q) => fold(q.chorale) === f)) if (screenP(m, p.bach, p.ours) > 0.5) right++;
}
console.log(`${pairs.length} pairs: the screen tells Bach's in ${right} (${(100 * right / pairs.length).toFixed(1)}%), held out by chorale`);
const mean = (k, i) => pairs.reduce((s, p) => s + p[k][i], 0) / pairs.length;
const model = fitScreen(pairs.map((p) => p.bach.map((x, i) => x - p.ours[i])), { lambda });
model.weights.map((w, i) => [w, i]).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).slice(0, 10)
  .forEach(([w, i]) => console.log(`  ${MEASURES[i].padEnd(28)} weight ${w >= 0 ? "+" : ""}${w.toFixed(2)} · Bach ${mean("bach", i).toFixed(3)} ours ${mean("ours", i).toFixed(3)}`));
if (out) fs.writeFileSync(out, JSON.stringify({ lambda, measures: MEASURES, ...model }));
