// SPDX-License-Identifier: MPL-2.0
// Study 76 · cadence-approach.mjs (#353): the approach to the final cadence, and unisons, ours against Bach's.
//   node studies/76-continuo/tools/cadence-approach.mjs [phrases: 150]   (from the repository root)
// The approach: the three quarters before the final chord (the cadence's V on the last of them, mostly). For the alto,
// tenor and bass, counted a 100 phrases:
//   chromatic      — a note out of its quarter's scale (in minor both 6ths and 7ths count as in it);
//   chromatic step — a semitone between two spellings of one letter (A♭–A♮), in one voice;
//   aug 2nd        — a step of 3 semitones between the minor's ♭6 and ♯7 (either way);
//   tritone leap   — a leap of 6 semitones;
//   leap ≥ 5th     — a leap of 7 semitones or more;
//   held over V    — a lower voice's note held or struck again into the V's beat that is not a tone of the V's triad;
//   eighths        — notes off the beat (how busy the approach is), and two or more voices moving in eighths together.
// Unisons: two voices on one pitch at a beat, in the approach and in the whole phrase (a 100 quarters).
// And the formula: the last three quarters' bass as degrees of the final key, and their chords (the bass's degree and the
// intervals above it), the commonest of each, ours beside his.
import { readFileSync } from "node:fs";
import { realize, eighthsOf, isHeldOut, rng } from "../kairotic/realize.mjs";
const E = 1e-6, mod = (a, m) => ((a % m) + m) % m, PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const tonic = (k) => { const m = /^([A-G])([#♯b♭]*)/.exec(k); return mod(PC[m[1]] + [...m[2]].reduce((s, a) => s + ("#♯".includes(a) ? 1 : -1), 0), 12); };
const minor = (k) => /minor/.test(k);
const inScale = (k, m) => (minor(k) ? [0, 2, 3, 5, 7, 8, 9, 10, 11] : [0, 2, 4, 5, 7, 9, 11]).includes(mod(m - tonic(k), 12));
const VS = ["soprano", "alto", "tenor", "bass"], LOW = ["alto", "tenor", "bass"];
const sounding = (L, t) => L.find(([on, , d]) => on <= t + E && on + d > t + E);
export function approachOf(x) {
  const n = x.satb.length, a = Math.max(0, n - 4), b = n - 1, c = {}, inc = (k, by = 1) => (c[k] = (c[k] || 0) + by);
  for (const v of LOW) {
    const L = x.lines[v].filter(([on]) => on >= a - E && on < b - E), prev = x.lines[v].filter(([on]) => on < a - E).at(-1), all = prev ? [prev, ...L] : L;
    for (const [on, m] of L) { if (!inScale(x.keys[Math.floor(on + E)], m)) inc("chromatic"); if (Math.abs(on - Math.round(on)) > E) inc("eighths"); }
    for (let i = 1; i < all.length; i++) {
      const [o0, m0] = all[i - 1], [o1, m1] = all[i], d = m1 - m0, k = x.keys[Math.floor(o1 + E)], t = tonic(k);
      if (Math.abs(d) === 1 && (!inScale(k, m0) || !inScale(k, m1) || (minor(k) && [[8, 9], [9, 8], [10, 11], [11, 10]].some(([p, q]) => mod(m0 - t, 12) === p && mod(m1 - t, 12) === q)))) inc("chromatic step");
      if (minor(k) && Math.abs(d) === 3 && [[8, 11], [11, 8]].some(([p, q]) => mod(m0 - t, 12) === p && mod(m1 - t, 12) === q)) inc("aug 2nd");
      if (Math.abs(d) === 6) inc("tritone leap");
      if (Math.abs(d) >= 7) inc("leap ≥ 5th");
    }
    // (the V: the last quarter before the final chord; held over it, a tone not of its triad)
    const V = b - 1, z = sounding(x.lines[v], V), bass = sounding(x.lines.bass, V);
    if (z && bass && v !== "bass") { const before = sounding(x.lines[v], V - 0.5); const r = mod(z[1] - bass[1], 12);
      if (before && before[1] === z[1] && ![0, 3, 4, 7].includes(r)) inc("held over V, not of its triad"); }
  }
  // (eighths together: at an off-beat, two or more voices starting a note)
  for (let t = a + 0.5; t < b; t += 1) if (VS.filter((v) => x.lines[v].some(([on]) => Math.abs(on - t) < E)).length >= 2) inc("eighths together");
  for (let k = a; k < b; k++) { const ms = VS.map((v) => (sounding(x.lines[v], k) || [])[1]).filter((m) => m !== undefined); if (new Set(ms).size < ms.length) inc("unison at a beat"); }
  let u = 0; for (let k = 0; k < n; k++) { const ms = VS.map((v) => (sounding(x.lines[v], k) || [])[1]).filter((m) => m !== undefined); if (new Set(ms).size < ms.length) u++; }
  c["unisons, whole phrase (a 100 quarters)"] = (100 * u) / n;
  return c;
}
if (import.meta.url.endsWith(process.argv[1])) {
  const P = JSON.parse(readFileSync("studies/_shared/chorales/phrases.json", "utf8")).phrases.filter((p) => isHeldOut(p) && p.lines).slice(0, +process.argv[2] || 150);
  const S = { ours: {}, his: {} }, N = { ours: 0, his: 0 }, F = { ours: {}, his: {} }, G = { ours: {}, his: {} };
  const DEG = { 0: "1", 1: "♭2", 2: "2", 3: "♭3", 4: "3", 5: "4", 6: "♯4", 7: "5", 8: "♭6", 9: "6", 10: "♭7", 11: "7" };
  const chordOf = (c, t) => `${DEG[mod(c[3] - t, 12)]}[${[...new Set(c.slice(0, 3).map((m) => mod(m - c[3], 12)))].sort((x, y) => x - y).join(".")}]`;
  P.forEach((p, i) => {
    const x = realize(p, { r: rng(300 + i) }); if (!x.satb) return; const e = eighthsOf(p, x, { r: rng(900 + i) }); if (!e) return;
    for (const [who, it] of [["ours", { ...x, lines: e.lines }], ["his", { satb: p.satb, keys: p.keys, lines: p.lines }]]) {
      const c = approachOf(it); N[who]++; for (const k in c) S[who][k] = (S[who][k] || 0) + c[k];
      const n = it.satb.length, t = tonic(it.keys[n - 1]), q = [n - 3, n - 2, n - 1];
      const fb = q.map((k) => DEG[mod(it.satb[k][3] - t, 12)]).join("-"), fc = q.map((k) => chordOf(it.satb[k], t)).join(" → ");
      F[who][fb] = (F[who][fb] || 0) + 1; G[who][fc] = (G[who][fc] || 0) + 1;
    }
    process.stderr.write(`\r${i + 1}/${P.length}`);
  });
  process.stderr.write("\n");
  console.log(`${N.ours} phrases · a 100 phrases (the unisons over the whole phrase: a 100 quarters) · ours / his`);
  for (const k of [...new Set([...Object.keys(S.ours), ...Object.keys(S.his)])]) console.log(`  ${k.padEnd(40)} ${(100 * (S.ours[k] || 0) / N.ours / (k.startsWith("unisons, whole") ? 100 : 1)).toFixed(1).padStart(6)} / ${(100 * (S.his[k] || 0) / N.his / (k.startsWith("unisons, whole") ? 100 : 1)).toFixed(1).padStart(6)}`);
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 12);
  for (const [name, X] of [["the last three quarters' bass, degrees of the final key", F], ["their chords: the bass's degree [intervals above it]", G]]) {
    console.log(`\n${name} (phrases) · ours | his`); const a = top(X.ours), b = top(X.his);
    for (let i = 0; i < 12; i++) console.log(`  ${(a[i] ? a[i][1] + " " + a[i][0] : "").padEnd(48)} ${b[i] ? b[i][1] + " " + b[i][0] : ""}`);
  }
}
