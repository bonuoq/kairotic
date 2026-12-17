// SPDX-License-Identifier: MPL-2.0
// Study 63 · the cadence's three quarters (#353, step 1: the V of two quarters): from Bach's chorales not held out
// (the chorale's number not a multiple of 5), the bass's last three notes over the chorale's tonic (semitones), counted
// by the soprano's last three over it and the mode. Writes kairotic/cadence3-tables.mjs.
//   node studies/63-bridges/tools/cadence3-table.mjs
import { readFileSync, writeFileSync } from "node:fs";
const P = JSON.parse(readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter((p) => Number(p.chorale) % 5 !== 0 && p.satb.length >= 4);
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const tpc = (k) => (PC[k.tonic[0]] + (/[♯#]/.test(k.tonic) ? 1 : 0) - (/[♭b]/.test(k.tonic.slice(1)) ? 1 : 0) + 12) % 12, mod = (a) => ((a % 12) + 12) % 12;
const T = {};
for (const p of P) { const n = p.satb.length, t0 = tpc(p.key), m = p.key.mode === "minor" ? "minor" : "major";
  const s = [n - 3, n - 2, n - 1].map((t) => mod(p.satb[t][0] - t0)), b = [n - 3, n - 2, n - 1].map((t) => mod(p.satb[t][3] - t0));
  const ctx = `${m}|${s.join(",")}`, lab = b.join(",");
  (T[ctx] ||= {})[lab] = (T[ctx][lab] || 0) + 1; }
writeFileSync(new URL("../kairotic/cadence3-tables.mjs", import.meta.url), `// SPDX-License-Identifier: MPL-2.0
// Study 63 · the cadence's three quarters, counted (tools/cadence3-table.mjs): from ${P.length} phrases of Bach's chorales
// whose number is not a multiple of 5, by "mode|the soprano's last three notes over the chorale's tonic" (semitones),
// the bass's last three over it ("7,7,0": the V of two quarters into I).
export const CADENCE3 = ${JSON.stringify(T)};
`);
console.log(P.length, "phrases,", Object.keys(T).length, "contexts");
