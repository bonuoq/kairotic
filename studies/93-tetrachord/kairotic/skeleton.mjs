// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 93 · tetrachord: the skeleton (discussions #353, #731). Four notes going down by step are given, in
// the upper voice or in the lower one, a whole note each (two half bars; the last one, one); the other voice is found, a
// note a half bar, by two sets of rules that are already in @kairotic/rules, used as they are:
//
//   counterpoint  canon-2 (canon.mjs), the rules of Studies 38–46: two voices, note against note, suspensions
//   partimento    partimento-1 (rules.mjs), those of Studies 51–59: a voice over a bass, dissonances prepared, or
//                 passing over a held bass
//
// Neither is asked for a whole piece: the rules of how one starts and ends are off, and the last vertical is the
// style's (:ends). Four notes leave few enough lines to write them all, so nothing here is estimated: the lines each
// set allows are listed, and each line knows which sets accept it. The Rule of the Octave is read as a mould (does each
// bass note bear the chord it gives?), not as a law: what it asks and the style refuses — an unprepared 4/2 or 7 — is
// refused by the rules on dissonance.
import { load as loadPackage } from "../../_shared/packages.mjs";
const [R, C, T, F] = await Promise.all([loadPackage("rules", "rules.mjs"), loadPackage("rules", "canon.mjs"), loadPackage("rules", "tonal.mjs"), loadPackage("rules", "soft.mjs")]);
const { codeOf, codeDegree: D, codeAlter: A, keyOf, mod } = T;

export const N = 7, STRONG = [0, 2, 4, 6];
/** The modes by their final on the white keys. */
export const MODES = { ionian: "C", dorian: "D", phrygian: "E", lydian: "F", mixolydian: "G", aeolian: "A" };
export const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
export const RULE_SETS = ["counterpoint", "partimento"];
export const plain = (name) => name.replace("♯", "#").replace("♭", "b");

/**
 * What is given: a mode, on its white-key final; which four notes (line: "tear", A G F E, whatever the mode; "final",
 * from the final down to its 5th); and where they are (place: "above", the upper voice; "below", the bass).
 */
export function givenOf({ mode = "aeolian", line = "tear", place = "above" } = {}) {
  if (!MODES[mode]) throw new Error(`no such mode: ${mode}`);
  const key = { tonic: MODES[mode], mode }, K = keyOf(key), first = line === "tear" ? "A" : MODES[mode];
  // (above, from E4 up to C5's line; below, an octave and more under it)
  const i = LETTERS.indexOf(first), oct = place === "above" ? (i <= 2 ? 5 : 4) : i <= 2 ? 4 : 3;
  const top = codeOf(K, first + oct), codes = [0, 1, 2, 3].map((s) => T.codeOf3(D(top) - s, 0));
  const units = codes.flatMap((c, j) => (j < 3 ? [c, c] : [c]));
  const low = D(codes[3]), high = D(codes[0]);
  // the other voice: an octave and a 3rd of room, meeting the given one at most in a unison
  const range = place === "above" ? [low - 11, low + 1] : [high - 1, high + 11];
  return { mode, line, place, key, K, codes, units, range, names: codes.map((c) => name(K, c)),
           degrees: codes.map((c) => mod(D(c), 7) + 1).map((d, j, a) => (j === 0 && d === 1 ? 8 : d)).join(" ") };
}
export const name = (K, c) => K.name(D(c), A(c));
export const midi = (K, c) => K.midi(D(c), A(c));

/** The interval between two codes, the lower first: its class in steps (0 the octave … 6 the 7th), its size, whether it
 *  is consonant (in two voices the 4th is not). */
export function vertical(K, lo, hi) {
  const steps = D(hi) - D(lo), cls = mod(steps, 7), semis = midi(K, hi) - midi(K, lo), s = mod(semis, 12);
  const consonant = (cls === 0 && s === 0) || (cls === 4 && s === 7) || (cls === 2 && (s === 3 || s === 4)) || (cls === 5 && (s === 8 || s === 9));
  return { steps, semis, cls, consonant, perfect: consonant && (cls === 0 || cls === 4), says: T.CLASS_FIG[cls] };
}
const pair = (g, x, c) => (g.place === "above" ? [c, x] : [x, c]);

// ─── the two sets of rules ───
// each: judge(U, t, c) → {rule, why} or null, of the note c after the other voice's line U
function counterpoint(g) {
  const { K, units, range: [clo, chi] } = g, ds = units.map(D);
  const CV = C.canonVoices({ tonic: 0, key: g.key, k: g.place === "above" ? -7 : 7, d: 0, b: 2, n: N, lo: Math.min(...ds), hi: Math.max(...ds), clo, chi,
                             imitation: 0, given: units, spacing: 16, maxHold: 2, on: { start: false, final: false, approach: false, cadence: false } }, "imitation-2");
  const comes = CV.voices[1].solver;
  return (U, t, c) => {
    const e = comes.check(U, t, c);
    if (e) return { rule: "counterpoint/line", why: e.replace("the comes: ", "") };
    const X = { W: [units.slice(0, t), U], t, x: [units[t], c] };
    for (const r of CV.between) { const why = r.check(X); if (why) return { rule: `counterpoint/${r.id}`, why: why.replace("the comes", "the other voice").replace("the dux", "the given voice") }; }
    return null;
  };
}
// (its rules of a piece's edges off, the figures left to the moulds; ro false: no tritone unprepared)
const PARTIMENTO = R.STYLES["partimento-1"].rules.map(([id]) => id).filter((id) => !["edges", "figures", "from-bass", "range"].includes(id));
function partimento(g) {
  const { K, units, range: [clo, chi] } = g;
  const bassUnits = (codes) => codes.map((c, t) => ({ d: D(c), r: A(c), strong: t % 2 === 0, struck: t === 0 || codes[t - 1] !== c }));
  const rulesOf = (bass) => { const w = R.overBassWorld(K, bass, {}); return { w, rules: PARTIMENTO.map((id) => R.RULES[id](w, id === "parallels" ? { structural: true } : {})) }; };
  const crossed = (c, x) => { const [l, h] = pair(g, x, c); return D(h) < D(l) ? "the voices cross" : D(h) - D(l) > 16 ? "too far apart" : null; };
  const out = (c) => (D(c) < clo || D(c) > chi ? "out of range" : null);
  // (every rule at t after U; "the work does not end…" is said only of the last unit: a prefix is not an end)
  const ask = (W, U, t, c) => {
    const x = W.w.at(U, t, c);
    for (const r of W.rules) { const why = r.check(x); if (why && !(t < N - 1 && /does not end/.test(why))) return { rule: `partimento/${r.id}`, why }; }
    return null;
  };
  // the chord a partimento player takes over a bass with no figures (rules.mjs's octaveDefault): the Rule of the Octave's
  // where it goes by step, a 5/3 where it leaps, a 6/3 on the 7th degree. The upper voice sounds in it on the strong half
  // bars (a suspension stands for the note it goes to). A chord is known when the bass's next strong note is.
  const chordOf = (lo, i) => { const drs = STRONG.slice(0, lo.length).map((_, j) => ({ d: D(lo[j]), r: A(lo[j]) })); return R.octaveDefault(K, drs.map(() => ({})), drs, i, 3); };
  const figures = (U, t, c) => {
    if (t % 2 || t === 0) return null;
    const V = [...U, c], [lo, hi] = g.place === "above" ? [V, units] : [units, V], strong = STRONG.filter((u) => u <= t).map((u) => lo[u]);
    for (const i of t === N - 1 ? [t / 2 - 1, t / 2] : [t / 2 - 1]) {
      // (the first and the last bear a 5/3 in a piece; four notes are a tract of one, so there a 6/3 does as well)
      const edge = i === 0 || i === 3, chord = edge ? "6/5/3" : chordOf(strong, i), v = vertical(K, lo[2 * i], hi[2 * i]);
      const cls = v.consonant || 2 * i === N - 1 ? v.cls : vertical(K, lo[2 * i + 1], hi[2 * i + 1]).cls;
      if (cls !== 0 && !chord.split("/").some((f) => T.FIG_CLASS(Number(f)) === cls)) return { rule: "partimento/figures", why: `over ${name(K, lo[2 * i])} a partimento player takes ${chord}, with no ${T.CLASS_FIG[cls]}` };
    }
    return null;
  };
  if (g.place === "below") {
    const W = rulesOf(units.map((c, t) => ({ d: D(c), r: A(c), strong: t % 2 === 0, struck: t % 2 === 0 })));
    return (U, t, c) => { const far = out(c) || crossed(c, units[t]); return far ? { rule: "partimento/range", why: far } : ask(W, U, t, c) || figures(U, t, c); };
  }
  // (the bass is what is found: the rules read the given upper voice over it, and the bass's own line keeps the melodic
  // ones: its notes in the mode, its intervals, its turn after a leap)
  const line = ["scale", "hold", "intervals", "leaps", "ficta"];
  return (U, t, c) => {
    const v = vertical(K, c, units[t]), far = out(c) || crossed(c, units[t]) || null;
    if (far) return { rule: "partimento/range", why: far };
    // (said at once, before its world is made: the upper voice is held on the weak half bar, so nothing passes there)
    if (t % 2 && !v.consonant && U[t - 1] !== c) return { rule: "partimento/dissonance", why: "a dissonance on a weak unit: over a held bass" };
    const f = figures(U, t, c);
    if (f) return f;
    const own = R.overBassWorld(K, bassUnits([...U, c]), {}), x = own.at(U, t, c);
    for (const id of line) { const why = R.RULES[id](own, {}).check(x); if (why) return { rule: `partimento/${id}`, why: `the bass: ${why}` }; }
    return ask(rulesOf(bassUnits([...U, c])), units.slice(0, t), t, units[t]);
  };
}
/** The rules of both sets for what is given, with the style's end: {counterpoint, partimento}, each (U, t, c) → {rule, why} | null. */
export function judges(g, style) {
  const ends = style.ends.map((f) => T.FIG_CLASS(f));
  const end = (f) => (U, t, c) => {
    const e = f(U, t, c);
    if (e || t < N - 1) return e;
    const v = vertical(g.K, ...pair(g, g.units[t], c));
    return v.consonant && ends.includes(v.cls) ? null : { rule: "style/ends", why: `it ends on ${style.ends.map((x) => (x === 8 ? "an octave" : x === 3 ? "a 3rd" : `a ${x}th`)).join(", ")}, not a ${v.says}` };
  };
  return { counterpoint: end(counterpoint(g)), partimento: end(partimento(g)) };
}
export const candidates = (g) => {
  const out = [];
  for (let d = g.range[0]; d <= g.range[1]; d++) for (const a of [-1, 0, 1]) if (a === 0 || g.K.ficta(d) === a) out.push(T.codeOf3(d, a));
  return out;
};

// ─── what a line costs: soft.mjs's weights, the line's shape and the verticals it makes ───
const W0 = { ...F.defaultWeights(), alternation: 0 };
function costOf(g, U, t, c, style = {}) {
  const { K, units } = g, lower = (x, y) => (g.place === "above" ? [y, x] : [x, y]);
  const dis = (u, x) => !vertical(K, ...pair(g, units[u], x)).consonant;
  const ctx = { N: 7, strong: (u) => u % 2 === 0, lowerFirst: lower,
                quality: (l, h) => { const k = mod(h - l, 7); return k === 0 || k === 4 ? "perfect" : k === 2 || k === 5 ? "imperfect" : "dissonant"; },
                dissonant: () => dis(t, c), suspension: t % 2 === 0 && dis(t, c) };
  // (a note held through its bar is the skeleton at rest: it costs nothing, and moving inside the bar a little, since the
  // movement between two notes is the diminution's to make)
  const weak = t % 2 === 1, still = weak && U[t - 1] === c;
  if (still) return {};
  // (Morley: "the perfect concordes doe not so well beare out the discords as the vnperfect doe")
  const after = weak && dis(t - 1, U[t - 1]) && vertical(K, ...pair(g, units[t], c)).perfect ? (style.weights || {})["imperfect-after-discord"] || 0 : 0;
  // (the last 3rd is major where the mode can raise it: the lament closes on E with its G♯)
  const last = t === N - 1 ? vertical(K, ...pair(g, units[t], c)) : null, minor = last && last.cls === 2 && mod(last.semis, 12) === 3 ? (style.weights || {})["minor-third-at-the-end"] || 0 : 0;
  return { ...(minor ? { "minor-third-at-the-end": minor } : {}), ...(after ? { "imperfect-after-discord": after } : {}), ...F.melodicParts(U.map(D), D(c), W0), ...F.verticalParts(units.slice(0, t).map(D), U.map(D), D(units[t]), D(c), ctx, W0), ...(weak ? { "inside-the-bar": 2 } : {}) };
}
export const costParts = costOf;
export const sum = (parts) => Object.values(parts).reduce((a, b) => a + b, 0);

/** What a mould's :when reads of a line. */
export function factsOf(g, U) {
  const V = U.map((c, t) => vertical(g.K, ...pair(g, g.units[t], c)));
  const bound = STRONG.filter((t) => !V[t].consonant && t > 0).map((t) => V[t].says).join(" ");
  return { mode: g.mode, place: g.place, line: g.degrees, strong: STRONG.map((t) => V[t].says).join(" "), bound: bound || null, octave: octave(g, U) };
}
// the Rule of the Octave (rules.mjs), on the bass's strong notes: does the upper voice sound in the chord it gives?
function octave(g, U) {
  const [lo, hi] = g.place === "above" ? [U, g.units] : [g.units, U];
  const drs = STRONG.map((t) => ({ d: D(lo[t]), r: A(lo[t]) })), notes = STRONG.map(() => ({}));
  // (it is a rule for a bass that goes by step)
  if (!drs.every((x, i) => i === 0 || Math.abs(x.d - drs[i - 1].d) === 1)) return false;
  return STRONG.every((t, i) => {
    const chord = R.octaveDefault(g.K, notes, drs, i, 3), v = vertical(g.K, lo[t], hi[t]);
    // (a suspension stands for the note it goes to)
    const cls = v.consonant || t === N - 1 ? v.cls : vertical(g.K, lo[t + 1], hi[t + 1]).cls;
    return cls === 0 || chord.split("/").some((f) => T.FIG_CLASS(Number(f)) === cls);
  });
}

/**
 * Every line of the other voice that a set of rules allows: [{U (codes), cost, sets (which allow it)}]. fixed: {unit:
 * code}, the notes the musician fixed; there the rules are not asked (free) or are (the default).
 */
export function lines(g, J, { rules = "either", fixed = {}, free = false, style = {} } = {}) {
  const codes = candidates(g), found = new Map(), sets = rules === "either" || rules === "both" ? RULE_SETS : [rules];
  for (const set of sets) {
    const U = [];
    const go = (cost) => {
      const t = U.length;
      if (t === N) {
        const k = U.join(), had = found.get(k);
        if (had) had.sets.push(set); else found.set(k, { U: [...U], cost, sets: [set] });
        return;
      }
      for (const c of fixed[t] !== undefined ? [fixed[t]] : codes) {
        if (!(free && fixed[t] !== undefined) && J[set](U, t, c)) continue;
        const add = sum(costOf(g, U, t, c, style));
        U.push(c); go(cost + add); U.pop();
      }
    };
    go(0);
  }
  return [...found.values()].filter((l) => rules !== "both" || l.sets.length === 2);
}
export { D, A, codeOf, mod };
