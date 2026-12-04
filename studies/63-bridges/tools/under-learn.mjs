// SPDX-License-Identifier: MPL-2.0
// Learns underBridge's weights (with continuo.mjs's tables) from Bach's basses: each step lowers the bits a note of
// his bass under the model along the exact gradient — what each cost weighs under his bass less what it weighs over
// every bass the model allows (the bridge's `stats`, forward and backward over its lattice; a linear-chain CRF over the
// features the bridge already has, with chords and keys summed out). AdaGrad steps on batches of the tuning phrases
// (chorales ≡ 1 mod 5); every few steps the bits on a validation set (≡ 2 mod 5), the best weights kept. The held-out
// phrases (≡ 0 mod 5) are left for measuring after.
//
// Weights stay ≥ 0 but those of costs that are differences or signs (beat, endCue, appliedRoot) and of the features the
// listener hears (mstep, third, wide: the bass's move by a step, a 3rd, past it, held the baseline; par36: parallel 3rds/6ths/10ths with the soprano), which may take either
// sign. With L2 > 0, a penalty L2·Σ(W − W_ear)² a note keeps them near the weights set by ear.
//   [LEARN_ONLY=mstep,third,wide,par36] node studies/63-bridges/tools/under-learn.mjs [steps] [batch] [lr] [L2] [out.json] [workers]
import { readFileSync, writeFileSync } from "node:fs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import { underBridge } from "../kairotic/under.mjs";
import * as CONTINUO from "../../../packages/rules/assets/continuo.mjs";

const all = JSON.parse(readFileSync("studies/_shared/chorales/phrases.json", "utf8")).phrases.filter((p) => p.satb.length >= 3);
const arg = (p, W, learn) => ({ soprano: p.satb.map((c) => c[0]), key: p.key, strong: p.strong, continuo: CONTINUO, meter: p.meter, weights: { ...W }, learn });

if (!isMainThread) {
  // (a worker: given weights and phrases, the gradient's sums or the bits)
  parentPort.on("message", ({ job, W, ids, LEARN }) => {
    const P = ids.map((i) => all[i]);
    if (job === "grad") {
      const g = Object.fromEntries(LEARN.map((k) => [k, 0])); let notes = 0, nll = 0;
      for (const p of P) { const st = underBridge(arg(p, W, true)).stats(p.satb.map((c) => c[3])); if (!st) continue; notes += p.satb.length; nll -= st.logProb; for (const k of LEARN) g[k] += (st.clamp[k] || 0) - (st.free[k] || 0); }
      parentPort.postMessage({ g, notes, nll });
    } else {
      let nll = 0, notes = 0, out = 0;
      for (const p of P) { const lp = underBridge(arg(p, W, false)).logProb(p.satb.map((c) => c[3])); if (Number.isFinite(lp)) { nll -= lp; notes += p.satb.length; } else out++; }
      parentPort.postMessage({ nll, notes, out });
    }
  });
} else {
  const STEPS = Number(process.argv[2] || 60), BATCH = Number(process.argv[3] || 40), LR = Number(process.argv[4] || 0.15), L2 = Number(process.argv[5] || 0);
  const OUT = process.argv[6] || "/tmp/under-learnt.json", NW = Number(process.argv[7] || 2);
  // (the weights as underBridge sets them with continuo — set by ear —, the start and L2's centre)
  const EAR = { chord: 0.6, kind: 1, vertical: 0.4, dissonance: 1, position: 1, appliedRoot: 0.7, endCue: 2, start: 1, pair: 0.6, leap: 3,
    follow: 0.7, beat: 1, keys: 1, functions: 3, resolve: 1.5, sameChord: 1, leading: 2, cadence: 0.7, cadenceSteps: 0.5, mstep: 0, third: 0, wide: 0, par36: 0 };
  const SIGNED = new Set(["beat", "endCue", "appliedRoot", "mstep", "third", "wide", "par36"]), W = { ...EAR };
  // (LEARN_ONLY=mstep,third,…: only those learnt, the rest kept as set by ear)
  const LEARN = process.env.LEARN_ONLY ? process.env.LEARN_ONLY.split(",") : Object.keys(EAR);
  const idx = (m) => all.map((p, i) => [p, i]).filter(([p]) => Number(p.chorale) % 5 === m).map(([, i]) => i);
  const train = idx(1), valid = idx(2).slice(0, 100);
  const workers = Array.from({ length: NW }, () => new Worker(fileURLToPath(import.meta.url)));
  const run = (job, ids) => Promise.all(workers.map((w, k) => new Promise((res) => { w.once("message", res); w.postMessage({ job, W, ids: ids.filter((_, i) => i % NW === k), LEARN }); })));
  const bitsOn = async (ids) => { const R = await run("bits", ids); const nll = R.reduce((u, x) => u + x.nll, 0), n = R.reduce((u, x) => u + x.notes, 0); return nll / n / Math.LN2; };
  let x = 12345; const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646;
  const G = Object.fromEntries(LEARN.map((k) => [k, 1e-8]));
  let best = { bits: await bitsOn(valid), W: { ...W }, step: 0 };
  console.log(`step 0 · validation ${best.bits.toFixed(4)} bits a note`);
  for (let s = 1; s <= STEPS; s++) {
    const batch = Array.from({ length: BATCH }, () => train[Math.floor(r() * train.length)]);
    const R = await run("grad", batch);
    const notes = R.reduce((u, y) => u + y.notes, 0), nll = R.reduce((u, y) => u + y.nll, 0);
    for (const k of LEARN) {
      const gk = R.reduce((u, y) => u + y.g[k], 0) / notes + 2 * L2 * (W[k] - EAR[k]);
      G[k] += gk * gk; W[k] -= LR * gk / Math.sqrt(G[k]);
      if (!SIGNED.has(k)) W[k] = Math.max(0, W[k]);
    }
    let line = `step ${s} · batch ${(nll / notes / Math.LN2).toFixed(4)} bits a note`;
    if (s % 6 === 0 || s === STEPS) { const vb = await bitsOn(valid); line += ` · validation ${vb.toFixed(4)}`; if (vb < best.bits) best = { bits: vb, W: { ...W }, step: s }; }
    console.log(line + ` · ${JSON.stringify(Object.fromEntries(Object.entries(W).map(([k, v]) => [k, +v.toFixed(3)])))}`);
    writeFileSync(OUT, JSON.stringify({ best, last: W, step: s, L2 }, null, 1));
  }
  console.log(`best: step ${best.step}, validation ${best.bits.toFixed(4)} bits a note · ${JSON.stringify(best.W)}`);
  for (const w of workers) w.terminate();
}
