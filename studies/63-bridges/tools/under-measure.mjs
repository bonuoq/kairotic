// SPDX-License-Identifier: MPL-2.0
// Study 63 · bridges: the bass under Bach's soprano (kairotic/under.mjs) measured against Bach, on the phrases the
// tables left out (chorales whose number is a multiple of 5):
//   node studies/63-bridges/tools/under-measure.mjs [variant] [how many phrases] [seed]
//   (UNDER_COSTS=continuo: with the chorale thread's tables, @kairotic/rules' continuo.mjs)
// For each phrase one bass drawn under his soprano: how many of its notes are his (the pitch, the pitch class), how
// many of its figures, how surprised the model is by his bass (bits a note: his line's probability, every chord and
// key under it summed), and the shapes Bach's tables count (figures, motion with the soprano, leaps and steps, the
// cadence's bass).
import { readFileSync } from "node:fs";
import { underBridge, isHeldOut, figureOf, beatsOf, bassMovesOf } from "../kairotic/under.mjs";
import { chordOf, functionOf } from "../kairotic/functions.mjs";
import { KIND_INTERVALS } from "../kairotic/under.mjs";
import * as CONTINUO from "../../../packages/rules/assets/continuo.mjs";

const variant = process.argv[2] || "all", N = Number(process.argv[3] || 1e9), seed = Number(process.argv[4] || 1);
let x = seed * 7919 + 13;
const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646;
// (UNDER_SET=tune: chorales numbered 1 more than a multiple of 5 instead — among those the tables count — to set the
// weights on without looking at the held-out ones; UNDER_WEIGHTS: weights as JSON)
// UNDER_COSTS=continuo: the chorale thread's tables (@kairotic/rules' continuo.mjs) in place of under-tables.mjs's)
const tune = process.env.UNDER_SET === "tune", weights = JSON.parse(process.env.UNDER_WEIGHTS || "{}"), continuo = process.env.UNDER_COSTS === "continuo" ? CONTINUO : null;
// (UNDER_METER=3/4: only the phrases in that metre)
const meterOnly = process.env.UNDER_METER || null;
const P = JSON.parse(readFileSync("studies/_shared/chorales/phrases.json", "utf8")).phrases.filter((p) => (tune ? Number(p.chorale) % 5 === 1 : isHeldOut(p)) && p.satb.length >= 3 && (!meterOnly || p.meter === meterOnly)).slice(0, N);
// (by the metre's beat: the bass held, and held under the same chord)
const byBeat = { ours: {}, Bach: {} };
const beatAdd = (who, beats, B, chords) => { for (let t = 1; t < B.length; t++) { const o = (byBeat[who][beats[t]] ??= { n: 0, held: 0, same: 0 }); o.n++;
  if (B[t] === B[t - 1]) { o.held++; if (chords[t] && chords[t - 1] && chords[t].root === chords[t - 1].root && chords[t].kind === chords[t - 1].kind) o.same++; } } };
const stat = () => ({ fig: {}, motion: {}, steps: 0, thirds: 0, leaps: 0, wide: 0, par36: 0, both: 0, held: 0, moves: 0, end51: 0, ends: 0 });
const add = (st, S, B, figs, key) => {
  const tp = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11 }[key.tonic] ?? 0;
  figs.forEach((f) => { st.fig[f || "other"] = (st.fig[f || "other"] || 0) + 1; });
  for (let t = 1; t < S.length; t++) {
    const ds = Math.sign(S[t] - S[t - 1]), db = Math.sign(B[t] - B[t - 1]), d = Math.abs(B[t] - B[t - 1]);
    const m = !ds && !db ? "static" : !ds || !db ? "oblique" : ds === db ? "similar" : "contrary";
    st.motion[m] = (st.motion[m] || 0) + 1; st.moves++;
    // (held, steps, 3rds, wider: bassMovesOf's classes — the one count, under.mjs)
    { const mv = bassMovesOf([B[t - 1], B[t]]); st.held += mv.held; st.steps += mv.step; st.leaps += mv.third + mv.wider; st.thirds += mv.third; }
    if (d > 4) st.wide++;
    // (both moving: in parallel 3rds, 6ths or 10ths — the same imperfect consonance before and after, the same way)
    if (ds && db) { st.both++; const i0 = ((S[t - 1] - B[t - 1]) % 12 + 12) % 12, i1 = ((S[t] - B[t]) % 12 + 12) % 12, imp = (i) => [3, 4, 8, 9].includes(i);
      if (ds === db && imp(i0) && imp(i1) && Math.abs(i0 - i1) <= 1) st.par36++; }
  }
  st.ends++;
  const b0 = ((B.at(-2) - tp) % 12 + 12) % 12, b1 = ((B.at(-1) - tp) % 12 + 12) % 12;
  if (b1 === 0 && b0 === 7) st.end51++;
};
const ours = stat(), bach = stat();
// (secondary dominants: a chord whose function in the chorale's key is an applied dominant — whatever local key a
// reading gives it —, resolved where the next quarter's chord is its target; and its figure)
const PCN = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11 };
const sec = () => ({ n: 0, resolved: 0, quarters: 0, fig: {} });
const secOurs = sec(), secBach = sec();
const pitchesOfChord = (root, kind, bass) => { const r = PCN[root] ?? root; return [36 + bass, ...KIND_INTERVALS[kind].map((x) => 48 + ((r + x) % 12))]; };
const secondary = (acc, chords, key) => {
  acc.quarters += chords.length;
  chords.forEach((c, t) => {
    if (!c) return;
    const f = functionOf(c.pitches, key);
    if (!f || f.fn !== "A") return;
    acc.n++; acc.fig[c.figure] = (acc.fig[c.figure] || 0) + 1;
    const nx = chords[t + 1];
    if (nx && (f.targets || [f.target]).includes(nx.root % 12)) acc.resolved++;
  });
};
let same = 0, samePc = 0, sameFig = 0, notes = 0, bits = 0, bitsN = 0, none = 0, inf = 0, dis = 0, disBach = 0, ends = [0, 0, 0];
// (a key by its tonic's pitch class and mode, however spelt)
const keyId = (k) => { const [t, m] = String(k).split(" "); const L = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[t[0]]; const a = (t.match(/[#♯]/g) || []).length - (t.match(/[b♭]/g) || []).length; return `${(L + a + 12) % 12}${m}`; };
const t0 = Date.now();
for (const p of P) {
  const S = p.satb.map((c) => c[0]), Bb = p.satb.map((c) => c[3]), n = S.length;
  const bachFigs = p.satb.map((c) => { const ch = chordOf(c); return ch && ch.extra === null ? figureOf(ch) : null; });
  add(bach, S, Bb, bachFigs, p.cadence || p.key);
  secondary(secBach, p.satb.map((c) => { const ch = chordOf(c); return ch && ch.extra === null ? { pitches: c, root: ch.root, figure: figureOf(ch) } : null; }), p.key);
  const U = underBridge({ soprano: S, key: p.key, strong: p.strong, variant, weights, continuo });
  const y = U.possible ? U.draw(r) : null;
  if (!y) { none++; continue; }
  add(ours, S, y.bass, y.chords.map((c) => c.figure), p.cadence || p.key);
  { const bt = beatsOf(p.strong, p.meter); beatAdd("ours", bt, y.bass, y.chords.map((c) => ({ root: PCN[c.root] ?? c.root, kind: c.kind })));
    beatAdd("Bach", bt, Bb, p.satb.map((c) => chordOf(c))); }
  dis += y.chords.filter((c) => c.dissonance).length;
  if (keyId(y.keys[0]) === keyId(p.keys[0])) ends[0]++;
  if (keyId(y.keys.at(-1)) === keyId(p.keys.at(-1))) ends[1]++;
  if (keyId(y.keys[0]) === keyId(p.keys[0]) && keyId(y.keys.at(-1)) === keyId(p.keys.at(-1))) ends[2]++;
  secondary(secOurs, y.chords.map((c, t) => ({ pitches: pitchesOfChord(c.root, c.kind, y.bass[t] % 12), root: PCN[c.root], figure: c.figure })), p.key);
  if (continuo) disBach += p.satb.filter((_, t) => { const d = continuo.dissonanceOf(p, t); return d && d.voice === "soprano"; }).length;
  for (let t = 0; t < n; t++) { notes++; if (y.bass[t] === Bb[t]) same++; if ((y.bass[t] - Bb[t]) % 12 === 0) samePc++; if (bachFigs[t] && y.chords[t].figure === bachFigs[t] && (y.bass[t] - Bb[t]) % 12 === 0) sameFig++; }
  const lp = U.logProb(Bb);
  if (lp === -Infinity) inf++; else { bits += -lp / Math.LN2; bitsN += n; }
}
const pc = (a, b) => (100 * a / Math.max(1, b)).toFixed(1) + "%";
const dist = (o) => { const s = Object.values(o).reduce((a, b) => a + b, 0); return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${(100 * v / s).toFixed(1)}`).join(", "); };
console.log(`${variant}: ${P.length} phrases held out, ${none} without a bass, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
console.log(`  Bach's bass note for note ${pc(same, notes)}, its pitch class ${pc(samePc, notes)}, its pitch class and figure ${pc(sameFig, notes)}`);
console.log(`  Bach's bass under the model: ${(bits / Math.max(1, bitsN)).toFixed(2)} bits a note (${inf} phrases outside it)`);
console.log(`  in Bach's local keys: the first ${pc(ends[0], P.length - none)}, the last ${pc(ends[1], P.length - none)}, both ${pc(ends[2], P.length - none)}`);
console.log(`  the soprano a dissonance: ${dis} quarters of ${notes}${continuo ? ` (Bach ${disBach})` : ""}`);
for (const [k, a] of [["ours", secOurs], ["Bach", secBach]]) console.log(`  ${k}: secondary dominants ${(100 * a.n / Math.max(1, a.quarters)).toFixed(1)} a 100 quarters, ${pc(a.resolved, a.n)} resolved, ${pc(a.n - (a.fig["5/3"] || 0) - (a.fig["7"] || 0), a.n)} inverted · ${dist(a.fig)}`);
for (const [k, st] of [["ours", ours], ["Bach", bach]]) {
  console.log(`  ${k}: figures ${dist(st.fig)}`);
  console.log(`        motion ${dist(st.motion)} · held ${pc(st.held, st.moves)}, steps ${pc(st.steps, st.moves)}, leaps ${pc(st.leaps, st.moves)} (3rds ${pc(st.thirds, st.moves)}, wider ${pc(st.wide, st.moves)}) · parallel 3rds/6ths/10ths ${pc(st.par36, st.moves)} · ⑤–① ends ${pc(st.end51, st.ends)}`);
}
console.log("  by beat (the bass held · held under the same chord): " + Object.keys(byBeat.Bach).sort().map((k) => `${k} ours ${pc(byBeat.ours[k]?.held || 0, byBeat.ours[k]?.n)} · ${pc(byBeat.ours[k]?.same || 0, byBeat.ours[k]?.n)}, Bach ${pc(byBeat.Bach[k].held, byBeat.Bach[k].n)} · ${pc(byBeat.Bach[k].same, byBeat.Bach[k].n)}`).join(" | "));
