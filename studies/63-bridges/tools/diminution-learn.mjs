// SPDX-License-Identifier: MPL-2.0
// Fits diminish's weights to Bach's eighths by likelihood: each voice walks his own line (diminish's `score`), and at
// each quarter the share the engine gives the figure he wrote there; the bits a quarter over the tuning chorales
// (≡ 1 mod 5) minimized one weight at a time (golden section, four rounds), then read on the validation ones (≡ 2 mod
// 5). Teacher-forced: every voice beside the one drawn is Bach's, so what it learns of the rubs between voices is
// what Bach's lines allow, not what free draws make — check the rates with tools/diminution-measure.mjs after.
//   node studies/63-bridges/tools/diminution-learn.mjs
import { readFileSync } from "node:fs";
import { diminish, LEAP_DISSONANCE, TOGETHER, RESHARE } from "../kairotic/diminish.mjs";

const all = JSON.parse(readFileSync("studies/_shared/chorales/phrases.json", "utf8")).phrases.filter((p) => p.lines && p.satb.length >= 3);
const set = (m) => all.filter((p) => Number(p.chorale) % 5 === m);
const scoreOf = (P, o) => { let nll = 0, hit = 0, miss = 0;
  for (const p of P) { const L = Object.fromEntries(Object.entries(p.lines).map(([v, x]) => [v, x.map((e) => e.slice(0, 3))]));
    const d = diminish({ satb: p.satb, strong: p.strong, keys: p.keys, lines: { soprano: L.soprano }, score: L, ...o }); nll += d.nll; hit += d.hit; miss += d.miss; }
  return { bits: nll / hit / Math.LN2, hit, miss };
};
const opts = (y) => ({ leapDissonance: y.leapDissonance, together: { parallel: y.parallel, contrary: y.contrary }, reshare: y.reshare, temp: y.temp });
const tune = set(1), valid = set(2);
let x = { leapDissonance: LEAP_DISSONANCE, parallel: TOGETHER.parallel, contrary: TOGETHER.contrary, reshare: RESHARE, temp: 1 };
const lim = { leapDissonance: [0.005, 1], parallel: [0, 4], contrary: [0, 4], reshare: [1, 12], temp: [0.6, 1.5] };
const f = (y) => scoreOf(tune, opts(y)).bits;
let best = f(x);
console.log(`now: tuning ${best.toFixed(4)}, validation ${scoreOf(valid, opts(x)).bits.toFixed(4)} bits a quarter · ${JSON.stringify(x)}`);
for (let round = 0; round < 4; round++) for (const k of Object.keys(x)) {
  const [lo, hi] = lim[k], g = (Math.sqrt(5) - 1) / 2;
  let a = lo, b = hi, c = b - g * (b - a), d = a + g * (b - a), fc = f({ ...x, [k]: c }), fd = f({ ...x, [k]: d });
  for (let i = 0; i < 14; i++) { if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f({ ...x, [k]: c }); } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f({ ...x, [k]: d }); } }
  const v = (a + b) / 2, fv = f({ ...x, [k]: v });
  if (fv < best) { best = fv; x = { ...x, [k]: +v.toFixed(3) }; }
}
console.log(`learnt: tuning ${best.toFixed(4)}, validation ${scoreOf(valid, opts(x)).bits.toFixed(4)} bits a quarter · ${JSON.stringify(x)}`);
