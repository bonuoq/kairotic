// SPDX-License-Identifier: MPL-2.0
// Kairotic — Study 76: an automatic judge before the ear (#353, the review thread). Each four-part phrase, Bach's or
// the engine's, is read as a handful of measures the two threads already take (how likely each line is, its eighths,
// its chromatic notes, how the bass moves against the soprano, how voices move together); a pair — one Bach's, one
// the engine's, over the same soprano — is judged by a logistic model on the difference of their measures, as the
// listener judges a pair. Trained and checked on held-out phrases by chorale; it screens variants so the listener is
// left for confirmations.
//
// Its noise: the same arm screened at two seeds (the bridge's and the eighths' draws) differs by up to about 5 points
// on 150 held-out phrases (#353: 75.2 / 80.0 before #601, the same code). So give every screen figure as a range over
// two seeds, and read a difference under 5 points as none.
import { lineBits } from "./line.mjs";
import { togetherOf } from "./realize.mjs";

const mod = (a, m) => ((a % m) + m) % m;
const PCN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const E = 1e-6, V4 = ["soprano", "alto", "tenor", "bass"];
const tonicPc = (t) => mod(PCN[t[0]] + (/[#♯]/.test(t) ? 1 : 0) - (/[b♭]/.test(t.slice(1)) ? 1 : 0), 12);
/** The pitch classes of a key's signature ({tonic, mode}; minor natural). */
export const signature = (key) => { const t = tonicPc(key.tonic), s = key.mode === "minor" ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]; return new Set(s.map((x) => mod(x + t, 12))); };
const at = (L, t) => { for (const [o, m, l] of L || []) if (o <= t + E && t < o + l - E) return [o, m]; return null; };

/** The names of the measures, in the order measuresOf returns them. */
export const MEASURES = [
  "bits alto", "bits tenor", "bits bass",
  "eighths alto", "eighths tenor", "eighths bass",
  "rising chromatic alto", "rising chromatic tenor", "rising chromatic bass", "chromatic quarters",
  "bass leaps", "bass steps", "outer contrary", "outer parallel 3rds/6ths",
  "together 3rds/6ths", "together contrary", "off-beat clashes not by step",
  "inner held", "inner leaps", "alto–tenor spacing", "soprano–alto spacing",
  // (the chords, #353: what the listener named once the eighths were cleared — read from the four quarters alone)
  "6/4s", "first inversions", "7th chords", "no 3rd", "last inverted", "ends on the tonic", "falls a 5th into the end",
];

// (a quarter's chord from its four notes: the root whose triad or 7th holds them all, preferring the fuller; null
// where none does — a passing sonority)
const SHAPES = [[0, 4, 7, 10], [0, 3, 7, 10], [0, 4, 7, 11], [0, 3, 6, 10], [0, 3, 6, 9], [0, 4, 7], [0, 3, 7], [0, 3, 6], [0, 4, 8]];
export function chordOf(c) {
  const pcs = [...new Set(c.map((m) => mod(m, 12)))], bass = mod(c[3], 12);
  let best = null;
  for (let r = 0; r < 12; r++) for (const sh of SHAPES) {
    const rel = pcs.map((p) => mod(p - r, 12));
    if (!rel.every((x) => sh.includes(x)) || !rel.includes(0)) continue;
    const score = rel.length * 2 - (sh.length - rel.length) + (rel.includes(sh[1]) ? 1 : 0);
    if (!best || score > best.score) best = { root: r, shape: sh, score };
  }
  if (!best) return null;
  const rel = new Set(pcs.map((p) => mod(p - best.root, 12)));
  return { root: best.root, bassIs: mod(bass - best.root, 12), seventh: best.shape.length === 4 && rel.has(best.shape[3]), third: rel.has(3) || rel.has(4), size: rel.size };
}

/**
 * The measures of a four-part phrase: {satb: [[S, A, T, B] MIDI a quarter], lines: {voice: [[onset, MIDI, quarters]]},
 * key: {tonic, mode}}. Rates are a quarter (or a move); bits are a note, under the judge of lines (line.mjs).
 */
export function measuresOf({ satb, lines, key }) {
  const n = satb.length, sig = signature(key), out = [];
  for (const v of ["alto", "tenor", "bass"]) out.push(lineBits(lines, n, { voices: [v] }).bits);
  for (const v of ["alto", "tenor", "bass"]) out.push(lines[v].filter(([on]) => on < n - E && Math.abs(on % 1) > E).length / n);
  for (const vi of [1, 2, 3]) { let r = 0; for (let t = 0; t + 1 < n; t++) if (!sig.has(mod(satb[t][vi], 12)) && satb[t + 1][vi] - satb[t][vi] === 1) r++; out.push(r / n); }
  out.push(satb.filter((c) => c.some((m) => !sig.has(mod(m, 12)))).length / n);
  let leaps = 0, steps = 0, moves = 0, both = 0, contrary = 0, par = 0;
  for (let t = 1; t < n; t++) {
    const db = satb[t][3] - satb[t - 1][3], ds = satb[t][0] - satb[t - 1][0];
    if (db) { moves++; if (Math.abs(db) > 4) leaps++; if (Math.abs(db) <= 2) steps++; }
    if (db && ds) { both++; if (Math.sign(db) !== Math.sign(ds)) contrary++; else if ([3, 4, 8, 9].includes(mod(satb[t][0] - satb[t][3], 12))) par++; }
  }
  out.push(moves ? leaps / moves : 0, moves ? steps / moves : 0, both ? contrary / both : 0, both ? par / both : 0);
  let clash = 0;
  for (let k = 1; k < 2 * n - 1; k += 2) {
    const t = k / 2, s = V4.map((v) => at(lines[v], t));
    if (s.some((x) => !x)) continue;
    const moved = s.map((x) => Math.abs(x[0] - t) < E);
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
      if (moved[i] === moved[j]) continue;
      const iv = mod(s[i][1] - s[j][1], 12);
      if (![1, 2, 6, 10, 11].includes(iv) && !(iv === 5 && j === 3)) continue;
      const v = moved[i] ? i : j, L = lines[V4[v]], x = L.findIndex(([o]) => Math.abs(o - t) < E);
      const step = (a, b) => a && b && Math.abs(a[1] - b[1]) >= 1 && Math.abs(a[1] - b[1]) <= 2;
      if (!(step(L[x - 1], L[x]) && step(L[x], L[x + 1]))) clash++;
    }
  }
  const tg = togetherOf(lines, n), tp = tg.parallel, tc = tg.contrary;
  out.push(tp / n, tc / n, clash / n);
  let held = 0, ilp = 0, im = 0, at2 = 0, sa = 0;
  for (let t = 0; t < n; t++) { at2 += satb[t][1] - satb[t][2]; sa += satb[t][0] - satb[t][1];
    if (t) for (const vi of [1, 2]) { const d = Math.abs(satb[t][vi] - satb[t - 1][vi]); im++; if (!d) held++; if (d > 4) ilp++; } }
  out.push(im ? held / im : 0, im ? ilp / im : 0, at2 / n, sa / n);
  const ch = satb.map(chordOf), last = ch[n - 1];
  const share = (f) => ch.slice(0, -1).filter((x) => x && f(x)).length / Math.max(1, n - 1);
  out.push(share((x) => !x.seventh && x.third && [6, 7, 8].includes(x.bassIs)), share((x) => [3, 4].includes(x.bassIs)), share((x) => x.seventh),
           satb.filter((c) => { const x = chordOf(c); return x && !x.third; }).length / n,
           last && last.bassIs === 0 ? 0 : 1, last && last.root === tonicPc(key.tonic) ? 1 : 0, n > 1 && mod(satb[n - 2][3] - satb[n - 1][3], 12) === 7 ? 1 : 0);
  return out;
}

/** A trained screen: {weights, mean, sd} over MEASURES' differences (Bach's less the other's). */
export function standardize(rows) {
  const k = rows[0].length, mean = Array(k).fill(0), sd = Array(k).fill(0);
  for (const r of rows) r.forEach((x, i) => (mean[i] += x / rows.length));
  for (const r of rows) r.forEach((x, i) => (sd[i] += (x - mean[i]) ** 2 / rows.length));
  return { mean, sd: sd.map((s) => Math.sqrt(s) || 1) };
}
/**
 * Fit the pair model: diffs are measuresOf(Bach's) − measuresOf(the other's), each pair seen both ways round (label 1
 * when Bach's is the first); a logistic regression without intercept, L2 λ, by Newton's method on the scaled
 * differences (scaled by their spread, not centred: a pair either way round is the same pair).
 */
export function fitScreen(diffs, { lambda = 1, iters = 30 } = {}) {
  const k = diffs[0].length, sd = Array(k).fill(0);
  for (const d of diffs) d.forEach((x, i) => (sd[i] += (x * x) / diffs.length));
  for (let i = 0; i < k; i++) sd[i] = Math.sqrt(sd[i]) || 1;
  const X = [], y = [];
  for (const d of diffs) { const z = d.map((x, i) => x / sd[i]); X.push(z, z.map((x) => -x)); y.push(1, 0); }
  let w = Array(k).fill(0);
  for (let it = 0; it < iters; it++) {
    const g = w.map((wi) => lambda * wi), H = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => (i === j ? lambda : 0)));
    X.forEach((x, m) => { const p = 1 / (1 + Math.exp(-x.reduce((s, xi, i) => s + xi * w[i], 0))), q = p * (1 - p);
      for (let i = 0; i < k; i++) { g[i] -= (y[m] - p) * x[i]; for (let j = 0; j < k; j++) H[i][j] += q * x[i] * x[j]; } });
    w = w.map((wi, i) => wi - solve(H, g)[i]);
  }
  return { weights: w, sd };
}
function solve(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j]; }
  }
  return M.map((r, i) => r[n] / r[i]);
}
/** How sure the screen is that the first of a pair is Bach's: P from the difference of the two's measures. */
export const screenP = (model, a, b) => 1 / (1 + Math.exp(-a.reduce((s, x, i) => s + ((x - b[i]) / model.sd[i]) * model.weights[i], 0)));
