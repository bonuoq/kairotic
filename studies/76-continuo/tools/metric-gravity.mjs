// SPDX-License-Identifier: MPL-2.0
// Study 76 · metric-gravity.mjs (#353): the harmony against the bar, ours beside Bach's.
//   node studies/76-continuo/tools/metric-gravity.mjs [phrases: 150]   (from the repository root)
// The maintainer: what is missing is the sense of tonal gravity against the bar's metre and the soprano's and the bass's
// tunes; Bach has patterns (a repeated note, an octave leap, a falling line) the engines do not treat alike, and the
// metre matters. Counted at the quarters (phrases.json's `strong`: the strong beats, 1 and 3 in 4/4, 1 in 3/4), the final chord left out:
//   by metric place (the strong beats / the weak beats):
//     the chord changes        — the four voices' pitch classes differ from the quarter before;
//     the bass moves            — the bass's pitch differs from the quarter before;
//     tonic or dominant, root   — the bass on the key's 1 or 5 with a root-position triad above (a 3rd and a 5th);
//     a 6/4 or a 7th chord      — 6/4: a 4th and a 6th over the bass; 7th: a 7th or 2nd over it;
//   the patterns, and what the harmony does there:
//     the soprano repeats a note — the chord changes under it (by its place: into a strong beat or a weak one);
//     the bass repeats a note    — the chord changes over it (same split);
//     the bass leaps an octave   — the chord is kept (same pitch classes) or changes; and where the leap lands;
//     the bass falls by step three quarters or more — how many such runs a 100 quarters, and the share of its notes
//                                  bearing a 6 (first inversion) chord.
import { readFileSync } from "node:fs";
import { realize, isHeldOut, rng } from "../kairotic/realize.mjs";
const mod = (a, m) => ((a % m) + m) % m, PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const tonic = (k) => { const m = /^([A-G])([#♯b♭]*)/.exec(k); return mod(PC[m[1]] + [...m[2]].reduce((s, a) => s + ("#♯".includes(a) ? 1 : -1), 0), 12); };
const pcs = (c) => [...new Set(c.map((m) => mod(m, 12)))].sort((a, b) => a - b).join(".");
const above = (c) => new Set(c.slice(0, 3).map((m) => mod(m - c[3], 12)));
export function gravityOf(x, strong) {
  const S = x.satb, n = S.length - 1, c = {}, inc = (k, by = 1) => (c[k] = (c[k] || 0) + by), place = (q) => (strong[q] ? "strong beats" : "weak beats");
  for (let q = 1; q < n; q++) {
    const p = place(q), iv = above(S[q]), t = tonic(x.keys[q]), deg = mod(S[q][3] - t, 12);
    inc(`quarters · ${p}`);
    if (pcs(S[q]) !== pcs(S[q - 1])) inc(`the chord changes · ${p}`);
    if (S[q][3] !== S[q - 1][3]) inc(`the bass moves · ${p}`);
    if ((deg === 0 || deg === 7) && (iv.has(3) || iv.has(4)) && iv.has(7) && !iv.has(10) && !iv.has(11)) inc(`tonic or dominant, root position · ${p}`);
    if (iv.has(5) && (iv.has(8) || iv.has(9))) inc(`a 6/4 · ${p}`);
    if ([10, 11, 1, 2].some((i) => iv.has(i))) inc(`a 7th or 2nd over the bass · ${p}`);
    // (the patterns)
    if (S[q][0] === S[q - 1][0]) { inc(`soprano repeats · ${p}`); if (pcs(S[q]) !== pcs(S[q - 1])) inc(`soprano repeats, the chord changes · ${p}`); }
    if (S[q][3] === S[q - 1][3]) { inc(`bass repeats · ${p}`); if (pcs(S[q]) !== pcs(S[q - 1])) inc(`bass repeats, the chord changes · ${p}`); }
    if (Math.abs(S[q][3] - S[q - 1][3]) === 12) { inc(`bass octave leap, landing · ${p}`); if (pcs(S[q]) === pcs(S[q - 1])) inc(`bass octave leap, the chord kept · ${p}`); }
  }
  // (falling runs of the bass by step, three quarters or more: their count, and the share of their notes over a 6 chord)
  let run = 0;
  const close = (end) => { if (run >= 2) { inc("bass falling runs"); for (let q = end - run; q <= end; q++) { inc("bass falling-run notes"); const iv = above(S[q]); if ((iv.has(3) || iv.has(4)) && (iv.has(8) || iv.has(9)) && !iv.has(7)) inc("bass falling-run notes over a 6 chord"); } } run = 0; };
  for (let q = 1; q <= n; q++) { const d = S[q - 1][3] - S[q][3]; if (d === 1 || d === 2) run++; else close(q - 1); }
  close(n);
  return c;
}
if (import.meta.url.endsWith(process.argv[1])) {
  const P = JSON.parse(readFileSync("studies/_shared/chorales/phrases.json", "utf8")).phrases.filter((p) => isHeldOut(p) && p.strong).slice(0, +process.argv[2] || 150);
  const T = { ours: {}, his: {} };
  P.forEach((p, i) => { const x = realize(p, { r: rng(300 + i) }); if (!x.satb) return;
    for (const [w, it] of [["ours", x], ["his", p]]) { const c = gravityOf(it, p.strong); for (const k in c) T[w][k] = (T[w][k] || 0) + c[k]; }
    process.stderr.write(`\r${i + 1}/${P.length}`); });
  process.stderr.write("\n");
  const pct = (o, a, b) => `${(100 * (o[a] || 0) / (o[b] || 1)).toFixed(1).padStart(5)} %`;
  const row = (label, a, b) => console.log(`  ${label.padEnd(56)} ${pct(T.ours, a, b)}   ${pct(T.his, a, b)}`);
  console.log(`${T.ours["quarters · strong beats"] + T.ours["quarters · weak beats"]} quarters (strong beats ${T.ours["quarters · strong beats"]}) · ours / his`);
  for (const p of ["strong beats", "weak beats"]) {
    console.log(`\n${p}:`);
    for (const k of ["the chord changes", "the bass moves", "tonic or dominant, root position", "a 6/4", "a 7th or 2nd over the bass"]) row(k, `${k} · ${p}`, `quarters · ${p}`);
    row("the soprano repeats a note (of the quarters)", `soprano repeats · ${p}`, `quarters · ${p}`);
    row("… and the chord changes under it", `soprano repeats, the chord changes · ${p}`, `soprano repeats · ${p}`);
    row("the bass repeats a note (of the quarters)", `bass repeats · ${p}`, `quarters · ${p}`);
    row("… and the chord changes over it", `bass repeats, the chord changes · ${p}`, `bass repeats · ${p}`);
    row("the bass leaps an octave, landing here (of the quarters)", `bass octave leap, landing · ${p}`, `quarters · ${p}`);
    row("… and the chord is kept", `bass octave leap, the chord kept · ${p}`, `bass octave leap, landing · ${p}`);
  }
  const Q = (o) => o["quarters · strong beats"] + o["quarters · weak beats"];
  console.log(`\nthe bass falling by step three quarters or more: ${(100 * T.ours["bass falling runs"] / Q(T.ours)).toFixed(1)} / ${(100 * T.his["bass falling runs"] / Q(T.his)).toFixed(1)} runs a 100 quarters`);
  row("… its notes over a 6 chord", "bass falling-run notes over a 6 chord", "bass falling-run notes");
}
