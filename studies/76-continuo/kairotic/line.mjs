// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 76 · continuo: the judge of whole lines (#353). The listener hears moves Bach would not make — not
// rules broken (at the eighths ours keep them as his do) but lines less his. Each inner and bass voice read as moves
// (interval, length, on or off the beat), each costed by how often Bach makes it after the two before
// (line-tables.mjs, studies/_shared/chorales/tools/lines.mjs), backed off to how often he makes it at all: the bits a
// note a phrase's lines cost. Bach's held-out phrases cost about 3.3, ours were 4.2.

import { LINE_TABLES } from "./line-tables.mjs";

export const LINE_VOICES = ["alto", "tenor", "bass"];
const cap = (d) => Math.max(-12, Math.min(12, d));
const EPS = 1e-6;
/** A line's moves ([[onset, MIDI, length]], cut at n quarters): "interval|length|beat" each, from its second note. */
export function lineEvents(line, n = Infinity) {
  const L = line.filter(([on]) => on < n - EPS), out = [];
  for (let k = 1; k < L.length; k++) {
    const [on, m, d0] = L[k], d = Math.min(d0, n - on);
    out.push(`${cap(m - L[k - 1][1])}|${d < 0.75 ? "e" : d < 1.25 ? "q" : "l"}|${Math.abs(on % 1) < EPS ? "on" : "off"}`);
  }
  return out;
}
/** −log2 P of a move after two, by voice (interpolated with the unigram as the context is heard more). */
export function moveBits(voice, a, b, c, { T = LINE_TABLES, lambda = 5 } = {}) {
  const U = T.uni[voice], un = Object.values(U).reduce((s, x) => s + x, 0), pu = ((U[c] || 0) + 0.5) / (un + 0.5 * 400);
  const k = a !== null && b !== null && T.tri[voice][a + " " + b];
  if (!k) return -Math.log2(pu);
  const kn = Object.values(k).reduce((s, x) => s + x, 0), l = kn / (kn + lambda);
  return -Math.log2(l * ((k[c] || 0) / kn) + (1 - l) * pu);
}
/** The bits a note a phrase's lines ({alto, tenor, bass}) cost under Bach's (voices: those to judge). → {bits, notes} */
export function lineBits(lines, n, { voices = LINE_VOICES } = {}) {
  let s = 0, k = 0;
  for (const v of voices) {
    const e = lineEvents(lines[v], n);
    for (let i = 2; i < e.length; i++) { s += moveBits(v, e[i - 2], e[i - 1], e[i]); k++; }
  }
  return { bits: k ? s / k : 0, notes: k };
}
