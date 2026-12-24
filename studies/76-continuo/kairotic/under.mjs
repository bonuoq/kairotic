// SPDX-License-Identifier: MPL-2.0
// Study 63 · bridges: the bass under a soprano (Study 76 · continuo, #353) — the bridge of the outer voices with the
// soprano given at every unit: a bass in quarters, its figures and its local keys, drawn exactly (backward messages,
// as outer.mjs's bridges) under Bach's soprano.
//
//   the state      of each quarter: (local key, bass note, chord over it — its figure)
//   the rules      always: the soprano a chord tone (or, with continuo.mjs's BACH_DISSONANCES, a suspension, passing,
//                  neighbour or held note as Bach's); the bass in its range, below the soprano, no augmented 2nd, nor
//                  wider than the octave (a tritone or a 7th as rare as his); no parallel 5ths or octaves between the outer
//                  voices, nor direct ones with the soprano leaping
//   the costs      −log of how often Bach does it (under-tables.mjs, counted on his chorales, or the `costs` given):
//                  the chord over its bass degree (the rule of the octave as he plays it, by mode, in the local key),
//                  the soprano over the bass, their relative motion, the bass's move, a bass held on a strong beat
//                  or a weak one, the cadence into the fermata and its chord, the key the phrase begins in
//   functions      a succession the grammar of a tonal phrase refuses (functions.mjs, read in the local keys) costing
//                  `functions` (so applied dominants resolve, the one- and two-chord tonicizations among them)
//   keys           the local key moves as Bach's do (outer.mjs's KEY_MOVES, KEY_RATE times as eager); off (no-keys):
//                  every quarter in the chorale's key
//   economy        the bass's figures (its move and its chord) as words, one heard before cheaper — in the forward
//                  draw only, as the bridges' economy
//
// Pure data and functions.

import { functionOf, grammarErrors } from "./functions.mjs";
import { KEY_MOVES, KEY_RATE, keyName, keyOfName } from "./outer.mjs";
import { lexicon, economyOf } from "./bits.mjs";
import { UNDER_TABLES } from "./under-tables.mjs";
import { CADENCE3 } from "./cadence3-tables.mjs";
import { isLeadingTone, leadingToneDoubled, inKeyNote, outerOctaves } from "./rules.mjs";
import { keyOf, degreeOf } from "./tonal.mjs";

export { keyOfName };
const mod = (a, m) => ((a % m) + m) % m;
const LOG0 = -Infinity;
const lse = (a, b) => (a === LOG0 ? b : b === LOG0 ? a : Math.max(a, b) + Math.log1p(Math.exp(-Math.abs(a - b))));
const TONICS = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11 };
const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const tonicPc = (key) => TONICS[String(key.tonic || "C").replace("♯", "#").replace("♭", "b")] ?? 0;
const isMinor = (key) => key.mode === "minor" || key.mode === "aeolian";
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10];

/** The chords' kinds (functions.mjs's), their intervals above the root. */
export const KIND_INTERVALS = { "": [0, 4, 7], m: [0, 3, 7], "°": [0, 3, 6], "+": [0, 4, 8], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], "°7": [0, 3, 6, 9], "ø7": [0, 3, 6, 10] };
const TRIAD = ["5/3", "6/3", "6/4"], SEVENTH = ["7", "6/5", "4/3", "4/2"];
/** A chord's figure over its bass ({root, kind, bass}, pitch classes): "5/3", "6/3", "6/4", "7", "6/5", "4/3", "4/2". */
export function figureOf(ch) {
  const iv = KIND_INTERVALS[ch.kind];
  if (!iv) return null;
  const i = iv.indexOf(mod(ch.bass - ch.root, 12));
  return i < 0 ? null : (iv.length === 3 ? TRIAD : SEVENTH)[i];
}
/** The root of the chord of a kind with this figure over this bass (pitch classes). */
export function rootOf(bass, figure, kind) {
  const iv = KIND_INTERVALS[kind], i = (iv.length === 3 ? TRIAD : SEVENTH).indexOf(figure);
  return i < 0 ? null : mod(bass - iv[i], 12);
}
/** Whether a phrase is one the tables leave out, to measure on: its chorale's number a multiple of 5. */
export const isHeldOut = (p) => Number(p.chorale) % 5 === 0;

// (each chord tone's figure number by inversion: which of the chord's notes is the bass → the numbers of the others)
const NUMBERS = { "5/3": [1, 3, 5], "6/3": [6, 1, 3], "6/4": [4, 6, 1], 7: [1, 3, 5, 7], "6/5": [6, 1, 3, 5], "4/3": [4, 6, 1, 3], "4/2": [2, 4, 6, 1] };
const NATURAL = [0, 2, 4, 5, 7, 9, 11], LETTER = "CDEFGAB";
/** The pitch class each letter (C … B) has in the key signature of `key`. */
export function letterPcs(key) {
  const t = LETTER.indexOf(String(key.tonic || "C")[0].toUpperCase()), sc = isMinor(key) ? MINOR : MAJOR, out = [];
  for (let i = 0; i < 7; i++) out[(t + i) % 7] = mod(tonicPc(key) + sc[i], 12);
  return out;
}
/** A chord's root as a letter (0 … 6) in `key`: the letter the signature gives it; a root out of the signature the
 *  letter above lowered (♭VII, ♭VI), or the one below raised for a diminished chord (a leading tone's: ♯iv°). */
function rootLetter(root, kind, sig) {
  const i = sig.indexOf(root);
  if (i >= 0) return i;
  const up = sig.findIndex((pc) => mod(pc - 1, 12) === root), down = sig.findIndex((pc) => mod(pc + 1, 12) === root);
  if (/°|ø/.test(kind)) return down >= 0 ? down : up;
  return up >= 0 ? up : down;
}
/**
 * A chord's figure as a continuo player reads it against the key signature of `home`: the figure's numbers, top down,
 * a note out of the signature marked on its number (♯, ♭, or ♮ where it undoes the signature) — a number the figure
 * leaves out added where its note is altered ("6/5/♯3"). Each note is spelt as the chord's letters have it (its root's
 * letter, a 3rd, a 5th, a 7th above). Not yet Bach's abbreviations (continuo.mjs's BACH_WRITES do those).
 */
export function figureText(root, kind, figure, home) {
  const iv = KIND_INTERVALS[kind], nums = NUMBERS[figure], sig = letterPcs(home), r = rootLetter(root, kind, sig);
  const shown = figure.split("/").map(Number), marks = {};
  iv.forEach((x, i) => {
    const pc = mod(root + x, 12), num = nums[i];
    if (num === 1) return;
    const L = (r + 2 * i) % 7, d = mod(pc - sig[L] + 6, 12) - 6;
    if (!d) return;
    marks[num] = mod(pc - NATURAL[L], 12) === 0 ? "♮" : d > 0 ? (d === 2 ? "𝄪" : "♯") : (d === -2 ? "𝄫" : "♭");
  });
  const all = [...new Set([...shown, ...Object.keys(marks).map(Number)])].sort((a, b) => b - a);
  return all.map((x) => (marks[x] || "") + x).join("/");
}

/** Each quarter's beat in its metre: "3:1" "3:2" "3:3" in a triple metre (3/4, 3/2), "2:s" "2:w" otherwise — the
 *  metre given ("3/4"), or read from the strong quarters (two weak ones in a row after a strong one, twice: triple). */
export function beatsOf(strong = [], meter = null) {
  let last = -1, gaps = 0;
  const dist = strong.map((s, t) => (s ? ((last = t), 0) : last < 0 ? null : t - last));
  dist.forEach((d) => { if (d === 2) gaps++; });
  const triple = meter ? /^3\//.test(String(meter)) : gaps >= 2;
  return strong.map((s, t) => (!triple ? (s ? "2:s" : "2:w") : s ? "3:1" : dist[t] === 2 || (dist[t] === null && strong[t + 1]) ? "3:3" : "3:2"));
}

/** The soprano's structural cue for where a phrase ends: its strong quarters and its last note (twice), how many in the
 *  chorale's tonic triad less how many in its relative's (−3…3) — a relative pair has the same notes; only what falls
 *  on the downbeats and the cadence tells them apart. */
export function relativeCue(soprano, strong, key) {
  const tp = tonicPc(key), minor = isMinor(key), n = soprano.length;
  const H = (minor ? [0, 3, 7] : [0, 4, 7]).map((x) => mod(tp + x, 12)), R = (minor ? [3, 7, 10] : [9, 0, 4]).map((x) => mod(tp + x, 12));
  let c = 0;
  soprano.forEach((s, t) => { if (!strong[t] && t !== n - 1) return; const w = t === n - 1 ? 2 : 1, pc = mod(s, 12); if (H.includes(pc)) c += w; if (R.includes(pc)) c -= w; });
  return Math.max(-3, Math.min(3, c));
}
/** Where a chord ends a phrase over the chorale's key: on its tonic, its relative's, or elsewhere. */
export const endClass = (root, key) => { const rd = mod(root - tonicPc(key), 12); return rd === 0 ? "home" : rd === (isMinor(key) ? 3 : 9) ? "rel" : "other"; };

/** −log of a count's share of its table (counts {category: n}), smoothed: an unseen category as one seen half a time. */
function coster(table, alpha = 0.5) {
  const entries = Object.entries(table || {}), N = entries.reduce((a, [, c]) => a + c, 0), V = entries.length + 1;
  const z = Math.log(N + alpha * V), unseen = z - Math.log(alpha);
  const m = new Map(entries.map(([k, c]) => [String(k), z - Math.log(c + alpha)]));
  return (k) => m.get(String(k)) ?? unseen;
}
const costersOf = (T) => ({
  vertical: coster(T.vertical), motion: coster(T.motion), move: coster(Object.fromEntries(Object.entries(T.move).filter(([k]) => k !== "0"))),
  // (a leap's size among the leaps: −log P(size | a leap of a 3rd or more), the commonest 0 — so it shapes which leap,
  // not whether: a 3rd Bach's commonest)
  leap: (() => { const L = Object.fromEntries(Object.entries(T.move).filter(([k]) => Number(k) >= 3)), c = coster(L), m = Math.min(...Object.keys(L).map(c)); return (k) => c(k) - m; })(), chord: coster(T.chord), end: coster(T.end),
  endChord: coster(T.endChord), held: { strong: coster(T.held.strong), weak: coster(T.held.weak) }, start: coster(T.start), finish: coster(T.finish || {}),
  beat: Object.fromEntries(Object.entries(T.beat || {}).map(([k, v]) => [k, coster(v)])),
  follow: Object.fromEntries(Object.entries(T.follow || {}).map(([k, v]) => [k, coster(v)])),
  endCue: Object.fromEntries(Object.entries(T.endCue || {}).map(([k, v]) => [k, coster(v)])),
});
/** The chords over each bass degree Bach uses at least `min` times, by mode: [{bassRel, figure, kind}]. */
/** −log P(kind | the bass degree and the figure), from counts as under-tables.mjs's: which chord a figure is. */
const kindCoster = (T) => {
  const tot = {};
  for (const [k, c] of Object.entries(T.chord)) { const [b, f] = k.split("|"); tot[`${b}|${f}`] = (tot[`${b}|${f}`] || 0) + c; }
  return (bassRel, figure, kind) => { const c = T.chord[`${bassRel}|${figure}|${kind}`] || 0, z = tot[`${bassRel}|${figure}`] || 0; return Math.log(z + 1) - Math.log(c + 0.5); };
};
/**
 * The costs of @kairotic/rules' continuo.mjs (the chorale thread's tables: BACH_OUTER_VERTICAL, BACH_OUTER_PAIR,
 * BACH_DEGREE_CHORD, BACH_CADENCES) as the bridge reads them: the chord over a degree and the degree, the vertical,
 * the two voices' moves together (in place of the motion, the bass held and the step), the cadence's two quarters (in
 * place of the cadence's bass and chord). The kind of chord a figure is, the size of a leap and the key a phrase
 * begins in stay under-tables.mjs's.
 */
function continuoCosters(K) {
  // (the last three steps into the fermata, each its own table of pairs: BACH_CADENCE_STEPS, counts — −log P(pair |
  // step), an unseen pair as one seen half a time)
  const steps = K.BACH_CADENCE_STEPS ? Object.fromEntries(["major", "minor"].map((m) => [m, Object.fromEntries([1, 2, 3].map((k) => {
    const T = (K.BACH_CADENCE_STEPS[m] || {})[k] || {}, z = Object.values(T).reduce((a, b) => a + b, 0), V = Object.keys(T).length + 1;
    return [k, (w) => -Math.log(((T[w] || 0) + 0.5) / (z + 0.5 * V))];
  }))])) : null;
  const D = K.BACH_DEGREE_CHORD, cls = (d) => (d === 0 ? 2 : d < 0 ? (d >= -2 ? 1 : 0) : d <= 2 ? 3 : 4);
  const cad = Object.fromEntries(["major", "minor"].map((m) => {
    const rows = K.BACH_CADENCES[m] || [], floor = -Math.log(Math.min(...rows.map(([, x]) => x), 0.01) / 2);
    const map = new Map(rows.map(([w, x]) => [w, -Math.log(x)]));
    return [m, (w) => map.get(w) ?? floor];
  }));
  return Object.fromEntries(["major", "minor"].map((m) => [m, {
    chord: (bassRel, figure) => { const j = D[m].chords.indexOf(figure); return D[m].degree[bassRel] + (j < 0 ? 8 : D[m].chord[bassRel][j]); },
    vertical: (iv) => K.BACH_OUTER_VERTICAL[iv],
    pair: (ds, db) => K.BACH_OUTER_PAIR[cls(ds) * 5 + cls(db)],
    cadence: cad[m],
    steps: steps && steps[m],
  }]));
}
const inventoryOf = (T, min) => Object.entries(T.chord).filter(([, c]) => c >= min).map(([k]) => { const [b, figure, kind] = k.split("|"); return { bassRel: Number(b), figure, kind }; });

export const UNDER_RANGE = [36, 64];
/** The bass's height, in seven bands (MIDI: ≤ 40, 41–44, 45–48, 49–52, 53–56, 57–60, ≥ 61), each a weight of its own
 *  (`height0` … `height6`, 0 by default): the hard range stays, so a high bass stays possible, as rare as Bach makes it. */
export const HEIGHT_BANDS = [40, 44, 48, 52, 56, 60];
/** The bands' weights, moment-matched on the tuning chorales (≡ 1 mod 5, the model's exact expectations, damped; jointly with
 *  `UNDER_MOVES`): the bass in each band as often as Bach's (and jointly with `UNDER_TILT`), 1.9 / 8.5 / 25.3 / 32.5 / 21.2 / 10.0 / 0.6 % of quarters. On by default in the
 *  continuo mode. */
export const UNDER_HEIGHT = { height0: 0.682, height1: -0.022, height2: -0.096, height3: -0.115, height4: -0.071, height5: 0.165, height6: 1.134 };
/** The bass's moves by size (`mstep` 1–2 semitones, `third` 3–4, `wide` more; held is the rest), matched jointly with
 *  the heights on the tuning chorales (exact expectations, damped): Bach's 40.1 / 25.3 / 23.8 % of moves. With the
 *  heights alone the bridge's 3rds had fallen to 19.4 %. On by default in the continuo mode. */
/** The 7ths the bridge asks too often (step 3): the soprano as the 7th, resolving by step down (`sevSopRes`) or not
 *  (`sevSopFree`), and the passing 7th on a strong quarter (`sevStepS`), moment-matched on the tuning chorales (exact
 *  expectations) to Bach's 0.10, 0.05 and 0.10 a phrase; the held and weak passing 7ths left free. On by default in
 *  the continuo mode. */
export const UNDER_SEVENTHS = { sevSopRes: 1.042, sevSopFree: 1.592, sevStepS: 1.187 };
/** The voices' own refusals, for the outer voices the bridge chooses (#353): `@kairotic/rules`' predicates, the notes
 *  spelt in the unit's key (tonal.mjs' degreeOf), octaves read on pitches in the chorale's key. No test of the bridge's
 *  own: a note the key cannot spell is none of these. On by default in the continuo mode (`outer: null` turns it off). */
let OUTER_RULES = null;
export function outerFromRules() {
  const KS = new Map(), SP = new Map();
  const K = (key) => { const k = `${key.tonic}|${key.mode}`; let v = KS.get(k); if (!v) KS.set(k, (v = keyOf(key))); return v; };
  const spelt = (key, m) => { const k = `${key.tonic}|${key.mode}|${m}`; let v = SP.get(k); if (v === undefined) { const d = degreeOf(K(key), m); SP.set(k, (v = d ? { deg: ((d.d % 7) + 7) % 7, alt: d.r, step: d.d, semi: m } : null)); } return v; };
  return {
    inKey: (key, m) => { const l = spelt(key, m); return !!l && inKeyNote(l, K(key)); },
    leadingToneDoubled: (key, ms) => { const ls = ms.map((m) => spelt(key, m)); return ls.every(Boolean) && leadingToneDoubled(ls, key.mode); },
    outerOctaves: ({ home, sopS, sopT, bassS, bassT, heldBetween }) => { const P = [sopS, sopT, bassS, bassT].map((m) => spelt(home, m)); return P.every(Boolean) && outerOctaves(P[0], P[1], P[2], P[3], { held: heldBetween }); },
  };
}

export const UNDER_MOVES = { mstep: -0.102, third: -0.377, wide: 0.061 };
/** The bass's height by where it is in the phrase (step 2; #353, "a line as a line"): `tilt` weighs the height in
 *  octaves above C3, counted +1 in the phrase's first two thirds and −2 in its last, so that the phrase's mean is left
 *  to the bands. Matched jointly with the bands and the moves on the tuning chorales (exact expectations, damped) to
 *  Bach's 0.131. Without it the bridge's bass was level over the phrase where his comes down to the cadence (held-out
 *  phrases: −0.1 / 0.0 / +0.1 semitones from the mean by thirds against his +1.0 / +0.8 / −2.3; into an authentic
 *  close up a 4th 46 % against his 33 %). On by default in the continuo mode. */
export const UNDER_TILT = { tilt: -0.268 };
/** The bass's shape over the whole phrase (step 2; #353, the bass-alone deck: the bass that falls through the phrase
 *  preferred 14 times of 15, the one whose highest note is in the last third refused 13 of 16): sixteen draws, one kept
 *  by a cost on its line — its last note the phrase's highest, its highest note in the last third, its highest in the
 *  first third and its lowest in the last, a step followed by a step the same way (`shapeOf`). Matched on the tuning
 *  chorales to Bach's rates (10 / 14 / 27.5 % of phrases; 38 % of steps after a step), not past them, by the draws,
 *  matched with its own moves (mstep 0.12, third −0.58, wide −0.15 with it: the onward weight alone made the bass step
 *  more than his). Off by default since the deck for #634 (#353: the engine before it preferred 15 of 21 — more leaps
 *  of a 5th or more, the key path dragged); `UNDER_MOVES` back to #623's. Pass `weights: { ...UNDER_SHAPE, mstep: 0.12,
 *  third: -0.58, wide: -0.15 }` to hear it. */
export const UNDER_SHAPE = { shapeK: 16, shapeTop: 1.22, shapeLate: 1.31, shapeFall: 0.96, shapeOnward: -1.3 };
export const heightBand = (b) => { let i = 0; while (i < HEIGHT_BANDS.length && b > HEIGHT_BANDS[i]) i++; return i; };
export const UNDER_VARIANTS = [{ name: "all" }, { name: "no-functions", functions: 0 }, { name: "no-keys", keys: false }, { name: "no-economy", economy: 0 }];

/**
 * The bridge of a bass under a soprano: {soprano: [MIDI a quarter], key (the chorale's), strong: [bool], fermata:
 * [bool] (the cadences; by default the last quarter), costs (tables as under-tables.mjs's, in place of them), continuo
 * (@kairotic/rules' continuo.mjs, or its tables: the chorale thread's costs, read by continuoCosters),
 * weights, variant, temp, keysAt ({quarter: "G major"}: the local key a quarter must be in — Study 71's strategies give
 * Bach's first and last), bassAt ({quarter: MIDI}: the bass note a quarter must have — the skeleton of a bass given, its
 * strong quarters say, the bridge filling the rest), allowAt ({quarter: ({b, root, kind, figure, key}) → bool}: what a
 * quarter's state must be — Study 89's step 2 gives its cadence and its plan so, a pitch class in any octave)}. → {possible, logZ, n, draw(r, {lookahead}) → {bass, figures, chords, keys}, logProb(bass)
 * (the probability of a given bass line, every chord and key under it summed, the economy aside)}. draw's lookahead
 * (true): each quarter in proportion to every way from it to the end; false, left to right — each quarter by its own
 * cost from the one before alone, the end seen only to keep a way to it open (Study 71: against the bridge).
 */
/** A phrase's cadence, as the chorale-rules thread labels it (#353): the final chord's root over the chorale's tonic,
 *  and "+" when the bass falls a 5th (or rises a 4th) into it — "0+" an authentic close home, "7" a half close on V
 *  reached otherwise, "9+" one in vi. `cadenceContext`: what the soprano gives of it, its last two degrees over the
 *  chorale's tonic and the mode ("major|2,0"). `cadenceCost(table, ctx, label)`: −ln P(label | ctx) from a table of
 *  counts by context, backing off to the last degree alone, then to the mode. */
export const cadenceLabel = (rootPc, bassBefore, bassLast, key) => `${mod(rootPc - tonicPc(key), 12)}${bassBefore != null && mod(bassBefore - bassLast, 12) === 7 ? "+" : ""}`;
export const cadenceContext = (soprano, key) => { const tp = tonicPc(key), n = soprano.length;
  return `${isMinor(key) ? "minor" : "major"}|${mod(soprano[n - 2] - tp, 12)},${mod(soprano[n - 1] - tp, 12)}`; };
export function cadenceCost(table, ctx, label) {
  const [mode, ds] = ctx.split("|"), last = ds.split(",")[1];
  const levels = [table[ctx], table[`${mode}|*,${last}`], table[mode]].filter(Boolean);
  // (each level's share mixed with the next's, Witten–Bell: a context seen often leans on itself)
  let p = 1 / 64;
  for (let i = levels.length - 1; i >= 0; i--) { const T = levels[i], tot = Object.values(T).reduce((a, b) => a + b, 0), types = Object.keys(T).length;
    const lam = tot / (tot + types); p = lam * ((T[label] || 0) / tot) + (1 - lam) * p; }
  return -Math.log(p);
}

/** The weight with which the cadence table draws Bach's spread of cadences for a soprano's ending (beside `endCue`): our
 *  cadences cost 0.96 bits a phrase under his table, his own 0.92 (held out); at 1 they cost 0.79, the likeliest
 *  taken too often. Off by default until the deck has heard it: pass `weights: { cadenceTable: UNDER_CADENCE }`. */
export const UNDER_CADENCE = 0.6;
/** The weight of the cadence's three quarters given the soprano's (`cad3`, CADENCE3; step 1, #353: the V of two
 *  quarters): his closes 0.92 bits a phrase under his table, ours 1.26 without it, 0.92 at this weight (cadence-measure,
 *  150 held-out phrases); the V of two quarters it barely moves. Off by default until a deck has heard it: pass
 *  `weights: { cad3: UNDER_CAD3 }`. */
export const UNDER_CAD3 = 0.7;

/** The one count of a bass's moves (#353: the engine's steps had been given as 40.5, 44.7, 45.1 and 49.9% the same
 *  day): over the bass at the quarter — the bridge's draw, `realize`'s and `eighthsOf`'s alike, the eighths leaving the
 *  quarters as they are — every move from a quarter to the next, the held ones too, in four classes by semitones: held
 *  0, step 1–2, 3rd 3–4, wider 5 and more. Pass several basses to pool them. → {n, held, step, third, wider} (counts)
 *  and {…%} as shares of n. */
export function bassMovesOf(...basses) {
  const c = { n: 0, held: 0, step: 0, third: 0, wider: 0 };
  for (const B of basses) for (let t = 1; t < B.length; t++) {
    const d = Math.abs(B[t] - B[t - 1]); c.n++;
    c[d === 0 ? "held" : d <= 2 ? "step" : d <= 4 ? "third" : "wider"]++;
  }
  const pc = (k) => (c.n ? (100 * c[k]) / c.n : 0);
  return { ...c, pct: { held: pc("held"), step: pc("step"), third: pc("third"), wider: pc("wider") } };
}

/** Weights for the continuo mode halfway between those set by ear and those tools/under-learn.mjs learnt from Bach's
 *  basses (the tuning chorales, 24 steps). Learnt alone, his held-out bass is likelier (2.24 bits a note, against
 *  2.47) but the draws leap more, run less in 10ths and invert fewer applied dominants; halfway: 2.33, each of those
 *  nearer his than either. Not the default until the listener has heard it: pass `weights: UNDER_HALFWAY`. */
export const UNDER_HALFWAY = { chord: 0.676, kind: 1.1, vertical: 0.201, dissonance: 0.675, position: 0.783, appliedRoot: 0.618, endCue: 1.497, start: 0.883, pair: 0.462, leap: 2.405, follow: 0.577, beat: 1.05, keys: 0.953, functions: 3.084, resolve: 1.156, sameChord: 1.195, leading: 1.691, cadence: 0.55, cadenceSteps: 0.488 };

/** The bass's shape over the phrase, as the listener heard it (#353, `deck-versus-bass`): its last note the phrase's
 *  highest (`top`); its highest note in the last third (`late`); its highest note in the first third and its lowest in the last, on the line with repeats merged, as
 *  Study 76's line-shapes reads it (`fall`); a step followed by a step the same way (`onward`) or back (`back`), counted. */
export function shapeOf(bass) {
  const ms = []; for (const m of bass) if (ms.at(-1) !== m) ms.push(m);
  const hi = Math.max(...ms), lo = Math.min(...ms), th = (i) => (ms.length < 3 ? 1 : Math.min(2, Math.floor((3 * i) / ms.length)));
  let onward = 0, back = 0;
  for (let t = 2; t < bass.length; t++) { const a = bass[t - 1] - bass[t - 2], b = bass[t] - bass[t - 1]; if (Math.abs(a) >= 1 && Math.abs(a) <= 2 && Math.abs(b) >= 1 && Math.abs(b) <= 2 && Math.sign(a) === Math.sign(b)) onward++; if (Math.abs(a) >= 1 && Math.abs(a) <= 2 && Math.abs(b) >= 1 && Math.abs(b) <= 2 && Math.sign(a) === -Math.sign(b)) back++; }
  return { top: bass[bass.length - 1] === Math.max(...bass) ? 1 : 0, late: th(ms.indexOf(hi)) === 2 ? 1 : 0, fall: th(ms.indexOf(hi)) === 0 && th(ms.indexOf(lo)) === 2 ? 1 : 0, onward, back };
}
export const shapeCost = (bass, W) => { const s = shapeOf(bass); return (W.shapeTop || 0) * s.top + (W.shapeLate || 0) * s.late + (W.shapeFall || 0) * s.fall + (W.shapeOnward || 0) * s.onward + (W.shapeBack || 0) * s.back; };

/** The cadence's three quarters given the soprano's (step 1; #353, the V of two quarters): from CADENCE3, the bass's
 *  last three notes over the chorale's tonic by the soprano's last three and the mode, as two costs on the lattice's
 *  pairs — the pair into the penultimate quarter −ln P(b₋₃, b₋₂ | soprano), the last −ln P(b₋₁ | b₋₂, soprano) — each
 *  share mixed (Witten–Bell) with the same share given the soprano's last two notes, then given the mode alone. */
export function cadence3Coster(table, soprano, key) {
  const tp = tonicPc(key), n = soprano.length, m = isMinor(key) ? "minor" : "major";
  if (!table || n < 4) return null;
  const s = [n - 3, n - 2, n - 1].map((t) => mod(soprano[t] - tp, 12));
  const levels = [[], [], []];
  for (const [ctx, row] of Object.entries(table)) { const [mm, ds] = ctx.split("|"); if (mm !== m) continue; const d = ds.split(",").map(Number);
    const lv = d.join() === s.join() ? 0 : d[1] === s[1] && d[2] === s[2] ? 1 : 2;
    for (let l = lv; l < 3; l++) for (const [lab, c] of Object.entries(row)) levels[l].push([lab.split(",").map(Number), c]); }
  const prob = (sel) => { let p = 1 / 144;
    for (let l = 2; l >= 0; l--) { const rows = levels[l]; if (!rows.length) continue; const tot = rows.reduce((a, [, c]) => a + c, 0), hit = rows.reduce((a, [b, c]) => a + (sel(b) ? c : 0), 0);
      const types = new Set(rows.map(([b]) => sel.key(b))).size, lam = tot / (tot + types); p = lam * (hit / tot) + (1 - lam) * p; }
    return p; };
  const key2 = (x, y) => Object.assign((b) => b[0] === x && b[1] === y, { key: (b) => b[0] + "," + b[1] });
  const key21 = (y, z) => Object.assign((b) => b[1] === y && b[2] === z, { key: (b) => b[1] + "," + b[2] });
  const key1 = (y) => Object.assign((b) => b[1] === y, { key: (b) => String(b[1]) });
  const memo = new Map(), get = (k, f) => (memo.has(k) ? memo.get(k) : (memo.set(k, f()), memo.get(k)));
  return {
    into: (b3, b2) => get(`a${b3},${b2}`, () => -Math.log(prob(key2(b3, b2)))),
    last: (b2, b1) => get(`b${b2},${b1}`, () => -Math.log(prob(key21(b2, b1)) / prob(key1(b2)))),
  };
}

export function underBridge({ soprano, key, strong = [], fermata = null, costs = null, continuo = null, weights = {}, variant = "all", temp = 1, min = 3, range = UNDER_RANGE, keysAt = null, bassAt = null, allowAt = null, meter = null, learn = false, outer = undefined }) {
  const V = typeof variant === "string" ? UNDER_VARIANTS.find((v) => v.name === variant) || UNDER_VARIANTS[0] : variant;
  const W = { chord: 0.7, vertical: 0.5, motion: 0.5, move: 1.2, held: 1, end: 1, endChord: 1, keys: 1, start: 1, functions: 3, sameChord: 0.7, leading: 2, economy: 1,
              position: 1, applied: 0, resolve: 1.5, appliedRoot: 0.7, finish: 0, beat: 1, follow: 0, endCue: 2, cadenceTable: 0, cad3: 0, mstep: 0, third: 0, wide: 0, par36: 0, sevHeld: 0, sevStepW: 0, sevStepS: 0, sevFree: 0, sevSopRes: 0, sevSopFree: 0, tilt: 0, shapeTop: 0, shapeLate: 0, shapeFall: 0, shapeOnward: 0, shapeBack: 0, shapeK: 1, height0: 0, height1: 0, height2: 0, height3: 0, height4: 0, height5: 0, height6: 0, ...weights };
  if (V.functions === 0) { W.functions = 0; W.resolve = 0; }
  if (V.economy === 0) W.economy = 0;
  const tables = costs || UNDER_TABLES;
  if (!tables) throw new Error("bassUnder: no tables (run tools/under-tables.mjs, or give costs)");
  const n = soprano.length, T = Math.max(1e-3, temp), home = key, hm = isMinor(home) ? "minor" : "major", BEATS = beatsOf(strong, meter), CUE = relativeCue(soprano, strong, key);
  const CADTAB = (costs || UNDER_TABLES).cadences || null, CADCTX = cadenceContext(soprano, key);
  const C = { major: costersOf(tables.major), minor: costersOf(tables.minor) }, INV = { major: inventoryOf(tables.major, min), minor: inventoryOf(tables.minor, min) };
  // (the harmonic map: what the chord over its degree costs at this tenth of the phrase beyond what it costs anywhere —
  // −log P(degree|figure | tenth) + log P(degree|figure), so the chord is not counted twice; and an applied dominant's
  // figure as Bach's secondary dominants have it)
  const ratio = (part, whole, alpha = 0.5) => {
    const pz = Object.values(part || {}).reduce((a, b) => a + b, 0), wz = Object.values(whole || {}).reduce((a, b) => a + b, 0), V = Object.keys(whole || {}).length + 1;
    return (k) => (pz && wz ? -Math.log(((part[k] || 0) + alpha) / (pz + alpha * V)) + Math.log(((whole[k] || 0) + alpha) / (wz + alpha * V)) : 0);
  };
  // (continuo.mjs's BACH_DEGREE_BY_POSITION where given — [tenth][degree][chord] counts —, under-tables.mjs's otherwise)
  const posOf = (m) => {
    const D = continuo && continuo.BACH_DEGREE_BY_POSITION && continuo.BACH_DEGREE_CHORD;
    if (!D) return (tables[m] && tables[m].position) || [];
    const cols = continuo.BACH_DEGREE_CHORD[m].chords;
    return continuo.BACH_DEGREE_BY_POSITION[m].map((tenthRows) => {
      const o = {};
      tenthRows.forEach((row, deg) => row.forEach((c, j) => { if (c) o[`${deg}|${cols[j]}`] = c; }));
      return o;
    });
  };
  const POS = Object.fromEntries(["major", "minor"].map((m) => {
    const P = posOf(m), all = {};
    for (const d of P) for (const [k, c] of Object.entries(d)) all[k] = (all[k] || 0) + c;
    return [m, P.map((d) => ratio(d, all))];
  }));
  // (−log P(figure | a secondary dominant), its likeliest 0: it shapes which figure, never makes one likelier)
  // (with continuo.mjs's BACH_APPLIED: −log P(kind, inversion | the degree it leads to), the likeliest for that degree 0)
  const DEG = { major: { 2: "ii", 4: "iii", 5: "IV", 7: "V", 9: "vi", 11: "vii" }, minor: { 2: "ii", 3: "iii", 5: "IV", 7: "V", 8: "vi", 10: "vii" } };
  const KIND = { "": "V", 7: "V7", "°": "vii", "°7": "vii7", "ø7": "vii7" }, INVERSION = { "5/3": "root", 7: "root", "6/3": "3rd", "6/5": "3rd", "6/4": "5th", "4/3": "5th", "4/2": "7th" };
  const BA = continuo && continuo.BACH_APPLIED ? (() => {
    const T = continuo.BACH_APPLIED[hm] || {}, byT = {};
    for (const [k, c] of Object.entries(T)) { const [tg] = k.split("|"); (byT[tg] ??= {})[k] = c; }
    const cost = {};
    for (const [tg, row] of Object.entries(byT)) {
      const z = Object.values(row).reduce((a, b) => a + b, 0), cs = Object.fromEntries(Object.entries(row).map(([k, c]) => [k, -Math.log((c + 0.5) / (z + 0.5 * (Object.keys(row).length + 1)))]));
      const m = Math.min(...Object.values(cs)), floor = -Math.log(0.5 / (z + 0.5 * (Object.keys(row).length + 1))) - m;
      cost[tg] = (k) => (k in cs ? cs[k] - m : floor);
    }
    return (fnHome, kind, figure) => {
      const tg = DEG[hm][mod((fnHome.target ?? -99) - tonicPc(home), 12)], kk = KIND[kind], inv = INVERSION[figure];
      return tg && kk && inv && cost[tg] ? cost[tg](`${tg}|${kk}|${inv}`) : 0;
    };
  })() : null;
  const APPLIED = (() => {
    const F = tables.applied && tables.applied.figure;
    if (!F) return () => 0;
    const z = Object.values(F).reduce((a, b) => a + b, 0), c = (k) => -Math.log(((F[k] || 0) + 0.5) / (z + 4)), m = Math.min(...Object.keys(F).map(c));
    return (k) => c(k) - m;
  })();
  const tenth = (t) => Math.min(9, Math.floor(10 * t / Math.max(1, n - 1)));
  // (with `continuo`, the chorale thread's tables in place of the chord, the vertical, the moves and the cadence)
  // (which kind of chord a figure over a degree is: continuo.mjs's BACH_DEGREE_CHORD_KIND where given — so a V/V over ②
  // is not ii's —, under-tables.mjs's otherwise)
  const kindOfTable = (m) => {
    const K = continuo && continuo.BACH_DEGREE_CHORD_KIND && continuo.BACH_DEGREE_CHORD_KIND[m], cols = continuo && continuo.BACH_DEGREE_CHORD && continuo.BACH_DEGREE_CHORD[m].chords;
    if (!K || !cols) return kindCoster(tables[m]);
    return (bassRel, figure, kind) => {
      const row = (K[bassRel] || [])[cols.indexOf(figure)] || {}, z = Object.values(row).reduce((a, b) => a + b, 0);
      return Math.log(z + 1) - Math.log((row[kind] || 0) + 0.5);
    };
  };
  const CC = continuo ? continuoCosters(continuo) : null, KC = CC ? { major: kindOfTable("major"), minor: kindOfTable("minor") } : null;
  if (CC) Object.assign(W, { chord: 0.6, kind: 1, vertical: 0.4, pair: 0.6, leap: 3, cadence: 0.7, cadenceSteps: 0.5, sameChord: 1, dissonance: 1, follow: 0.7, ...UNDER_HEIGHT, ...UNDER_MOVES, ...UNDER_SEVENTHS, ...UNDER_TILT, ...weights });
  // (the cadence's three quarters, once the weights are settled)
  const C3 = learn || W.cad3 ? cadence3Coster(CADENCE3, soprano, home) : null;
  const OUT = outer === undefined ? (CC ? (OUTER_RULES ||= outerFromRules()) : null) : outer;
  // (every cost is a weight times what it weighs: `ac` adds one, and — learning — also notes what it weighed, so the
  // weights can be learnt from Bach's bass: d(−ln P)/dW = what each weighs under his bass less what it weighs in all)
  let REC = null;
  const SEV = learn || !!(W.sevHeld || W.sevStepW || W.sevStepS || W.sevFree || W.sevSopRes || W.sevSopFree);
  const HEIGHT = learn || [0, 1, 2, 3, 4, 5, 6].some((i) => W["height" + i]);
  const TILT = learn || W.tilt, SHAPE = !!(W.shapeTop || W.shapeLate || W.shapeFall || W.shapeOnward || W.shapeBack);
  const ac = (k, f) => { if (REC) REC[k] = (REC[k] || 0) + f; return W[k] * f; };
  const fer = Array.from({ length: n }, (_, t) => (fermata ? !!fermata[t] : t === n - 1));
  // the local keys: the chorale's and those Bach goes to from it (KEY_MOVES), or the chorale's alone
  const M = KEY_MOVES[hm], rels = V.keys === false ? [hm === "minor" ? "0m" : "0M"] : Object.keys(M);
  const KEYS = rels.map((rel) => ({ rel, key: { tonic: NAMES[mod(tonicPc(home) + parseInt(rel, 10), 12)], mode: rel.endsWith("m") ? "minor" : "major" } }));
  const keyMove = KEYS.map((a) => KEYS.map((b) => {
    const row = M[a.rel] || {}, tot = Object.entries(row).reduce((s, [y, c]) => s + (y === a.rel ? c : c * KEY_RATE), 0);
    const c = row[b.rel] ? (b.rel === a.rel ? row[b.rel] : row[b.rel] * KEY_RATE) : 0;
    return c ? -Math.log(c / tot) : Infinity;
  }));
  // the states of each quarter
  const chordMemo = new Map();
  const chordIn = (ki, inv) => {
    const k = `${ki}|${inv.bassRel}|${inv.figure}|${inv.kind}`;
    let v = chordMemo.get(k);
    if (!v) {
      const K = KEYS[ki].key, bass = mod(tonicPc(K) + inv.bassRel, 12), root = rootOf(bass, inv.figure, inv.kind);
      const pcs = KIND_INTERVALS[inv.kind].map((x) => mod(root + x, 12));
      const pitches = [48 + bass, ...pcs.map((pc) => 48 + bass + mod(pc - bass, 12) + 12)];
      const mode = isMinor(K) ? "minor" : "major";
      v = { ki, inv, bass, root, pcs: new Set(pcs), seventh: pcs.length === 4 ? pcs[3] : null,
            mask: pcs.reduce((m, q) => m | (1 << q), 0), near: pcs.reduce((m, q) => m | [1, 2, 10, 11].reduce((n, i) => n | (1 << mod(q + i, 12)), 0), 0), kind: inv.kind, figure: inv.figure, pitches, mode,
            cost: CC ? CC[mode].chord(inv.bassRel, inv.figure) : C[mode].chord(`${inv.bassRel}|${inv.figure}|${inv.kind}`),
            kindCost: CC ? KC[mode](inv.bassRel, inv.figure, inv.kind) : 0,
            endCost: CC ? 0 : C[mode].endChord(`${inv.bassRel}|${inv.figure}|${inv.kind}`),
            fn: functionOf(pitches, K), fnHome: functionOf(pitches, home), fnIn: new Map() };
      chordMemo.set(k, v);
    }
    return v;
  };
  // (the soprano's own motion at each quarter, as continuo.mjs's motionOf reads it — it is given: held from the quarter
  // before and down a step after, a suspension; in and out by step, passing or neighbour; held over the next…)
  const STEP = (d) => Math.abs(d) >= 1 && Math.abs(d) <= 2;
  const smotion = soprano.map((s, t) => {
    const into = t ? s - soprano[t - 1] : null, out = t < n - 1 ? soprano[t + 1] - s : null, held = t > 0 && into === 0;
    if (held && out !== null && out < 0 && STEP(out)) return "suspension";
    if (held && out !== null && out > 0 && STEP(out)) return "suspension-up";
    if (held && out === 0) return "held";
    if (into !== null && out !== null && STEP(into) && STEP(out)) return Math.sign(into) === Math.sign(out) ? "passing" : "neighbour";
    if (held) return "held";
    return null;
  });
  // (the dissonances the soprano may be: continuo.mjs's BACH_DISSONANCES, "soprano|motion|interval|beat" → count;
  // only those whose shape the bridge keeps — a suspension resolved over the same bass, a passing or neighbour quarter
  // over the chord before or a 4/2, a note held over a moving bass into a 4/2 or a 7 — and never at a fermata)
  const DIS = CC && continuo.BACH_DISSONANCES ? continuo.BACH_DISSONANCES : null;
  // (−log of how often, of the soprano's quarters of that motion on that beat, Bach makes it this dissonance:
  // BACH_DISSONANCES's count over under-tables.mjs's sopMotion)
  const disCost = (motion, interval, beat) => {
    const c = DIS && DIS[`soprano|${motion}|${interval}|${beat}`], z = tables.sopMotion && tables.sopMotion[`${motion}|${beat}`];
    return c && z ? -Math.log(Math.min(c, z) / z) : Infinity;
  };
  const generic = (hi, lo, K) => { const g = (p) => { const x = mod(p - tonicPc(K), 12), sc = isMinor(K) ? MINOR : MAJOR; let i = 6; while (i > 0 && sc[i] > x) i--; return 7 * Math.floor((p - tonicPc(K)) / 12) + i; }; return mod(g(hi) - g(lo), 7) + 1; };
  const SOP_KEY = soprano.map((m, t) => !!(OUT && OUT.inKey) && KEYS.some((k) => !(keysAt && keysAt[t] && keyName(k.key) !== keysAt[t]) && OUT.inKey(k.key, m)));
  const states = Array.from({ length: n }, (_, t) => {
    const s = soprano[t], out = [];
    const sm = smotion[t], canDis = DIS && sm && !fer[t] && ["suspension", "passing", "neighbour", "held"].includes(sm);
    KEYS.forEach((_, ki) => {
      if (keysAt && keysAt[t] && keyName(KEYS[ki].key) !== keysAt[t]) return;
      // (step 3: a key that does not hold the soprano's own note is refused, by the voices' own test — `outer.inKey` —
      // where some key the unit may take holds it; with none (the no-keys variant, one key only), the unit is left as it was)
      if (OUT && OUT.inKey && SOP_KEY[t] && !OUT.inKey(KEYS[ki].key, s)) return;
      const mode = isMinor(KEYS[ki].key) ? "minor" : "major";
      for (const inv of INV[mode]) {
        const ch = chordIn(ki, inv), tone = ch.pcs.has(mod(s, 12));
        if (!tone && !canDis) continue;
        for (let b = range[0]; b <= range[1]; b++) {
          if (mod(b, 12) !== ch.bass || s - b < 3 || s - b > 36) continue;
          if (bassAt && bassAt[t] != null && b !== bassAt[t]) continue;
          // (allowAt: {quarter: (state) → bool}, what a step above decided there — Study 89's cadence and plan: the bass
          // as a pitch class in any octave, or one of a few, and the chord over it — refused where it says no)
          if (allowAt && allowAt[t] && !allowAt[t]({ b, root: ch.root, kind: ch.kind, figure: inv.figure, key: keyName(KEYS[ki].key) })) continue;
          // (step 2: the leading tone not in the bass under a soprano that has it — `outer.leadingToneDoubled`, the voices' own)
          if (OUT && OUT.leadingToneDoubled && mod(b, 12) === mod(s, 12) && OUT.leadingToneDoubled(KEYS[ki].key, [b, s])) continue;
          let dis = null;
          if (!tone) {
            const interval = generic(s, b, KEYS[ki].key), c = disCost(sm, interval, strong[t] ? "strong" : "weak");
            if (c === Infinity) continue;
            dis = { motion: sm, interval, cost: c };
          }
          if (learn) REC = {};
          let u = ac("chord", ch.cost) + (CC ? ac("kind", ch.kindCost) : 0) + ac("vertical", CC ? CC[mode].vertical(mod(s - b, 12)) : C[mode].vertical(mod(s - b, 12)));
          if (dis) u += ac("dissonance", dis.cost);
          // (step 2: the bass's height by band, as often as Bach puts it there)
          if (HEIGHT) u += ac("height" + heightBand(b), 1);
          // (step 2: the bass's height by where it is in the phrase — in octaves above C3, counted +1 in the first two thirds
          // and −2 in the last, so the phrase's mean is left to the bands — as Bach's comes down to the cadence: 2.3
          // semitones under its phrase's mean in the last third, ours level without it)
          if (TILT) u += ac("tilt", (Math.floor((3 * t) / n) >= 2 ? -2 : 1) * ((b - 48) / 12));
          if (W.position && POS[mode][tenth(t)] && !(W.cad3 && C3 && t >= n - 3)) u += ac("position", POS[mode][tenth(t)](`${inv.bassRel}|${inv.figure}`));
          if (W.applied && ch.fnHome && ch.fnHome.fn === "A") u += ac("applied", BA ? BA(ch.fnHome, inv.kind, inv.figure) : APPLIED(inv.figure));
          // (a secondary dominant inverted where the soprano leaves its leading tone to the bass, as Bach inverts two in
          // three — V6/5, vii°7 over the raised degree: its root position dearer by appliedRoot, an inversion as much
          // cheaper, so they are not fewer)
          if (W.appliedRoot && ch.fnHome && ch.fnHome.fn === "A") u += ac("appliedRoot", (inv.figure === "5/3" || inv.figure === "7") ? 1 : -1);
          // (the phrase's end — the chorale's tonic, its relative's, elsewhere — as Bach chooses it given the soprano's cue,
          // against how often he ends there at all: a soprano whose downbeats and last note outline the relative's triad
          // ends there, as his do)
          if (t === n - 1 && W.endCue && C[hm].endCue && C[hm].endCue.all && C[hm].endCue[CUE]) { const cl = endClass(ch.root, home); u += ac("endCue", C[hm].endCue[CUE](cl) - C[hm].endCue.all(cl)); }
          if (fer[t] && t > 0) u += ac("endChord", ch.endCost);
          if (t === 0) u += ac("start", C[hm].start(KEYS[ki].rel));
          // (the key the phrase ends in, as often as Bach's phrases end in it over the chorale's key: its own, V, the
          // relative… — off by default: it did not bring the bridge's last key nearer to phrases.json's)
          if (t === n - 1 && W.finish) u += ac("finish", C[hm].finish(KEYS[ki].rel));
          const uf = REC; REC = null;
          out.push({ ki, b, ch, u, dis, uf });
        }
      }
    });
    return out;
  });
  // (step 2: no octave between soprano and bass on two strong units in a row, the soprano held between them — the
  // voices' `outerOctaves`, refused exactly. Where a weak unit lies between, the bridge's state does not see the bass at
  // the strong unit before: on the units strictly between, each state is kept once for every bass at s that sounds the
  // soprano's pitch class there (the rule's only case), and once for none; the step checks the tag carried.)
  const SPAN = new Array(n).fill(null), OCT_AT = new Array(n).fill(null);
  if (OUT && OUT.outerOctaves) {
    const isStrong = (u) => !!strong[u];
    for (let t = 1; t < n; t++) {
      if (!isStrong(t)) continue;
      let s = t - 1; while (s >= 0 && !isStrong(s)) s--;
      if (s < 0) continue;
      let held = true; for (let k = s + 1; k < t; k++) if (soprano[k] !== soprano[s]) held = false;
      if (!held) continue;
      OCT_AT[t] = s;
      if (t - s < 2) continue;
      const tags = [null]; for (let b = range[0]; b <= range[1]; b++) if (mod(b, 12) === mod(soprano[s], 12)) tags.push(b);
      for (let u = s + 1; u < t; u++) { SPAN[u] = s; states[u] = states[u].flatMap((z) => tags.map((oct) => ({ ...z, oct }))); }
    }
  }
  const fnOf = (ch, ki) => { if (ki === ch.ki) return ch.fn; let f = ch.fnIn.get(ki); if (f === undefined) { f = functionOf(ch.pitches, KEYS[ki].key); ch.fnIn.set(ki, f); } return f; };
  const gram = new Map();
  // (each chord's key as a number, made once a chord: the pairs are many, their string keys were most of the time)
  const gid = new Map(), chId = new WeakMap();
  const idOf = (ch) => { let i = chId.get(ch); if (i === undefined) { const k = `${ch.ki}|${ch.inv.bassRel}|${ch.figure}|${ch.kind}`; i = gid.get(k); if (i === undefined) gid.set(k, (i = gid.size)); chId.set(ch, i); } return i; };
  const fnErrors = (a, z) => {
    const k = idOf(a.ch) * 65536 + idOf(z.ch);
    let v = gram.get(k);
    if (v === undefined) {
      const g = (ki) => grammarErrors([fnOf(a.ch, ki), fnOf(z.ch, ki)], { key: KEYS[ki].key, end: false, passing: true }).length;
      v = a.ki === z.ki ? g(z.ki) : Math.min(g(z.ki), g(a.ki));
      gram.set(k, v);
    }
    return v;
  };
  const perfect = (i) => i === 0 || i === 7;
  /** The cost of going from state a at t − 1 to z at t (Infinity: a rule broken). */
  const step = (t, a, z) => {
    const s0 = soprano[t - 1], s = soprano[t], d = z.b - a.b, ad = Math.abs(d);
    if (SPAN[t] !== null) { const want = t - 1 === SPAN[t] ? (mod(a.b, 12) === mod(soprano[t - 1], 12) ? a.b : null) : a.oct; if (z.oct !== want) return Infinity; }
    if (OCT_AT[t] !== null) {
      const sS = OCT_AT[t], bassS = t - 1 === sS ? a.b : a.oct;
      if (bassS != null && OUT.outerOctaves({ home, sopS: soprano[sS], sopT: s, bassS, bassT: z.b, heldBetween: true })) return Infinity;
    }
    // (a dissonance's shape: a suspension resolves over the same bass (or its octave); a passing or neighbour soprano over the chord
    // before or a 4/2; a note held over a bass that moves, into a 4/2 or a 7)
    if (a.dis && a.dis.motion === "suspension" && mod(z.b - a.b, 12) !== 0) return Infinity;
    if (z.dis) {
      const m = z.dis.motion, same = d === 0 && a.ch.root === z.ch.root && a.ch.kind === z.ch.kind;
      if ((m === "passing" || m === "neighbour") && !same && z.ch.figure !== "4/2") return Infinity;
      if (m === "held" && (d === 0 || !["4/2", "7"].includes(z.ch.figure))) return Infinity;
    }
    // (a tritone or a 7th as rare as Bach makes them — his table's cost —, past the octave never)
    if (ad > 12) return Infinity;
    const K = KEYS[z.ki].key;
    if (isMinor(K) && ad === 3) { const r0 = mod(a.b - tonicPc(K), 12), r1 = mod(z.b - tonicPc(K), 12); if ((r0 === 8 && r1 === 11) || (r0 === 11 && r1 === 8)) return Infinity; }
    const ds = Math.sign(s - s0), db = Math.sign(d), iv = mod(s - z.b, 12);
    if (perfect(iv) && ds && ds === db && ((perfect(mod(s0 - a.b, 12)) && mod(s0 - a.b, 12) === iv) || Math.abs(s - s0) > 2)) return Infinity;
    const mode = z.ch.mode, Cm = C[mode];
    // (the bass's move: held or not by the beat, how far among the moves)
    let c = z.u;
    if (REC && z.uf) for (const k in z.uf) REC[k] = (REC[k] || 0) + z.uf[k];
    // (with `follow`, the soprano's move and the bass's by follow's finer table where the soprano moves; pair's where it holds)
    if (CC) c += (W.follow && s !== s0 ? 0 : ac("pair", CC[mode].pair(s - s0, d))) + (ad > 2 ? ac("leap", Cm.leap(Math.min(13, ad))) : 0);
    else {
      c += (ad ? ac("move", Cm.move(Math.min(13, ad))) : 0) + ac("motion", Cm.motion(!ds && !db ? "static" : !ds || !db ? "oblique" : ds === db ? "similar" : "contrary"));
      c += ac("held", Cm.held[strong[t] ? "strong" : "weak"](d === 0 ? "held" : "moved"));
    }
    // (the bass and its chord by the metre's beat, against the same on a strong or weak quarter in duple time — the
    // tables the other costs were set on —: nothing in 4/4; in 3/4 the bass and its chord held into beat 2, the bass
    // moving on 3)
    if (W.beat && Cm.beat) {
      const bt = Cm.beat[BEATS[t]], pool = Cm.beat[strong[t] ? "2:s" : "2:w"];
      if (bt && pool) { const cat = d === 0 ? (a.ch.root === z.ch.root && a.ch.kind === z.ch.kind ? "same" : "held") : ad <= 2 ? "step" : "leap"; c += ac("beat", bt(cat) - pool(cat)); }
    }
    // (the bass's move in semitones given the soprano's, as Bach moves it under that step or leap: with it in 10ths and
    // 6ths, against it, by how far — where the soprano moves)
    // (what the listener hears, each a weight of its own — 0 unless set or learnt: the bass's move by a step, a 3rd or past
    // it (held the baseline); the bass moving with
    // the soprano in parallel 3rds, 6ths or 10ths. As features of their own, learnt weights bring their rates to Bach's)
    if (ad > 4) c += ac("wide", 1); else if (ad >= 3) c += ac("third", 1); else if (ad >= 1) c += ac("mstep", 1);
    if (ds && db && ds === db) { const i0 = mod(s0 - a.b, 12), i1 = mod(s - z.b, 12), imp = (i) => i === 3 || i === 4 || i === 8 || i === 9;
      if (imp(i0) && imp(i1) && Math.abs(i0 - i1) <= 1) c += ac("par36", 1); }
    if (W.follow && Cm.follow && s !== s0) { const f = Cm.follow[Math.max(-7, Math.min(7, s - s0))]; if (f) c += ac("follow", f(Math.max(-12, Math.min(12, d)))); }
    // (the cadence as Bach chooses it for this soprano's ending: −ln P(cadence | its last two degrees, mode))
    if (t === n - 1 && W.cadenceTable && CADTAB) c += ac("cadenceTable", cadenceCost(CADTAB, CADCTX, cadenceLabel(z.ch.root, a.b, z.b, home)));
    // (the cadence's three quarters given the soprano's: the pair into the penultimate quarter, then the last; there
    // the chord's place in the phrase, a unigram by tenths, is left to it)
    if (C3 && t === n - 2) c += ac("cad3", C3.into(mod(a.b - tonicPc(home), 12), mod(z.b - tonicPc(home), 12)));
    if (C3 && t === n - 1) c += ac("cad3", C3.last(mod(a.b - tonicPc(home), 12), mod(z.b - tonicPc(home), 12)));
    // (step 3: a 7th struck anew, by how it can be prepared from the quarter before — its pitch class there, in the chord
    // or the soprano ("held"); a step from one of them, on a weak or a strong quarter (a passing 7th); neither —, each
    // a weight of its own, 0 unless set: Bach's 7ths are held 69 %, passing on a weak quarter 23 %, on a strong 8 %)
    if (SEV && z.ch.seventh !== null && !(d === 0 && a.ch.root === z.ch.root && a.ch.kind === z.ch.kind)) {
      const sv = z.ch.seventh, sp = mod(s0, 12), i = mod(sv - sp, 12), down = t + 1 < n ? s - soprano[t + 1] : 0;
      // (the soprano itself is the 7th: it always sounds, and it resolves by step down or it does not — Bach's 69 %)
      if (mod(s, 12) === sv) c += ac(down === 1 || down === 2 ? "sevSopRes" : "sevSopFree", 1);
      else if ((a.ch.mask >> sv) & 1 || i === 0) c += ac("sevHeld", 1);
      else if ((a.ch.near >> sv) & 1 || i === 1 || i === 2 || i === 10 || i === 11) c += ac(strong[t] ? "sevStepS" : "sevStepW", 1);
      else c += ac("sevFree", 1);
    }
    if (a.ki !== z.ki) { const km = keyMove[a.ki][z.ki]; if (km === Infinity) return Infinity; c += ac("keys", km); }
    else c += ac("keys", keyMove[a.ki][a.ki]);
    if (W.functions) c += ac("functions", fnErrors(a, z));
    // (a secondary dominant — an applied dominant in the chorale's key — goes to its chord, or stays itself)
    if (W.resolve && a.ch.fnHome && a.ch.fnHome.fn === "A" && !(a.ch.root === z.ch.root && a.ch.kind === z.ch.kind) &&
        !(a.ch.fnHome.targets || [a.ch.fnHome.target]).includes(z.ch.root)) c += ac("resolve", 1);
    // (the same chord struck again over the same bass: dearer; over a moving bass — I to I6, IV to IV6, where Bach's
    // bass goes by a 3rd — not)
    if (d === 0 && a.ch.root === z.ch.root && a.ch.kind === z.ch.kind && a.ki === z.ki) c += ac("sameChord", 1);
    // (the leading tone in the bass of a dominant goes up)
    if (a.ch.fn && a.ch.fn.fn === "D" && mod(a.b - tonicPc(KEYS[a.ki].key), 12) === 11 && d !== 1) c += ac("leading", 1);
    // (the cadence: with BACH_CADENCE_STEPS each of the last three steps into the fermata by its own pairs — degrees
    // over the key of the quarter it goes to, a dissonant quarter "x" —; else the last step alone)
    const lab = (x) => (x.dis ? "x" : x.ch.figure), k = n - t;
    if (CC && CC[mode].steps && k <= 3 && fer[n - 1]) c += ac(k === 1 ? "cadence" : "cadenceSteps", CC[mode].steps[k](`${mod(a.b - tonicPc(K), 12)}:${lab(a)} ${mod(z.b - tonicPc(K), 12)}:${lab(z)}`));
    else if (fer[t]) c += CC ? ac("cadence", CC[mode].cadence(`${mod(a.b - tonicPc(K), 12)}:${a.ch.figure} ${mod(z.b - tonicPc(K), 12)}:${z.ch.figure}`))
                             : ac("end", Cm.end(`${mod(a.b - tonicPc(K), 12)}>${mod(z.b - tonicPc(K), 12)}`));
    return c;
  };
  // the backward messages
  const back = Array.from({ length: n }, () => null);
  back[n - 1] = states[n - 1].map(() => 0);
  for (let t = n - 2; t >= 0; t--) {
    back[t] = states[t].map((a) => {
      let z = LOG0;
      states[t + 1].forEach((y, j) => {
        if (back[t + 1][j] === LOG0) return;
        const c = step(t + 1, a, y);
        if (c !== Infinity) z = lse(z, -c / T + back[t + 1][j]);
      });
      return z;
    });
  }
  let logZ = LOG0;
  states[0].forEach((a, i) => { if (back[0][i] !== LOG0) logZ = lse(logZ, -a.u / T + back[0][i]); });
  const pick = (cs, r) => {
    const m = Math.max(...cs.map((x) => x.lw));
    let tot = 0;
    for (const x of cs) tot += (x.w = Math.exp(x.lw - m));
    let u = r() * tot;
    for (const x of cs) { u -= x.w; if (u <= 0) return x.j; }
    return cs[cs.length - 1].j;
  };
  const word = (a, z) => `${z.b - a.b}|${z.ch.figure}`;
  // (a suspension figured as Bach figures it, its number then its resolution's over the same bass: 4 3, 9 8, 7 6)
  const RESOLVES = { 4: 3, 2: 8, 9: 8, 7: 6 };
  const out = (path) => ({
    bass: path.map((x) => x.b),
    figures: path.map((x, t) => (x.dis && x.dis.motion === "suspension" ? String(x.dis.interval === 2 ? 9 : x.dis.interval)
      : t > 0 && path[t - 1].dis && path[t - 1].dis.motion === "suspension" && mod(path[t - 1].b - x.b, 12) === 0 ? String(RESOLVES[path[t - 1].dis.interval] || "")
      : figureText(x.ch.root, x.ch.kind, x.ch.figure, home))),
    chords: path.map((x) => ({ root: NAMES[x.ch.root], kind: x.ch.kind, figure: x.ch.figure, ...(x.dis ? { dissonance: { motion: x.dis.motion, interval: x.dis.interval } } : {}) })),
    keys: path.map((x) => keyName(KEYS[x.ki].key)),
    // (with `learn`: what each weight weighs along this line, its states' and its steps' — Study 89's step 2 reads each
    // as a named rule: the cost of `chord` is W.chord × parts.chord)
    ...(learn ? { parts: partsOf(path) } : {}),
  });
  function partsOf(path) {
    const P = {};
    const add = (rec) => { if (rec) for (const k in rec) P[k] = (P[k] || 0) + rec[k]; };
    path.forEach((x, t) => { add(x.uf); if (t > 0) { REC = {}; step(t, path[t - 1], x); const rec = REC; REC = null; add(rec); } });
    return P;
  }
  return {
    n, logZ, possible: logZ !== LOG0, weights: W,
    /** A bass line drawn: each quarter in proportion to every way from it to the end (the economy, forward only). */
    /** A draw. With the phrase-level weights of the bass's shape (`shapeTop`, `shapeLate`, `shapeFall`, `shapeOnward`; step 2, #353)
     *  and `shapeK` > 1: shapeK draws from the lattice, one kept by those weights (sampling-importance-resampling — the
     *  lattice tilted by a cost on the whole line, which no state can carry without growing it). */
    draw(r = Math.random, opts = {}) {
      // (not for the left-to-right walk, `lookahead: false`, Study 71's strategy: a choice by the whole line is a view ahead)
      const K = SHAPE && opts.lookahead !== false ? Math.max(1, Math.round(W.shapeK || 1)) : 1;
      if (K === 1) return this.drawOne(r, opts);
      const cands = []; for (let k = 0; k < K; k++) { const d = this.drawOne(r, opts); if (d) cands.push(d); }
      if (!cands.length) return null;
      const lw = cands.map((d) => -shapeCost(d.bass, W) / T), m = Math.max(...lw), ws = lw.map((x) => Math.exp(x - m));
      let x = r() * ws.reduce((a, b) => a + b, 0);
      for (let j = 0; j < cands.length; j++) { x -= ws[j]; if (x < 0) return cands[j]; }
      return cands[cands.length - 1];
    },
    drawOne(r = Math.random, { lookahead = true } = {}) {
      if (logZ === LOG0) return null;
      const lex = W.economy ? lexicon({ kinds: 60 }) : null;
      const ahead = (lw, b) => (b === LOG0 ? LOG0 : lookahead ? lw + b : lw);
      let cs = states[0].map((a, j) => ({ j, lw: ahead(-a.u / T, back[0][j]) })).filter((x) => x.lw !== LOG0);
      const path = [states[0][pick(cs, r)]];
      for (let t = 1; t < n; t++) {
        const a = path[t - 1];
        cs = [];
        states[t].forEach((z, j) => {
          if (back[t][j] === LOG0) return;
          let c = step(t, a, z);
          if (c === Infinity) return;
          if (lex) c += economyOf(lex, word(a, z), W.economy);
          cs.push({ j, lw: ahead(-c / T, back[t][j]) });
        });
        if (!cs.length) return null;
        const z = states[t][pick(cs, r)];
        if (lex) lex.add(word(a, z));
        path.push(z);
      }
      return out(path);
    },
    /** ln P(the bass line), every chord and key under it summed — the model's surprise at a given bass (Bach's). */
    logProb(bass) {
      if (logZ === LOG0 || bass.length !== n) return LOG0;
      let f = states[0].map((a) => (a.b === bass[0] ? -a.u / T : LOG0));
      for (let t = 1; t < n; t++) {
        f = states[t].map((z) => {
          if (z.b !== bass[t]) return LOG0;
          let v = LOG0;
          states[t - 1].forEach((a, i) => { if (f[i] === LOG0) return; const c = step(t, a, z); if (c !== Infinity) v = lse(v, f[i] - c / T); });
          return v;
        });
      }
      return f.reduce((a, v) => lse(a, v), LOG0) - logZ;
    },
    /** Learning (with `learn`): what each weight weighs, expected over all bass lines (`free`) and over those of the
     *  given bass (`clamp`, Bach's), with ln P(bass) — d(−ln P(bass))/dW_k = (clamp_k − free_k) / temp. */
    stats(bass) {
      if (!learn) throw new Error("underBridge: stats needs learn: true");
      if (logZ === LOG0 || bass.length !== n) return null;
      // (each step's cost computed once and kept — the forward, backward and expectation passes read it)
      const CS = [null];
      for (let t = 1; t < n; t++) CS.push(states[t].map((z) => Float64Array.from(states[t - 1], (a) => step(t, a, z))));
      const expect = (keep) => {
        // forward and backward over the states kept (all, or the given bass's), then each step's share of what it weighs
        const F = [states[0].map((a) => (keep(0, a) ? -a.u / T : LOG0))];
        for (let t = 1; t < n; t++) F.push(states[t].map((z, j) => {
          if (!keep(t, z)) return LOG0;
          let v = LOG0; const cj = CS[t][j];
          for (let i = 0; i < cj.length; i++) { if (F[t - 1][i] === LOG0 || cj[i] === Infinity) continue; v = lse(v, F[t - 1][i] - cj[i] / T); }
          return v;
        }));
        const B = Array.from({ length: n }, () => null);
        B[n - 1] = states[n - 1].map((z) => (keep(n - 1, z) ? 0 : LOG0));
        for (let t = n - 2; t >= 0; t--) B[t] = states[t].map((a, i) => {
          if (F[t][i] === LOG0) return LOG0;
          let v = LOG0;
          for (let j = 0; j < states[t + 1].length; j++) { if (B[t + 1][j] === LOG0) continue; const c = CS[t + 1][j][i]; if (c !== Infinity) v = lse(v, -c / T + B[t + 1][j]); }
          return v;
        });
        const lz = F[n - 1].reduce((u, v) => lse(u, v), LOG0), E = {};
        const add = (rec, p) => { for (const k in rec) E[k] = (E[k] || 0) + p * rec[k]; };
        states[0].forEach((a, i) => { if (F[0][i] === LOG0 || B[0][i] === LOG0) return; const p = Math.exp(F[0][i] + B[0][i] - lz); if (p > 1e-9 && a.uf) add(a.uf, p); });
        for (let t = 1; t < n; t++) states[t].forEach((z, j) => {
          if (B[t][j] === LOG0) return;
          const cj = CS[t][j];
          for (let i = 0; i < cj.length; i++) {
            if (F[t - 1][i] === LOG0 || cj[i] === Infinity) continue;
            const p = Math.exp(F[t - 1][i] - cj[i] / T + B[t][j] - lz); if (p < 1e-9) continue;
            REC = {}; step(t, states[t - 1][i], z); const rec = REC; REC = null; add(rec, p);
          }
        });
        return { lz, E };
      };
      const fr = expect(() => true), cl = expect((t, z) => z.b === bass[t]);
      if (cl.lz === LOG0) return null;
      return { logProb: cl.lz - fr.lz, free: fr.E, clamp: cl.E };
    },
    /** A given bass (Bach's) read as the model reads it: its chords, figures and local keys drawn in proportion to
     *  every way under it (forward messages, then back) — or null where it is outside the model. */
    read(bass, r = Math.random) {
      if (logZ === LOG0 || bass.length !== n) return null;
      const F = [states[0].map((a) => (a.b === bass[0] ? -a.u / T : LOG0))];
      for (let t = 1; t < n; t++) F.push(states[t].map((z) => {
        if (z.b !== bass[t]) return LOG0;
        let v = LOG0;
        states[t - 1].forEach((a, i) => { if (F[t - 1][i] === LOG0) return; const c = step(t, a, z); if (c !== Infinity) v = lse(v, F[t - 1][i] - c / T); });
        return v;
      }));
      let cs = F[n - 1].map((lw, j) => ({ j, lw })).filter((x) => x.lw !== LOG0);
      if (!cs.length) return null;
      const path = [states[n - 1][pick(cs, r)]];
      for (let t = n - 1; t > 0; t--) {
        const z = path[0];
        cs = states[t - 1].map((a, i) => { if (F[t - 1][i] === LOG0) return null; const c = step(t, a, z); return c === Infinity ? null : { j: i, lw: F[t - 1][i] - c / T }; }).filter(Boolean);
        if (!cs.length) return null;
        path.unshift(states[t - 1][pick(cs, r)]);
      }
      return out(path);
    },
  };
}

/** A bass under a soprano, drawn once: {bass, figures, chords, keys} a quarter (null where none can be). */
export function bassUnder({ r = Math.random, ...spec }) {
  const B = underBridge(spec);
  return B.possible ? B.draw(r) : null;
}
