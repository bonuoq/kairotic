// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 93 · tetrachord: rhythm and diminution over a skeleton, in either voice (discussions #353, #342).
// Study 64's figures, there functions over the upper voice, are read here from data (moulds.edn, :figures) and written
// on whichever voice moves; its rhythms (CELLS, RHYTHM, tieOk) are used as they are.
//
// A half bar goes from a note of the skeleton to the next. Its cell says how many notes it has; its figure, which. A
// figure's new notes are consonant with the other voice unless the figure frees them, and the surface is judged again:
// what was right in the skeleton can be wrong once it moves.
import { holds } from "../../80-answer/kairotic/choose.mjs";
import { CELLS, RHYTHM, tieOk } from "../../64-florid/kairotic/florid.mjs";
import { vertical, D, A, midi, name, mod } from "./skeleton.mjs";
export { CELLS };

const sign = Math.sign;
/** A figure's notes, as steps from its first one: from the data (0, −1, [:toward 1], :next) and s, the steps to the next note. */
export const shapeOf = (notes, s) => notes.map((x) => (x === "next" ? s : Array.isArray(x) ? x[1] * sign(s) + 0 : x));
/** A figure's variants, each with its id (the figure's, and the variant's after a +). */
export const variantsOf = (f) => (f.variants ? f.variants.map((v) => ({ ...f, id: `${f.id}+${v.id}`, mould: f.id, notes: v.notes })) : [{ ...f, mould: f.id }]);

/**
 * Each half bar of the skeleton as the figures' :when reads it: :steps from its note to the next; :suspended, its note is
 * a suspension (held over the bar line, dissonant there); :held, its note is held into one.
 */
export function contextOf(g, U) {
  const dis = (t) => !vertical(g.K, ...(g.place === "above" ? [U[t], g.units[t]] : [g.units[t], U[t]])).consonant;
  return U.slice(0, -1).map((a, t) => ({ steps: D(U[t + 1]) - D(a), suspended: t > 0 && t % 2 === 0 && U[t - 1] === a && dis(t),
                                         held: (t + 1) % 2 === 0 && U[t + 1] === a && dis(t + 1) }));
}

// a new note as the mode has it, raised where it leads up by step (musica ficta: tonal.mjs's), as the skeleton's rules ask
function spell(K, d, next) {
  const deg = mod(d, 7), up = next !== null && D(next) === d + 1;
  if (up && K.ficta(d) > 0 && !K.fictaAtEnd(d) && (deg === 6 || (deg === 5 && A(next) === 1))) return 3 * d + 2;
  return 3 * d + 1;
}

/**
 * What a half bar can carry: every figure whose :when holds, with its notes, and the rule it breaks if it breaks one:
 * [{id, mould, cell, names, codes, shape, ties, last, refused: {rule, why} | null}]. next: the skeleton's note after it.
 */
export function optionsAt(g, U, t, ctx, figures, style) {
  const { K } = g, a = U[t], b = U[t + 1], other = g.units[t], after = g.units[t + 1], out = [];
  const v = (c, o) => vertical(K, ...(g.place === "above" ? [c, o] : [o, c]));
  for (const f of figures) {
    if (!holds(f.when, ctx)) continue;
    for (const one of variantsOf(f)) {
      const shape = shapeOf(one.notes, ctx.steps), codes = [];
      // (from the last note back: a raised one is known by the note it leads to)
      for (let j = shape.length - 1; j >= 0; j--) codes[j] = shape[j] === 0 ? a : D(a) + shape[j] === D(b) ? b : spell(K, D(a) + shape[j], codes[j + 1] ?? b);
      const seq = [...codes, b];
      const refuse = () => {
        for (let j = 1; j < seq.length; j++) {
          const m = Math.abs(midi(K, seq[j]) - midi(K, seq[j - 1])), s = Math.abs(D(seq[j]) - D(seq[j - 1]));
          if (m === 6 || m === 10 || m === 11 || m > 12 || (s === 1 && m === 3)) return { rule: "surface/interval", why: `${name(K, seq[j - 1])}–${name(K, seq[j])}: a tritone, a 7th, an augmented 2nd or wider than an octave` };
        }
        const [lo, hi] = g.range;
        if (codes.some((c) => D(c) < lo - 2 || D(c) > hi + 2)) return { rule: "surface/range", why: "out of range" };
        // (the voices do not cross; the note itself may be a unison)
        const x = codes.find((c) => v(c, other).steps < 0);
        if (x !== undefined) return { rule: "surface/crossing", why: `${name(K, x)} crosses the other voice` };
        const j = codes.findIndex((c, i) => i > 0 && shape[i] !== 0 && !f.free.includes(i) && !v(c, other).consonant);
        if (j > 0) return { rule: "surface/consonance", why: `${name(K, codes[j])} is dissonant, and this figure does not free it` };
        if (style.rules["two-dissonances"]) for (let i = 1; i < codes.length; i++)
          if (!v(codes[i], other).consonant && !v(codes[i - 1], other).consonant && codes[i] !== codes[i - 1])
            return { rule: "surface/two-dissonances", why: `${name(K, codes[i - 1])} and ${name(K, codes[i])}: two dissonances together` };
        // the last note into the next bar: no parallel perfects on the surface either
        if (t % 2 === 1) {
          const l = codes[codes.length - 1], p = v(l, other), q = v(b, after);
          if (l !== b && p.perfect && q.perfect && p.cls === q.cls && sign(D(b) - D(l)) === sign(D(after) - D(other)))
            return { rule: "surface/parallels", why: `${name(K, l)}–${name(K, b)}: parallel ${p.cls === 0 ? "octaves" : "5ths"} made by the diminution` };
        }
        // a dissonance between two perfects of a kind does not part them (Ornithoparchus, Morley): read on the strong half
        // bars, the second one reached through dissonances alone
        if (style.rules["dissonance-under-parallels"] && t % 2 === 1) {
          const p0 = v(U[t - 1], other), q = v(b, after), between = [U[t], ...codes.slice(1)].filter((c) => c !== U[t - 1]);
          if (p0.perfect && q.perfect && p0.cls === q.cls && U[t - 1] !== b && between.length && between.every((c) => !v(c, other).consonant))
            return { rule: "surface/dissonance-under-parallels", why: `a dissonance alone between two ${p0.cls === 0 ? "octaves" : "5ths"} does not save them` };
        }
        return null;
      };
      const refused = refuse(), ties = codes[codes.length - 1] === b;
      for (const cell of f.cells) out.push({ id: `${one.id}/${cell}`, mould: one.mould, why: f.why, cell, codes, names: codes.map((c) => name(K, c)), shape, ties,
                                             last: CELLS[cell][CELLS[cell].length - 1], refused });
    }
  }
  return out;
}

/** Whether a half bar's figure can be followed by the next one's cell (Study 64's rule for ties). */
export const follows = (o, cell) => tieOk(o, cell);

// ─── the rhythm: a cell a half bar, Study 64's preferences (RHYTHM: GTTM's) ───
const W8 = [1, 0, 0.3, 0, 0.6, 0, 0.3, 0];
const onsets = (rr) => { const out = []; let p = 0; for (const c of rr) for (const d of CELLS[c]) { out.push([p, d]); p += d; } return out; };
const activity = (rr) => (onsets(rr).length - 2) / 4;
/** What a rhythm costs (six cells, three bars), by preference: density is how busy its middle is (0 … 1); cellCosts, the style's. */
export function rhythmParts(cells, density, cellCosts = {}) {
  const bars = [0, 2, 4].map((i) => [cells[i], cells[i + 1]]), parts = {}, add = (k, x) => { if (x) parts[k] = (parts[k] || 0) + x; };
  for (const c of cells) add("style-rhythm", cellCosts[c] || 0);
  bars.forEach((rr, i) => {
    const ns = onsets(rr), k = rr.join(), p = i > 0 ? bars[i - 1].join() : null, q = i > 1 ? bars[i - 2].join() : null;
    for (let j = 1; j < ns.length; j++) if (ns[j][1] > ns[0][1]) add("longer-on-the-beat", RHYTHM.mpr5 * (1 - W8[ns[j][0]] / 2));
    if (CELLS[rr[0]].length > CELLS[rr[1]].length) add("calm-then-busy", RHYTHM.inner);
    if (p === k && k !== "H,H") add("again", q === k ? RHYTHM.third : RHYTHM.again); else if (q === k) add("again", RHYTHM.aba);
    add("arc", RHYTHM.arc * Math.abs(activity(rr) - density * Math.sin((Math.PI * (i + 0.5)) / 3)));
  });
  return parts;
}
export const RHYTHM_WORDS = { "longer-on-the-beat": "a longer note off the beat than on it", "calm-then-busy": "the bar's first half busier than its second",
                              "style-rhythm": "what the style makes these rhythms cost",
                              again: "a bar like the one before (once it draws, a third time it tires)", arc: "how far from the arc of activity asked" };
