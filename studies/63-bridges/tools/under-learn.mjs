// Learns underBridge's weights (with continuo.mjs's tables) from Bach's basses: each step lowers the bits a note of
// his bass under the model along the exact gradient — what each cost weighs under his bass less what it weighs over
// every bass the model allows (the bridge's `stats`, forward and backward over its lattice; a linear-chain CRF over the
// features the bridge already has). AdaGrad steps on a batch of the tuning phrases (chorales ≡ 1 mod 5), the weights
// kept ≥ 0; every few steps the bits on a validation set (chorales ≡ 2 mod 5), the best weights kept. The held-out
// phrases (≡ 0 mod 5) are left for measuring after.
//   node studies/63-bridges/tools/under-learn.mjs [steps] [batch] [lr] [out.json]
import { readFileSync, writeFileSync } from "node:fs";
import { underBridge } from "../kairotic/under.mjs";
import * as CONTINUO from "../../../packages/rules/assets/continuo.mjs";

const STEPS = Number(process.argv[2] || 20), BATCH = Number(process.argv[3] || 30), LR = Number(process.argv[4] || 0.1);
const OUT = process.argv[5] || "/tmp/under-learnt.json";
const LEARN = ["chord", "kind", "vertical", "dissonance", "position", "appliedRoot", "endCue", "start", "pair", "leap", "follow", "beat",
  "keys", "functions", "resolve", "sameChord", "leading", "cadence", "cadenceSteps"];
// (the weights as underBridge sets them with continuo, the start)
const W = { chord: 0.6, kind: 1, vertical: 0.4, dissonance: 1, position: 1, appliedRoot: 0.7, endCue: 2, start: 1, pair: 0.6, leap: 3,
  follow: 0.7, beat: 1, keys: 1, functions: 3, resolve: 1.5, sameChord: 1, leading: 2, cadence: 0.7, cadenceSteps: 0.5 };
const all = JSON.parse(readFileSync("studies/_shared/chorales/phrases.json", "utf8")).phrases.filter((p) => p.satb.length >= 3);
const train = all.filter((p) => Number(p.chorale) % 5 === 1), valid = all.filter((p) => Number(p.chorale) % 5 === 2).slice(0, 50);
let x = 12345; const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646;
const arg = (p, learn) => ({ soprano: p.satb.map((c) => c[0]), key: p.key, strong: p.strong, continuo: CONTINUO, meter: p.meter, weights: { ...W }, learn });
const bitsOn = (P) => { let b = 0, k = 0; for (const p of P) { const lp = underBridge(arg(p, false)).logProb(p.satb.map((c) => c[3])); if (Number.isFinite(lp)) { b -= lp / Math.LN2; k += p.satb.length; } } return b / k; };
const G = Object.fromEntries(LEARN.map((k) => [k, 1e-8]));
let best = { bits: bitsOn(valid), W: { ...W }, step: 0 };
console.log(`step 0 · validation ${best.bits.toFixed(4)} bits a note · ${JSON.stringify(W)}`);
for (let s = 1; s <= STEPS; s++) {
  const batch = Array.from({ length: BATCH }, () => train[Math.floor(r() * train.length)]);
  const g = Object.fromEntries(LEARN.map((k) => [k, 0])); let notes = 0, nll = 0;
  for (const p of batch) {
    const st = underBridge(arg(p, true)).stats(p.satb.map((c) => c[3]));
    if (!st) continue;
    notes += p.satb.length; nll -= st.logProb;
    for (const k of LEARN) g[k] += (st.clamp[k] || 0) - (st.free[k] || 0);
  }
  for (const k of LEARN) { const gk = g[k] / notes; G[k] += gk * gk; W[k] = Math.max(0, W[k] - LR * gk / Math.sqrt(G[k])); }
  let line = `step ${s} · batch ${(nll / notes / Math.LN2).toFixed(4)} bits a note`;
  if (s % 4 === 0 || s === STEPS) {
    const vb = bitsOn(valid);
    line += ` · validation ${vb.toFixed(4)}`;
    if (vb < best.bits) best = { bits: vb, W: { ...W }, step: s };
  }
  console.log(line + ` · ${JSON.stringify(Object.fromEntries(Object.entries(W).map(([k, v]) => [k, +v.toFixed(3)])))}`);
  writeFileSync(OUT, JSON.stringify({ best, last: W, step: s }, null, 1));
}
console.log(`best: step ${best.step}, validation ${best.bits.toFixed(4)} bits a note · ${JSON.stringify(best.W)}`);
