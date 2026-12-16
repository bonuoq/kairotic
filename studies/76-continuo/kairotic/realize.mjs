// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 76 · continuo: a figured bass under Bach's soprano, then the voices that play it (discussion #353).
//
// The two steps of a continuo player who is given only the tune:
//   1. the bass and its figures — Study 63's under.mjs (the structural thread's): an exact bridge under the soprano,
//      each quarter a local key, a bass note and a chord over it, its costs Bach's (@kairotic/rules' continuo.mjs,
//      counted from his chorales but every fifth); the soprano a chord tone, or a suspension, a passing or neighbour
//      note, a note held over a moving bass, as his;
//   2. the inner voices — @kairotic/rules' bach-4 (fromOuter), the bass's chords asked as a wish (figuresWeight): a
//      realization that leaves out a tone of a chord or adds one pays for it — the chord's own pitch classes, so a
//      figured ♯ is played raised —, where as orders bach-4's hard rules would refuse half of Bach's phrases realized
//      on his own chords.
// The figures are written as Bach abbreviates them in his continuo parts (continuo.mjs's BACH_WRITES, from the Bach
// Chorales Figured Bass dataset): nothing over a 5/3, 6 for a 6/3, 6/4/2 for a 4/2, an accidental alone for the 3rd.
//
// Pure data and functions; the page draws, plays and compares.

import { underBridge, isHeldOut, UNDER_VARIANTS, KIND_INTERVALS } from "./under.mjs";
import * as CONTINUO from "./continuo.mjs";
import { fromOuter } from "./rules.mjs";
import { derives, parallels, diminish } from "./diminish.mjs";
import { lineBits } from "./line.mjs";

export { isHeldOut, UNDER_VARIANTS };
export const VARIANTS = UNDER_VARIANTS.map((v) => v.name);
const mod = (a, m) => ((a % m) + m) % m;

/** A seeded random (Park–Miller), for draws that can be told again. */
// (the seed mixed first — #353: a Park–Miller generator started from a small seed gives a small first value, near 0, and
// consecutive seeds give nearly the same first draws, so rng(seed + i) a phrase opened every phrase alike; mixed, the
// first value over seeds 0–999 is uniform and neighbouring seeds are unrelated)
export const mixSeed = (seed) => { let h = (Math.floor(seed) ^ 0x9e3779b9) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0; h = (h ^ (h >>> 16)) >>> 0; return (h % 2147483646) + 1; };
export const rng = (seed = 76) => { let s = mixSeed(seed); return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; };

// (the bass's chords as fourOverBass names them)
const ENGINE = { "5/3": "5/3", "6/3": "6/3", "6/4": "6/4", "7": "7", "6/5": "6/5", "4/3": "6/4/3", "4/2": "4/2" };
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pcOf = (name) => mod(PC[String(name)[0]] + (String(name).match(/[#♯]/g) || []).length - (String(name).match(/[b♭]/g) || []).length, 12);
/** A chord's pitch classes (0 a C), from under.mjs's {root, kind}: what its figures ask, accidentals and all. */
export const pcsOf = (ch) => (ch && ch.root !== undefined && KIND_INTERVALS[ch.kind] ? KIND_INTERVALS[ch.kind].map((i) => mod(pcOf(ch.root) + i, 12)) : null);
const keyText = (k) => (typeof k === "string" ? k : `${k.tonic} ${k.mode || "major"}`).replace("♯", "#").replace("♭", "b");

/**
 * A figure as Bach writes it: the chord's numbers as he abbreviates them (BACH_WRITES), each with the accidental the
 * full figure gives it ("♯6/4/3" over a 4/3 → "♯6/4/3"; "5/♯3" over a 5/3 → "♯"; "6/5" stays), an altered note whose
 * number he leaves out written after them (the 3rd by its accidental alone). full: under.mjs's figureText.
 */
export function abbreviate(full, figure) {
  const nums = CONTINUO.BACH_WRITES[figure];
  if (!nums || !full) return full || "";
  const marks = {};
  for (const part of String(full).split("/")) { const m = /^([♯♭♮]?)(\d+)$/.exec(part); if (m && m[1]) marks[m[2]] = m[1]; }
  const out = nums.map((n) => (marks[n] || "") + n);
  for (const [n, a] of Object.entries(marks)) if (!nums.includes(n)) out.push(n === "3" ? a : a + n);
  return out.join("/");
}

/**
 * The bass under a phrase's soprano and the voices over it. phrase: the corpus's ({satb, names, strong, key}).
 * opts: {variant ("all", "no-functions", "no-keys", "no-economy"), r (a random), temp (the inner voices' engine: 1,
 * as bach-4 was measured — its voices moving and dissonating nearly as often as Bach's —; 0 the likeliest), weight
 * (figuresWeight, 8), style (bach-4 by default), ends ("bach": the first and the last quarter in Bach's local keys),
 * lookahead (true: the bass drawn as a bridge, every way to the end weighed; false: left to right, Study 71's
 * strategies)}. → {bass, figures (as Bach writes them), full (every number), chords, keys, satb: [[S, A, T, B]…]
 * (MIDI), held, dissonances: [{t, motion, interval}]} or {fail: why, bass?}.
 */
export function realize(phrase, { variant = "all", r = Math.random, temp = 1, weight = 8, style = undefined, ends = null, lookahead = true, weights = {}, bassAt = null, probe = null, keysGiven = null } = {}) {
  const S = phrase.satb.map((c) => c[0]), n = S.length;
  // (ends "bach": the keys the bridge itself reads in Bach's bass at the first and last quarters — read(), #538: the
  // keys it can meet, phrases.json's being fitted by scale, not by function — or, where it cannot read his bass,
  // phrases.json's)
  let keysAt = null;
  if (ends === "bach" && phrase.keys) {
    const R0 = underBridge({ soprano: S, key: phrase.key, strong: phrase.strong, variant, continuo: CONTINUO, weights, bassAt });
    const rd = R0.possible && R0.read ? R0.read(phrase.satb.map((c) => c[3]), r) : null;
    const K = rd && rd.keys ? rd.keys : phrase.keys.map(keyText);
    keysAt = { 0: keyText(K[0]), [n - 1]: keyText(K[n - 1]) };
  }
  // (weights: the bridge's, e.g. Study 63's UNDER_HALFWAY — learnt from Bach's bass, halfway to the ones set by ear, #573)
  // (keysGiven: more quarters' keys fixed, {quarter: "G major"} — bachCadenceAt's, with its bassAt)
  if (keysGiven) keysAt = { ...(keysAt || {}), ...keysGiven };
  const U = underBridge({ soprano: S, key: phrase.key, strong: phrase.strong, variant, continuo: CONTINUO, keysAt, weights, bassAt });
  if (!U.possible) return { fail: "no bass under this soprano" };
  const d = U.draw(r, { lookahead });
  if (!d) return { fail: "no bass under this soprano" };
  const out = { bass: d.bass, full: d.figures, chords: d.chords, keys: d.keys.map(keyText),
                figures: d.chords.map((ch, t) => (ch && ch.figure ? abbreviate(d.figures[t], ch.figure) : d.figures[t] || "")),
                dissonances: d.chords.map((ch, t) => (ch && ch.dissonance ? { t, ...ch.dissonance } : null)).filter(Boolean) };
  // (a bass note repeated onto a weak quarter, the same chord over it, is held)
  const sameAs = (t) => t > 0 && d.bass[t] === d.bass[t - 1] && !phrase.strong[t] && out.figures[t] === out.figures[t - 1] && out.keys[t] === out.keys[t - 1];
  const bass = [];
  d.bass.forEach((m, t) => {
    const fig = ENGINE[d.chords[t] && d.chords[t].figure], pcs = pcsOf(d.chords[t]);
    if (sameAs(t)) { const o = bass[bass.length - 1]; o.units++; o.strong.push(!!phrase.strong[t]); }
    else bass.push({ midi: m, units: 1, strong: [!!phrase.strong[t]], key: out.keys[t], ...(fig ? { fig } : {}), ...(pcs ? { pcs } : {}) });
  });
  return voicesOver(phrase, bass, d.bass, out, { r, temp, weight, style, probe });
}

/**
 * Bach's own bass under his soprano, his chords asked over it (chordOf's figure and the pitch classes his four voices
 * sound, where they make a chord) and his local keys, and our inner voices on it (bach-4): Study 71's control, the
 * inner voices heard alone. → as realize's.
 */
/** Bach's keys as the bridge itself reads them (#353: `read` on his bass, the review thread's second oracle arm), as
 *  `realize`'s keysGiven over the whole phrase — or null where his bass is outside the model. */
export function bachReadKeys(phrase, r = Math.random, { weights = {}, variant = "all" } = {}) {
  const S = phrase.satb.map((c) => c[0]);
  const U = underBridge({ soprano: S, key: phrase.key, strong: phrase.strong, variant, continuo: CONTINUO, weights });
  const rd = U.possible ? U.read(phrase.satb.map((c) => c[3]), r) : null;
  return rd && rd.keys ? Object.fromEntries(rd.keys.map((k, t) => [t, keyText(k)])) : null;
}

/** Bach's cadence given (#353, the review thread's arm): his bass and his keys on the last k quarters, as `realize`'s
 *  bassAt and keysGiven — a whole span, so his moves into the cadence are kept, which the skeleton's did not. */
export function bachCadenceAt(phrase, k = 2) {
  const n = phrase.satb.length, bassAt = {}, keysGiven = {};
  for (let t = Math.max(0, n - k); t < n; t++) { bassAt[t] = phrase.satb[t][3]; if (phrase.keys) keysGiven[t] = keyText(phrase.keys[t]); }
  return { bassAt, keysGiven };
}

/** Bach's bass on some of a phrase's quarters, as `realize`'s bassAt ({quarter: MIDI}): "strong" — the skeleton, the
 *  bridge filling the weak quarters (Study 71's continuo-skeleton) —, or "weak", the other way round (continuo-weak).
 *  Asks whether what gives the engine's bass away is where it goes or how it moves on the way (#353). */
export function bachBassAt(phrase, which = "strong") {
  const out = {};
  phrase.satb.forEach((c, t) => { if (!!phrase.strong[t] === (which === "strong")) out[t] = c[3]; });
  return out;
}
export function realizeOnBach(phrase, { r = Math.random, temp = 1, weight = 8, style = undefined } = {}) {
  const B = phrase.satb.map((c) => c[3]), bass = [];
  const out = { bass: B, full: bachFigures(phrase), chords: null, keys: phrase.keys.map(keyText), figures: bachFigures(phrase), dissonances: [] };
  B.forEach((m, t) => {
    const ch = CONTINUO.chordOf(phrase.names[t]), fig = ENGINE[ch], pcs = fig ? [...new Set(phrase.names[t].map(pcOf))] : null;
    if (t > 0 && phrase.held[t][3]) { const o = bass[bass.length - 1]; o.units++; o.strong.push(!!phrase.strong[t]); }
    else bass.push({ midi: m, units: 1, strong: [!!phrase.strong[t]], key: out.keys[t], ...(fig ? { fig } : {}), ...(pcs ? { pcs } : {}) });
  });
  return voicesOver(phrase, bass, B, out, { r, temp, weight, style });
}

// (the inner voices over a bass of notes {midi, units, strong, key, fig?, pcs?}: bach-4, the chords a wish)
// (probe: (ob, W) → anything, kept as out.probe — a look at the voices' engine after its draw, e.g. which tones asked it
// could have sounded; tools/dropped.mjs) — and, with W null, on a bass with no inner voices (tools/failures.mjs)
function voicesOver(phrase, bass, B, out, { r, temp, weight, style, probe = null }) {
  const S = phrase.satb.map((c) => c[0]), n = S.length, sop = [];
  S.forEach((m, t) => sop.push({ midi: m, ...(phrase.names ? { name: phrase.names[t][0] } : {}), units: 1, strong: [!!phrase.strong[t]] }));
  let ob;
  try { ob = fromOuter({ bass, soprano: sop, key: keyText(phrase.key), figuresWeight: weight, ...(style ? { style } : {}) }); } catch (e) { return { ...out, fail: e.message || String(e) }; }
  if (ob.count() === 0n) {
    const dd = ob.deadEnd ? ob.deadEnd() : null, top = dd && dd.reasons ? dd.reasons.filter(([w]) => w !== "the soprano is given")[0] : null;
    return { ...out, fail: dd ? `no inner voices: quarter ${dd.unit + 1}${top ? `, ${top[0]}` : ""}` : "no inner voices", ...(probe ? { probe: probe(ob, null) } : {}) };
  }
  const W = ob.engine({ temp, r });
  if (!W) return { ...out, fail: "no inner voices" };
  out.satb = Array.from({ length: n }, (_, t) => [S[t], ob.midi(W.alto[t]), ob.midi(W.tenor[t]), B[t]]);
  if (probe) out.probe = probe(ob, W);
  const bassHeld = [];
  bass.forEach((b) => { for (let k = 0; k < b.units; k++) bassHeld.push(k > 0); });
  out.held = Array.from({ length: n }, (_, t) => [!!(phrase.held && phrase.held[t][0]), false, false, bassHeld[t]]);
  return out;
}

/**
 * The eighths over a realization (the second level, #353): Study 63's diminish over its quarters, Bach's soprano line
 * kept as he wrote it (the phrase's `lines`), and with `bass` "bach" his bass line too (realizeOnBach's). Each voice's
 * figures as often as Bach's in that voice, on that beat, toward that next note; no parallel 5ths or octaves between
 * any two lines, the soprano's eighths included. real: realize's ({satb, keys}). → {lines: {voice: [[onset, MIDI,
 * length]]}, figures} — or null where the phrase has no lines.
 */
export function eighthsOf(phrase, real, { r = Math.random, temp = 1, bass = null, draws = EIGHTHS_DRAWS, rate = EIGHTHS_RATE_WEIGHT, typical = null, minorWeight = EIGHTHS_MINOR_WEIGHT, bassWeight = EIGHTHS_BASS_WEIGHT, suspend = undefined } = {}) {
  if (!phrase.lines || !real || !real.satb) return null;
  // (cut at the phrase's last quarter: Bach writes its note longer, the frame has it a quarter)
  const n = phrase.satb.length, L = (v) => phrase.lines[v].filter(([on]) => on < n - 1e-6).map(([on, m, d]) => [on, m, Math.min(d, n - on)]);
  const given = { soprano: L("soprano"), ...(bass === "bach" ? { bass: L("bass") } : {}) };
  const voices = ["bass", "tenor", "alto"].filter((v) => !given[v]);
  // (suspend: diminish's suspensions by voice and beat (#639), its own when not given; null for none — the weights deck's)
  const draw = () => diminish({ satb: real.satb, strong: phrase.strong, keys: real.keys, lines: given, voices, r, temp, ...(suspend !== undefined ? { suspend } : {}) });
  if (draws <= 1) return draw();
  // (several draws over the same quarters, the one whose lines are likeliest Bach's — the judge of lines, bits a note —
  // with as many eighths as his: a draw is a few milliseconds where the quarters are a second or two, and picking among
  // whole realizations, eight times slower, the listener heard; bits a note alone would pick the draws with fewest)
  // (typical: the draw nearest that many bits a note rather than the fewest — the review thread's locally typical
  // sampling. Tried on 141 held-out phrases: no draw of ours comes under Bach's 3.06, so the nearest is the fewest and
  // the screen told Bach's as often — 76% with 3.2 or 3.6, 80% with 3.4, 76% with the fewest, 84% with one draw)
  const want = voices.reduce((s, v) => s + (BACH_EIGHTHS_RATE[v] || 0), 0) * n;
  const eighths = (x) => voices.reduce((s, v) => s + x.lines[v].filter(([on]) => Math.abs(on % 1) > 1e-6).length, 0);
  let best = null;
  for (let k = 0; k < draws; k++) {
    const x = draw();
    if (!x || !x.lines) continue;
    const bits = lineBits(x.lines, n, { voices }).bits;
    // (and read at the eighth, bach-4's second level: each break of the melodic minor, and each eighth dissonant with
    // the bass beyond Bach's share of them)
    const F = minorWeight || bassWeight ? eighthFaults({ ...given, ...x.lines }, real.keys, n, { voices }) : null;
    const faults = F ? minorWeight * F.minor.length + bassWeight * Math.max(0, F.bass - BACH_EIGHTHS_BASS_DISSONANT * F.eighths) : 0;
    const score = (typical === null ? bits : Math.abs(bits - typical)) + rate * Math.abs(eighths(x) - want) + faults;
    if (!best || score < best.score) best = { x, score };
  }
  return best ? best.x : null;
}
/** How many draws of the eighths eighthsOf picks among, and the bits a note each eighth more or fewer than Bach's costs.
 *  (Picking among them by how the voices move together, togetherOf, was tried and moved nothing: each voice diminished
 *  on its own, few draws have two voices moving together at all.) */
export const EIGHTHS_DRAWS = 16, EIGHTHS_RATE_WEIGHT = 0.15;
/** What eighthsOf's pick weighs, in bits a note: each break of the melodic minor (eighthFaults' minor), and each eighth
 *  dissonant with the bass over Bach's share of them. */
export const EIGHTHS_MINOR_WEIGHT = 1, EIGHTHS_BASS_WEIGHT = 0.5;
/** Bach's added notes off the beat in the upper voices dissonant with the bass (a 2nd, 4th, tritone or 7th over it), a
 *  share of all his added notes, the bass's own counted but never dissonant with itself (eighthFaults over every phrase
 *  of phrases.json: 21.8%; the review, #353). */
export const BACH_EIGHTHS_BASS_DISSONANT = 0.218;
/** Bach's pairs of voices moving together into an off-beat eighth, a quarter: the same way in 3rds or 6ths, or in
 *  contrary motion (the chorales but every fifth, phrases.json's lines, the four voices). */
export const BACH_EIGHTHS_TOGETHER = { parallel: 0.181, contrary: 0.178 };
/** The pairs of voices that move together into an off-beat eighth ({voice: [[onset, MIDI, length]]}, n quarters): the
 *  same way a 3rd or a 6th apart, or in contrary motion — #353, the listener: ours diminished each voice on its own,
 *  Bach's move together (per 10 quarters, 3rds/6ths 1.3 against his 1.9, contrary 0.6 against 1.7). */
export function togetherOf(lines, n) {
  // (one definition with Study 63's tools/diminution-measure.mjs, the review thread asked: a voice moves into an
  // off-beat when it strikes a new pitch there; two such voices the same way a 3rd or 6th apart, or the opposite way)
  const V = ["soprano", "alto", "tenor", "bass"], out = { parallel: 0, contrary: 0 }, on = {};
  for (const v of V) { const L = lines[v] || []; on[v] = new Map(); L.forEach((x, i) => { if (i > 0 && x[0] < n - 1e-9 && Math.abs(x[0] - Math.round(x[0])) > 1e-9 && x[1] !== L[i - 1][1]) on[v].set(x[0].toFixed(3), [L[i - 1][1], x[1]]); }); }
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) for (const [t, [a0, a1]] of on[V[i]]) {
    const o = on[V[j]].get(t); if (!o) continue;
    const [b0, b1] = o, da = Math.sign(a1 - a0), db = Math.sign(b1 - b0);
    if (da === db && [3, 4, 8, 9].includes(mod(a1 - b1, 12))) out.parallel++; else if (da === -db) out.contrary++;
  }
  return out;
}
/**
 * The eighths read at the eighth (#353: bach-4 at two levels — the listener, finding Bach in minor by ours): each added
 * note off the beat, in `voices`, with the quarter's local key (keys: "Eb major"…). In minor its moves keep the melodic
 * minor (⑥ and ⑦ go up raised; no augmented 2nd, ♭⑥ to the raised ⑦); a note dissonant with another voice (a 2nd, a
 * 7th, a tritone; a 4th over the bass) is reached and left by step; and how many are dissonant with the bass at all.
 * lines: {voice: [[onset, MIDI, length]]}, n quarters. → {eighths, minor: [{voice, onset, why}], unprepared, bass}
 * (unprepared: dissonant and not in and out by step; bass: an upper voice's dissonant with the bass — the bass's own
 * eighths count in eighths, never here).
 */
export function eighthFaults(lines, keys, n, { voices = ["alto", "tenor", "bass"] } = {}) {
  const out = { eighths: 0, minor: [], unprepared: 0, bass: 0 }, V = ["soprano", "alto", "tenor", "bass"];
  const step = (a, b) => a !== null && b !== null && Math.abs(b - a) >= 1 && Math.abs(b - a) <= 2;
  for (const v of voices) {
    const L = (lines[v] || []).filter(([on]) => on < n - 1e-9);
    L.forEach(([on, m], i) => {
      if (Math.abs(on - Math.round(on)) < 1e-9) return;
      out.eighths++;
      const k = keys[Math.min(n - 1, Math.floor(on + 1e-9))], prev = i > 0 ? L[i - 1][1] : null, next = i + 1 < L.length ? L[i + 1][1] : null;
      if (/minor/.test(k)) {
        const t = TONIC_PC[String(k).split(" ")[0].replace("♯", "#").replace("♭", "b")] ?? 0, rel = (p) => mod(p - t, 12);
        for (const [a, b] of [[prev, m], [m, next]]) {
          if (a === null || b === null) continue;
          const d = b - a, ra = rel(a), rb = rel(b);
          if (Math.abs(d) === 3 && ((ra === 8 && rb === 11) || (ra === 11 && rb === 8))) out.minor.push({ voice: v, onset: on, why: "augmented 2nd" });
          else if (d > 0 && d <= 2 && (ra === 8 || ra === 10) && rb !== ra + 1) out.minor.push({ voice: v, onset: on, why: "natural ⑥/⑦ going up" });
        }
      }
      let dis = false, onBass = false;
      for (const w of V) {
        if (w === v) continue;
        const p = soundingAt(lines[w] || [], on);
        if (p === null) continue;
        const iv = v === "bass" ? mod(p - m, 12) : w === "bass" ? mod(m - p, 12) : mod(Math.abs(m - p), 12);
        const d = [1, 2, 6, 10, 11].includes(iv) || ((w === "bass" || v === "bass") && iv === 5);
        if (d) { dis = true; if (w === "bass") onBass = true; }
      }
      if (dis && !(step(prev, m) && step(m, next))) out.unprepared++;
      if (onBass) out.bass++;
    });
  }
  return out;
}
const TONIC_PC = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11, Cb: 11, Fb: 4, "E#": 5, "B#": 0 };
const soundingAt = (L, t) => { for (const [on, m, d] of L) if (on <= t + 1e-9 && t < on + d - 1e-9) return m; return null; };

/** Bach's eighths off the beat, a quarter, in each voice (the chorales but every fifth, phrases.json's lines). */
export const BACH_EIGHTHS_RATE = { alto: 0.275, tenor: 0.292, bass: 0.307 };

/**
 * The best of several draws by the judge of lines (line.mjs): `make(r)` draws a realization with its eighths ({satb,
 * lines, …} or {fail}); of `draws` of them the one whose lines (the voices judged: alto, tenor and, unless the bass is
 * Bach's, the bass) cost the fewest bits a note under Bach's. → the draw, with `bits` and `drawn` (how many were drawn).
 */
export function bestOf(phrase, make, { draws = 8, r = Math.random, voices = ["alto", "tenor", "bass"] } = {}) {
  let best = null, drawn = 0, fail = null;
  for (let k = 0; k < draws; k++) {
    const x = make(r);
    if (!x || !x.satb || !x.lines) { fail = fail || (x && x.fail); continue; }
    drawn++;
    const b = lineBits(x.lines, phrase.satb.length, { voices }).bits;
    if (!best || b < best.bits) best = { ...x, bits: b };
  }
  return best ? { ...best, drawn } : { fail: fail || "no draw" };
}

/** Bach's figures for a phrase, read from his four voices (continuo.mjs's figureOf, in the chorale's key signature). */
export const bachFigures = (phrase) => phrase.names.map((nm, t) => CONTINUO.figureOf(nm, phrase.key, t ? phrase.names[t - 1] : null).join("/"));

/** Bach's figures as he wrote them (figures.json's, BCFB) at each quarter's beat, or null where the dataset has none. */
export const writtenFigures = (phrase, figures) => {
  const f = figures && figures[phrase.id];
  return f ? f.figures.map((q) => { const a = q.find((x) => x.at === 0); return a ? CONTINUO.normalFigure(a.f).join("/") : ""; }) : null;
};

/**
 * A realization against Bach's phrase: the share of bass notes his (the pitch; the pitch class), of chords his (the
 * same pitch classes over the same bass class), of inner notes his (the alto's and the tenor's).
 */
export function compare(phrase, real) {
  const n = phrase.satb.length, B = phrase.satb;
  const pcs = (c) => [...new Set(c.map((m) => mod(m - c[3], 12)))].sort((a, b) => a - b).join() + "|" + mod(c[3], 12);
  let bass = 0, bassPc = 0, chords = 0, inner = 0;
  for (let t = 0; t < n; t++) {
    if (real.bass[t] === B[t][3]) bass++;
    if (mod(real.bass[t] - B[t][3], 12) === 0) bassPc++;
    if (real.satb) { if (pcs(real.satb[t]) === pcs(B[t])) chords++; if (real.satb[t][1] === B[t][1]) inner++; if (real.satb[t][2] === B[t][2]) inner++; }
  }
  return { bass: bass / n, bassPc: bassPc / n, chords: real.satb ? chords / n : null, inner: real.satb ? inner / (2 * n) : null };
}

const VOICES = ["soprano", "alto", "tenor", "bass"];
/** The notes to play ({satb, held}): [{voice, midi, on, dur}] in seconds, a quarter `unit` long, the last a fermata. */
export function soundOf(item, { unit = 0.6, fermata = 2 } = {}) {
  const n = item.satb.length, out = [];
  for (let v = 0; v < 4; v++) {
    for (let t = 0; t < n; t++) {
      if (item.held && item.held[t] && item.held[t][v] && out.length && out[out.length - 1].voice === VOICES[v]) { out[out.length - 1].dur += t === n - 1 ? unit * fermata : unit; continue; }
      out.push({ voice: VOICES[v], midi: item.satb[t][v], on: t * unit, dur: t === n - 1 ? unit * fermata : unit });
    }
  }
  return out;
}
export const lengthOf = (item, { unit = 0.6, fermata = 2 } = {}) => (item.satb.length - 1 + fermata) * unit;

// ─── judging at two levels: the quarters as the frame, a voice's eighths as the derivation (#353) ───
const DIM_VOICES = ["soprano", "alto", "tenor", "bass"];
const kn = (k) => String(k).replace("♯", "#").replace("♭", "b");
const quarterNotes = (p, v) => { const out = []; p.satb.forEach((c, t) => { if (t && p.held && p.held[t][v] && out.length) { const o = out[out.length - 1]; o.units++; o.strong.push(!!p.strong[t]); return; }
  out.push({ midi: c[v], ...(p.names ? { name: p.names[t][v] } : {}), units: 1, strong: [!!p.strong[t]], ...(p.keys ? { key: kn(p.keys[t]) } : {}) }); }); return out; };
/**
 * The licence a phrase's eighths give its quarters (fromOuter's `licence`): a dissonance the quarters refuse is let
 * through where a voice's line derives its note (Study 63's derives: resolved on the eighth, passing, neighbour,
 * anticipation, held), and parallel 5ths or octaves where the lines themselves have none (the eighths between them).
 * lines: {soprano, alto, tenor, bass: [[onset in quarters, MIDI, quarters]…]}, onset 0 the phrase's first quarter.
 */
export function licenceOf(lines, satb) {
  return (t, who, why) => {
    if (/parallel/.test(String(why))) {
      if (t < 1) return false;
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (parallels(lines[DIM_VOICES[i]], lines[DIM_VOICES[j]], t - 1, t) !== null) return false;
      return true;
    }
    return (who ? [who] : DIM_VOICES).some((v) => derives(lines, t, v, satb[t][DIM_VOICES.indexOf(v)]) !== null);
  };
}
/** bach-4's judgement of a phrase of four voices ({satb, names, held, strong, keys, key, lines?}): the first rule it breaks,
 *  or null — in quarters, or at two levels where it has its eighths (levels: 2, the phrase's `lines`). */
export function judge(p, { levels = 1, lines = p.lines } = {}) {
  const L = lines && Object.fromEntries(Object.entries(lines).map(([v, xs]) => [v, xs.map(([on, m, d]) => [on, m, d])]));
  const ob = fromOuter({ bass: quarterNotes(p, 3), soprano: quarterNotes(p, 0), key: `${kn(p.key.tonic)} ${p.key.mode || "major"}`, ...(levels === 2 && L ? { licence: licenceOf(L, p.satb) } : {}) });
  const code = (v) => p.satb.map((c, t) => (p.names ? ob.code(p.names[t][v], t) : ob.code(c[v], t)));
  return ob.judge({ soprano: code(0), alto: code(1), tenor: code(2) });
}
