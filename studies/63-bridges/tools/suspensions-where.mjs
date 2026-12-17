// SPDX-License-Identifier: MPL-2.0
// Study 63 · where Bach writes a suspension (#353, the 4–3 written up before it is built): over all his phrases, an
// upper voice's note on a quarter's beat that it held or struck again from the eighth before, dissonant there with the
// bass (a 4th, 9th/2nd, 7th) and left down by step within the quarter or on the next one — by beat, by the bass's degree
// in the phrase's key and whether the bass held too, by voice, by the interval and its resolution, by its place in the
// phrase. A 2–3 in the bass is counted apart.
//   node studies/63-bridges/tools/suspensions-where.mjs
import { readFileSync } from "node:fs";
import { soundingAt } from "../kairotic/diminish.mjs";
const P = JSON.parse(readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter((p) => p.lines && p.satb.length >= 3);
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, mod = (a) => ((a % 12) + 12) % 12;
const tpc = (k) => mod(PC[k.tonic[0]] + (/[♯#]/.test(k.tonic) ? 1 : 0) - (/[♭b]/.test(k.tonic.slice(1)) ? 1 : 0));
const DEG = ["1", "♭2", "2", "♭3", "3", "4", "♯4", "5", "♭6", "6", "♭7", "7"];
const T = {}, inc = (k, v) => ((T[k] ||= {})[v] = (T[k][v] || 0) + 1); let N = 0, Q = 0, QS = 0, bassSus = 0;
for (const p of P) { const n = p.satb.length, L = p.lines, t0 = tpc(p.cadence || p.key);
  for (let q = 1; q < n; q++) { Q++; if (p.strong[q]) QS++;
    const b = soundingAt(L.bass, q); if (b === null) continue;
    for (const v of ["soprano", "alto", "tenor"]) { const s = soundingAt(L[v], q), pre = soundingAt(L[v], q - 0.5); if (s === null || pre !== s) continue;
      const iv = mod(s - b); if (![5, 1, 2, 10, 11].includes(iv)) continue;
      const r1 = soundingAt(L[v], q + 0.5), r2 = soundingAt(L[v], q + 1), res = r1 !== null && s - r1 >= 1 && s - r1 <= 2 ? "on the eighth" : r1 === s && r2 !== null && s - r2 >= 1 && s - r2 <= 2 ? "on the next quarter" : null;
      if (!res) continue; N++;
      const bHeld = soundingAt(L.bass, q - 0.5) === b;
      inc("beat", p.strong[q] ? "strong" : "weak");
      inc("interval over the bass", { 5: "4th (4–3)", 1: "9th/2nd, minor", 2: "9th/2nd (9–8)", 10: "7th (7–6), minor", 11: "7th, major" }[iv]);
      inc("the bass's degree (cadence key)", DEG[mod(b - t0)]);
      inc("the bass on the beat", bHeld ? "held from the eighth before" : "moved onto it");
      inc("voice", v); inc("resolved", res);
      inc("place", q >= n - 3 ? "the last three quarters" : q <= 1 ? "the second quarter" : "inside the phrase");
      if (iv === 5 && mod(b - t0) === 7) inc("4–3 over the V", `${p.strong[q] ? "strong" : "weak"} beat, bass ${bHeld ? "held" : "moved"}, ${q >= n - 3 ? "at the close" : "inside"}`); }
    const bb = soundingAt(L.bass, q), bp = soundingAt(L.bass, q - 0.5), br = soundingAt(L.bass, q + 0.5);
    if (bb !== null && bp === bb && br !== null && bb - br >= 1 && bb - br <= 2 && ["soprano", "alto", "tenor"].some((w) => { const m = soundingAt(L[w], q); return m !== null && [1, 2, 10, 11].includes(mod(m - bb)); })) bassSus++; } }
console.log(`${P.length} phrases, ${Q} quarters (${QS} strong): ${N} suspensions in the upper voices (${(100 * N / Q).toFixed(1)} a 100 quarters), ${bassSus} in the bass (2–3 kind)`);
for (const [k, o] of Object.entries(T)) console.log(`  ${k}: ` + Object.entries(o).sort((a, b) => b[1] - a[1]).map(([x, c]) => `${x} ${(100 * c / Object.values(o).reduce((a, b) => a + b, 0)).toFixed(0)} %`).join(" · "));
