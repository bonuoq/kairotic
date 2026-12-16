// SPDX-License-Identifier: MPL-2.0
// Study 63 · where the bridge's bass ends, when not on the I or V of phrases.json's cadence key (#353): another key's I or V
// (which key, against his), or another degree. The bridge's draws, one generator, held-out phrases.
//   node studies/63-bridges/tools/bass-ends.mjs
import { readFileSync } from "node:fs";
const R = new URL("../../76-continuo/kairotic/", import.meta.url).href;
const { underBridge } = await import(R + "under.mjs"); const { isHeldOut, rng } = await import(R + "realize.mjs");
const Cn = await import(new URL("../../../packages/rules/assets/continuo.mjs", import.meta.url).href);
const P = JSON.parse(readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter((p) => isHeldOut(p) && p.satb.length >= 4).slice(0, 150);
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, pcOf = (n) => (PC[n[0]] + (n.includes("♯") || n.includes("#") ? 1 : 0) - (n.includes("♭") || /^[A-G]b/.test(n) ? 1 : 0) + 12) % 12, mod = (a) => ((a % 12) + 12) % 12;
const kt = (k) => `${k.tonic} ${k.mode}`;
const inc = (o, k) => (o[k] = (o[k] || 0) + 1); const C = { n: 0 }, X = {};
const r = rng(4242);
for (const p of P) { const U = underBridge({ soprano: p.satb.map((c) => c[0]), key: p.key, strong: p.strong, continuo: Cn }); if (!U.possible) continue;
  for (let k = 0; k < 2; k++) { const y = U.draw(r); if (!y) continue; const n = y.bass.length, cad = p.cadence || p.key, t0 = pcOf(cad.tonic);
    const l = mod(y.bass[n - 1] - t0), q = mod(y.bass[n - 2] - t0); C.n++;
    if (l === 0 || l === 7) { inc(C, "I or V of phrases.json's"); continue; }
    const K = (([a, b]) => ({ tonic: a, mode: b }))(y.keys[n - 1].split(" ")), own = pcOf(K.tonic), lo = mod(y.bass[n - 1] - own), qo = mod(y.bass[n - 2] - own);
    const same = kt(K) === kt(cad);
    const cls = !same && (lo === 0 || lo === 7) ? `another key's ${lo ? "V" : "I"} (${lo === 0 && qo === 7 ? "V–I" : lo === 0 && qo === 5 ? "IV–I" : "other"})` : `another degree (${lo} st above its key's tonic)`;
    inc(C, cls); inc(X, `${kt(cad)} → bridge ${kt(K)}`); } }
console.log(C.n, "draws"); for (const [k, v] of Object.entries(C).filter(([k]) => k !== "n").sort((a, b) => b[1] - a[1])) console.log(`  ${k}: ${v} (${(100 * v / C.n).toFixed(1)} %)`);
console.log("cadence key → the bridge's last key:"); for (const [k, v] of Object.entries(X).sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log("  " + k + " " + v);
