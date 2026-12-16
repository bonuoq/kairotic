// SPDX-License-Identifier: MPL-2.0
// Study 63 · suspensions (#353, step 4): a voice's note on the beat that it held or struck again from the eighth before,
// a 2nd, 7th or 9th with a voice or a 4th over the bass there, left down by step on the next eighth — by voice and
// beat, a 100 quarters, ours (Study 76's realize and eighthsOf, the mended seed) against his on the same phrases.
//   node studies/63-bridges/tools/suspensions.mjs [phrases=150]   env MOD (the chorales ≡ MOD mod 5; 0, the held-out),
//   SUSPEND (JSON over diminish's SUSPEND), SEED (300)
import { readFileSync } from "node:fs";
const R = new URL("../../76-continuo/kairotic/", import.meta.url).href;
const { realize, eighthsOf, rng } = await import(R + "realize.mjs");
const D = await import(R + "diminish.mjs");
Object.assign(D.SUSPEND, JSON.parse(process.env.SUSPEND || "{}"));
const N = +(process.argv[2] || 150), M = +(process.env.MOD ?? 0), SEED = +(process.env.SEED || 300);
const P = JSON.parse(readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter((p) => p.lines && Number(p.chorale) % 5 === M && p.satb.length >= 4).slice(0, N);
const V = ["soprano", "alto", "tenor", "bass"], mod = (a) => ((a % 12) + 12) % 12, inc = (o, k) => (o[k] = (o[k] || 0) + 1);
const count = (lines, strong, n, C, Q) => {
  for (let q = 1; q < n - 1; q++) { const b = strong[q] ? "strong" : "weak";
    for (const v of ["alto", "tenor", "bass"]) { inc(Q, `${v}|${b}`);
      const L = lines[v], s = D.soundingAt(L, q), pre = D.soundingAt(L, q - 0.5), res = D.soundingAt(L, q + 0.5);
      if (s === null || pre !== s || res === null || !(s - res >= 1 && s - res <= 2)) continue;
      const dis = V.filter((w) => w !== v).some((w) => { const m = D.soundingAt(lines[w], q); if (m === null) return false; const iv = mod(Math.abs(s - m));
        return [1, 2, 10, 11].includes(iv) || (iv === 5 && (w === "bass" ? s > m : v === "bass" && m > s)); });
      if (dis) inc(C, `${v}|${b}`); } } };
const O = {}, OQ = {}, B = {}, BQ = {}; let ph = 0;
P.forEach((p, i) => { const r = rng(SEED + i), x = realize(p, { r }); if (!x.satb) return; const e = eighthsOf(p, x, { r }); if (!e || !e.lines) return; ph++;
  const n = p.satb.length; count({ ...e.lines, soprano: e.lines.soprano || p.lines.soprano }, p.strong, n, O, OQ); count(p.lines, p.strong, n, B, BQ); });
console.log(`${ph} phrases ≡${M} mod 5 · suspensions a 100 quarters, ours / his`);
let to = 0, tb = 0, tq = 0;
for (const k of Object.keys(BQ)) { to += O[k] || 0; tb += B[k] || 0; tq += BQ[k];
  console.log(`  ${k.padEnd(13)} ${(100 * (O[k] || 0) / OQ[k]).toFixed(2).padStart(6)} / ${(100 * (B[k] || 0) / BQ[k]).toFixed(2)}`); }
console.log(`  all voices    ${(100 * to / tq).toFixed(2).padStart(6)} / ${(100 * tb / tq).toFixed(2)}  (a voice-quarter)`);
