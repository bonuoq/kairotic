// SPDX-License-Identifier: MPL-2.0
// Study 63 · his bass held from a weak beat into a strong one, by what stands over it (#353): a dissonance on the beat,
// a changed chord over the same bass, the phrase's second quarter (held from its first), the same chord held.
//   node studies/63-bridges/tools/bass-across-bar.mjs
import { readFileSync } from "node:fs";
const P = JSON.parse(readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter((p) => p.satb.length >= 4);
const mod = (a) => ((a % 12) + 12) % 12, pcs = (c) => [...new Set(c.map(mod))].sort((a, b) => a - b).join(".");
const C = {}, inc = (k) => (C[k] = (C[k] || 0) + 1); let n0 = 0, nS = 0;
for (const p of P) { const S = p.satb, n = S.length;
  for (let t = 1; t < n - 1; t++) { if (!p.strong[t]) continue; nS++; if (S[t][3] !== S[t - 1][3]) continue; n0++;
    const up = S[t].slice(0, 3).map((m) => mod(m - S[t][3])), dis = up.some((i) => [1, 2, 5, 10, 11].includes(i) && !(i === 10 && up.includes(4) && up.includes(7)));
    const sameChord = pcs(S[t]) === pcs(S[t - 1]);
    const k = t === 1 ? "the phrase's second quarter (held from its first)" : dis ? "a dissonance over it on the beat (suspension or 7th)" : !sameChord ? "a changed chord over the same bass" : "the same chord held";
    inc(k); } }
console.log(`${n0} of ${nS} strong beats (${(100 * n0 / nS).toFixed(1)} %): his bass held from the weak beat into the strong one, by what stands over it`);
for (const [k, v] of Object.entries(C).sort((a, b) => b[1] - a[1])) console.log(`  ${k.padEnd(56)} ${v} (${(100 * v / n0).toFixed(0)} %)`);
