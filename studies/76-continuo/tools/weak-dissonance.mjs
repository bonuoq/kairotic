// SPDX-License-Identifier: MPL-2.0
// Study 76 · weak-dissonance.mjs (#353): the 7ths and 2nds over the bass on the beats, by metric place and by kind,
// ours against Bach's, at the quarters (the four voices' quarter notes).
//   node studies/76-continuo/tools/weak-dissonance.mjs [phrases: 150]   (from the repository root)
// metric-gravity.mjs found his weak beats with a 7th or 2nd over the bass twice as often as ours (17.6 against 8.6 %).
// Here each upper voice's note a 7th or 2nd (or 9th) over the bass on a beat is classed:
//   passing — reached by step and left by step the same way;
//   neighbour — reached by step and left by step back;
//   suspension — the same pitch the quarter before, left down by step;
//   prepared 7th — the same pitch before, not left down by step;
//   chord 7th by step — reached by step, left down by step the other way (as a 7th that resolves);
//   other — anything else (by leap, or left by leap).
// And over a bass that moves by step at the same time (the bass passing too: "a passing 6/5", "4/2"), or holds.
import { readFileSync } from "node:fs";
import { realize, isHeldOut, rng } from "../kairotic/realize.mjs";
const mod = (a, m) => ((a % m) + m) % m;
export function weakOf(x, strong) {
  const S = x.satb, n = S.length - 1, c = {}, inc = (k) => (c[k] = (c[k] || 0) + 1);
  for (let q = 1; q < n; q++) {
    const place = strong[q] ? "strong" : "weak"; inc(`quarters · ${place}`);
    const b = S[q][3], bassHeld = S[q - 1][3] === b, bassStep = Math.abs(S[q - 1][3] - b) <= 2 && !bassHeld;
    let any = false;
    for (let v = 0; v < 3; v++) {
      const m = S[q][v], iv = mod(m - b, 12); if (![1, 2, 10, 11].includes(iv)) continue; any = true;
      const a = S[q - 1][v], z = S[q + 1][v], dIn = m - a, dOut = z - m, step = (d) => d !== 0 && Math.abs(d) <= 2;
      const kind = dIn === 0 ? (dOut < 0 && step(dOut) ? "suspension" : "prepared 7th") : step(dIn) && step(dOut) ? (Math.sign(dIn) === Math.sign(dOut) ? "passing" : dOut < 0 ? "neighbour or a 7th that resolves" : "neighbour") : "other";
      inc(`${kind} · ${place}`); inc(`over a bass ${bassHeld ? "held" : bassStep ? "moving by step" : "leaping"} · ${place}`);
    }
    if (any) inc(`beats with one · ${place}`);
  }
  return c;
}
if (import.meta.url.endsWith(process.argv[1])) {
  const P = JSON.parse(readFileSync("studies/_shared/chorales/phrases.json", "utf8")).phrases.filter((p) => isHeldOut(p) && p.strong).slice(0, +process.argv[2] || 150);
  const T = { ours: {}, his: {} };
  P.forEach((p, i) => { const x = realize(p, { r: rng(300 + i) }); if (!x.satb) return;
    for (const [w, it] of [["ours", x], ["his", p]]) { const c = weakOf(it, p.strong); for (const k in c) T[w][k] = (T[w][k] || 0) + c[k]; }
    process.stderr.write(`\r${i + 1}/${P.length}`); });
  process.stderr.write("\n");
  for (const place of ["strong", "weak"]) {
    const Q = (o) => o[`quarters · ${place}`] || 1;
    console.log(`\n${place} beats (a 100 such beats) · ours / his`);
    for (const k of ["beats with one", "passing", "neighbour", "neighbour or a 7th that resolves", "suspension", "prepared 7th", "other", "over a bass held", "over a bass moving by step", "over a bass leaping"])
      console.log(`  ${k.padEnd(36)} ${(100 * (T.ours[`${k} · ${place}`] || 0) / Q(T.ours)).toFixed(1).padStart(5)} / ${(100 * (T.his[`${k} · ${place}`] || 0) / Q(T.his)).toFixed(1).padStart(5)}`);
  }
}
