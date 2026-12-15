// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 81 · Exercises: how a reading at sight is judged (discussion #613, point 3), and performances made
// to test the judge with (point 5: the exercise's own tests).
//
// The cursor does not wait. The notes expected (exercise.mjs: expected) are struck in groups, one a moment of the
// score; what was played (from MIDI or a microphone: {t (s), midi}) is cut into chords and each chord matched with
// the group it plays: the next one when it comes in time for it, right or wrong; a group further ahead (a bar
// skipped) only when it plays that one plainly and the next chord goes on from there. Where a group should sound is
// foretold from the last one found, at the tempo the player is keeping (followed, so a steady slower tempo is not an
// error): a chord much later than foretold is a STOP, the time it lost counted in beats; near it, how far off it is
// counts against the steadiness. Each expected note is found exactly (1), an octave off (½, as a microphone often
// hears it) or not (0).
//
//   pulse        continuity × steadiness: 1 − the beats lost in stops (and after giving up before the end) over all
//                the beats − a cost for each stop
//                (:stop-cost, 0.05), times 1 − half the mean distance from where it was foretold (in windows)
//   structural   the notes of the frame found (the structural voices on the beats)
//   surface      the rest found, less half a note (over all the notes) for each note played in none of the voices
//                sounding
//   total        the rubric's weighted mean
// and, for the player, bar by bar: what was found, the stops, the notes that were wrong.

import { rng, holds, parseExpect } from "./exercise.mjs";

const CHORD = 0.09;  // s: notes this close are one chord
const WINDOW = 0.3;  // beats: how far from where it was foretold a group is still in time
const AHEAD = 12;    // groups: how far ahead a chord may be matched (a bar skipped)

/** The expected notes in groups, one a moment: [{beat, notes: [ev …]}]. */
export function groups(evs) {
  const out = [];
  for (const e of evs) {
    const g = out[out.length - 1];
    if (g && Math.abs(g.beat - e.beat) < 1e-6) g.notes.push(e); else out.push({ beat: e.beat, notes: [e] });
  }
  return out;
}
/** Played notes cut into chords: [{t, notes}]. */
export function chords(played) {
  const out = [];
  for (const n of [...played].sort((a, b) => a.t - b.t)) {
    const c = out[out.length - 1];
    if (c && n.t - c.t < CHORD) c.notes.push(n); else out.push({ t: n.t, notes: [n] });
  }
  return out;
}
/** How well a chord plays a group: each expected note to a distinct played note, exact first, then an octave off.
 *  → {credit, used (played notes used), found (per expected note: 1, 0.5 or 0)} */
function match(chord, group) {
  const free = chord.notes.map((_, i) => i), found = group.notes.map(() => 0), used = new Set();
  group.notes.forEach((e, k) => { const i = free.find((i) => !used.has(i) && chord.notes[i].midi === e.midi); if (i !== undefined) { used.add(i); found[k] = 1; } });
  group.notes.forEach((e, k) => {
    if (found[k]) return;
    const i = free.find((i) => !used.has(i) && (((chord.notes[i].midi - e.midi) % 12) + 12) % 12 === 0);
    // (a chord's note, voiced as the player likes, counts whole in any octave)
    if (i !== undefined) { used.add(i); found[k] = e.pc ? 1 : 0.5; }
  });
  return { credit: found.reduce((a, b) => a + b, 0), used, found };
}

/** Judges a performance. opts: tempo (crotchets a minute), rubric {pulse structural surface stop-cost},
 *  quartersPerBar, pickup. → {pulse, structural, surface, total, stops, stopBeats, steadiness, continuity, tempo
 *  (what the player kept, over what was asked), wrong (notes in no voice), missed (groups not found), bars [{bar,
 *  found, of, stops, wrong}], found (per expected event, in the order of evs)} */
export function judge(evs, played, opts) {
  const { tempo, rubric = {}, quartersPerBar = 4, pickup = 0 } = opts;
  const spb = 60 / tempo, G = groups(evs), C = chords(played);
  const credit = new Map(); // ev → 1 | 0.5
  let g = 0, anchor = null, rate = 1, stops = 0, stopBeats = 0, wrong = 0, missed = 0;
  const devs = [], stopAt = [], wrongAt = [], rates = [];
  const sounding = (beat) => evs.filter((e) => e.beat <= beat + 1e-6 && e.beat + e.dur > beat + 1e-6).map((e) => ((e.midi % 12) + 12) % 12);
  const extras = (c, used, beat) => {
    const pcs = new Set(sounding(beat));
    c.notes.forEach((n, i) => { if (!used.has(i) && !pcs.has(((n.midi % 12) + 12) % 12)) { wrong++; wrongAt.push(beat); } });
  };
  const beatSec = () => spb * rate;
  const predOf = (j) => anchor.t + (G[j].beat - anchor.beat) * beatSec();
  // a jump ahead (to j, from g) is believed only if the next chord goes on from j plainly, and better than from g
  const frac = (c, k) => (k < G.length ? match(c, G[k]).credit / Math.max(G[k].notes.length, c.notes.length) : 0);
  const confirmed = (ci, j, from) => {
    const n = C[ci + 1];
    if (!n) return true;
    let fj = 0, fg = 0;
    for (let k = j + 1; k <= j + 2; k++) fj = Math.max(fj, frac(n, k));
    for (let k = from; k <= Math.min(j - 1, from + 2); k++) fg = Math.max(fg, frac(n, k));
    return fj >= 0.75 && fj > fg;
  };
  const bestFrom = (c, ci, from, strict) => {
    let best = null;
    for (let j = from; j < Math.min(G.length, from + AHEAD); j++) {
      // (ahead, over the larger of the group and the chord: a full chord is no jump to a lone quaver)
      const m = match(c, G[j]), f = m.credit / (j > from ? Math.max(G[j].notes.length, c.notes.length) : G[j].notes.length), s = f - 0.04 * (j - from);
      if (m.credit <= 0 || (j > from && (f < 0.75 || !confirmed(ci, j, from))) || (strict && j === from)) continue;
      if (!best || s > best.s) best = { j, m, s };
    }
    return best;
  };
  C.forEach((c, ci) => {
    if (g >= G.length) { extras(c, new Set(), G[G.length - 1].beat); return; }
    let pick = null, kind = "in time";
    if (!anchor && g === 0 && match(c, G[0]).credit === 0 && !bestFrom(c, ci, 0, true)) pick = null;
    else {
      const d = anchor ? c.t - predOf(g) : 0, w = WINDOW * beatSec();
      if (Math.abs(d) <= w) {
        // in time for the next group: it is that group, played right or wrong — unless it is plainly a jump ahead
        const mg = match(c, G[g]), jump = bestFrom(c, ci, g, true);
        pick = jump && (mg.credit === 0 || jump.m.credit / G[jump.j].notes.length > mg.credit / G[g].notes.length + 0.5) ? jump : { j: g, m: mg };
        if (pick.j !== g) kind = "jump";
      } else {
        pick = bestFrom(c, ci, g, false);
        if (pick) { const dj = c.t - predOf(pick.j), wj = WINDOW * beatSec(); kind = dj > wj ? "stop" : dj < -wj ? "jump" : "in time"; }
      }
    }
    if (!pick) { extras(c, new Set(), anchor ? G[Math.max(0, g - 1)].beat : 0); return; }
    const { j, m } = pick;
    if (opts.trace) opts.trace.push({ t: c.t, g, j, kind, credit: m.credit });
    missed += j - g;
    if (anchor) {
      const d = c.t - predOf(j), w = WINDOW * beatSec();
      if (kind === "stop") { stops++; stopBeats += d / beatSec(); stopAt.push(G[j].beat); }
      else if (kind === "in time") {
        devs.push(Math.min(1, Math.abs(d) / w));
        if (j === g) { // the tempo kept, followed (from one group to the next, not across a stop or a jump)
          const r = (c.t - anchor.t) / ((G[j].beat - anchor.beat) * spb);
          if (r > 0) { rate = Math.min(2, Math.max(0.5, rate * 0.7 + r * 0.3)); rates.push(rate); }
        }
      }
    }
    anchor = { t: c.t, beat: G[j].beat };
    G[j].notes.forEach((e, k) => { if (m.found[k]) credit.set(e, m.found[k]); });
    extras(c, m.used, G[j].beat);
    g = j + 1;
  });
  missed += G.length - g;
  const total = G.length ? G[G.length - 1].beat + G[G.length - 1].notes[0].dur : 1;
  // stopped before the end: the beats not reached are lost to the pulse too
  const quit = anchor && g < G.length ? total - G[g].beat : 0;
  if (quit > 0) { stops++; stopBeats += quit; stopAt.push(G[g].beat); }
  const sum = (xs) => xs.reduce((a, b) => a + b, 0);
  const frame = evs.filter((e) => e.structural), rest = evs.filter((e) => !e.structural);
  const share = (xs) => (xs.length ? sum(xs.map((e) => credit.get(e) || 0)) / xs.length : 1);
  const continuity = Math.max(0, 1 - stopBeats / total - (rubric["stop-cost"] ?? 0.05) * stops);
  const steadiness = 1 - 0.5 * (devs.length ? sum(devs) / devs.length : 0);
  const pulse = played.length ? continuity * steadiness : 0;
  const structural = share(frame);
  const surface = Math.max(0, (rest.length ? share(rest) : 1) - (0.5 * wrong) / Math.max(1, evs.length));
  const w = { pulse: rubric.pulse ?? 0.4, structural: rubric.structural ?? 0.4, surface: rubric.surface ?? 0.2 };
  const totalScore = (w.pulse * pulse + w.structural * structural + w.surface * surface) / (w.pulse + w.structural + w.surface);
  const barOf = (beat) => (beat < pickup - 1e-9 ? 0 : 1 + Math.floor((beat - pickup + 1e-9) / quartersPerBar));
  const bars = [];
  for (const e of evs) { const b = barOf(e.beat); bars[b] = bars[b] || { bar: b, found: 0, of: 0, stops: 0, wrong: 0 }; bars[b].of++; bars[b].found += credit.get(e) || 0; }
  for (const s of stopAt) { const b = bars[barOf(s)]; if (b) b.stops++; }
  for (const s of wrongAt) { const b = bars[barOf(s)]; if (b) b.wrong++; }
  const r3 = (x) => Math.round(x * 1000) / 1000;
  return { pulse: r3(pulse), structural: r3(structural), surface: r3(surface), total: r3(totalScore), continuity: r3(continuity), steadiness: r3(steadiness),
           stops, stopBeats: r3(stopBeats), wrong, missed, tempo: r3(rates.length ? 1 / rates[rates.length - 1] : 1),
           bars: bars.filter(Boolean), found: evs.map((e) => credit.get(e) || 0) };
}

/** A performance made from the expected notes by a recipe (the exercise's :tests :performances):
 *   {}                 every note where it is written, at the tempo asked
 *   :tempo 0.85        slower (0.85 of the tempo), or faster
 *   :jitter 0.04       each chord up to ±0.04 s off (and its notes up to ±0.01 s apart)
 *   :stops 3 :beats 2  stops: three times, before a group drawn at random, two beats lost
 *   :wrong {:voices [:alto :tenor] :p 0.3}   those voices' notes a semitone or a tone off, each with p
 *   :skip-bars 1       a bar in the middle left out, the player going on from the next one at once
 *   :octave-slips 0.05 each note an octave off with p (what a pitch tracker does)
 *   :octaves {:voices [:chords] :by 12}      those voices played that many semitones away (another voicing)
 *   :drop {:voices [:chords]}                 those voices not played at all
 *  → [{t, midi, dur}] */
export function perform(evs, recipe, { tempo, seed = 1, quartersPerBar = 4, pickup = 0 }) {
  const r = rng(seed), spb = 60 / tempo / (recipe.tempo || 1), rnd = (a) => (r() * 2 - 1) * a;
  let G = groups(evs);
  // a bar left out: from the middle of the piece, its groups gone and the time it took gone with them
  let cut = null;
  if (recipe["skip-bars"]) {
    const bars = Math.floor((G[G.length - 1].beat - pickup) / quartersPerBar);
    const b0 = Math.max(1, Math.floor(bars / 2)), from = pickup + b0 * quartersPerBar, to = from + recipe["skip-bars"] * quartersPerBar;
    G = G.filter((g) => g.beat < from - 1e-9 || g.beat >= to - 1e-9);
    cut = { from, len: to - from };
  }
  const stopBefore = new Set();
  if (recipe.stops) { const pool = G.map((_, i) => i).filter((i) => i > 0); while (stopBefore.size < Math.min(recipe.stops, pool.length)) stopBefore.add(pool[Math.floor(r() * pool.length)]); }
  const wrong = recipe.wrong || null;
  const out = [];
  let lost = 0;
  G.forEach((g, i) => {
    if (stopBefore.has(i)) lost += (recipe.beats || 2) * spb;
    const beat = cut && g.beat >= cut.from ? g.beat - cut.len : g.beat;
    const t0 = beat * spb + lost + (recipe.jitter ? rnd(recipe.jitter) : 0);
    for (const e of g.notes) {
      if (recipe.drop && recipe.drop.voices.includes(e.voice)) continue;
      let midi = e.midi;
      if (recipe.octaves && recipe.octaves.voices.includes(e.voice)) midi += recipe.octaves.by;
      if (wrong && wrong.voices.includes(e.voice) && r() < wrong.p) midi += (r() < 0.5 ? -1 : 1) * (r() < 0.5 ? 1 : 2);
      if (recipe["octave-slips"] && r() < recipe["octave-slips"]) midi += r() < 0.5 ? -12 : 12;
      out.push({ t: Math.max(0, t0 + (recipe.jitter ? rnd(0.01) : 0)), midi, dur: e.dur * spb });
    }
  });
  if (!out.length) return out;
  const t0 = Math.min(...out.map((n) => n.t));
  return out.map((n) => ({ ...n, t: Math.round((n.t - t0 + 0.5) * 1000) / 1000 })).sort((a, b) => a.t - b.t);
}

/** Runs an exercise's own tests: each material test on the material drawn with each seed, and each performance
 *  judged on each seed at the tempo of each play phase, the expectations on the means over them.
 *  E: exercise.mjs; → {results [[what, ok]], means {performance: {total pulse structural surface}}, seeds} */
export function runTests(ex, corpus, instruments, E, { seeds } = {}) {
  const t = ex.tests || {}, n = seeds || t.seeds || 20, results = [], is = (w, ok) => results.push([w, !!ok]);
  // (each play phase brings its own tempo: a performance is made and judged at each, and counted once each)
  const plays = ex.phases.filter((p) => p.phase === "play");
  const perfs = t.performances || {}, sums = {};
  const failures = new Map();
  const fail = (what, seed) => { if (!failures.has(what)) failures.set(what, []); failures.get(what).push(seed); };
  for (let seed = 1; seed <= n; seed++) {
    let mat;
    try { mat = E.material(ex, seed, corpus, instruments); } catch (e) { fail(`the material: ${e.message}`, seed); continue; }
    for (const c of t.material || []) if (!checkMaterial(c, ex, mat, instruments, E)) fail(`material ${show(c)}`, seed);
    for (const play of plays) {
      const evs = E.expected(ex, mat, play);
      const o = { tempo: play.tempo, quartersPerBar: mat.quartersPerBar, pickup: mat.pickup };
      for (const [id, rec] of Object.entries(perfs)) {
        const j = judge(evs, perform(evs, rec || {}, { ...o, seed: seed * 101 + id.length }), { ...o, rubric: ex.rubric });
        sums[id] = sums[id] || { total: 0, pulse: 0, structural: 0, surface: 0 };
        for (const k of Object.keys(sums[id])) sums[id][k] += j[k] / (n * plays.length);
      }
    }
  }
  for (const c of t.material || []) { const f = failures.get(`material ${show(c)}`); is(`material ${show(c)}, ${n} seeds` + (f ? ` (fails with ${f.slice(0, 5).join(", ")})` : ""), !f); }
  for (const [w, f] of failures) if (w.startsWith("the material")) is(`${w} (seeds ${f.slice(0, 5).join(", ")})`, false);
  const means = Object.fromEntries(Object.entries(sums).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([c, x]) => [c, Math.round(x * 1000) / 1000]))]));
  for (const e of t.expect || []) {
    const p = parseExpect(e);
    if (p.error) { is(p.error, false); continue; }
    const a = means[p.a] && means[p.a][p.comp], b = p.b !== undefined ? means[p.b] && means[p.b][p.comp] : p.x;
    is(`${show(e)}: ${a} ${p.op} ${b}`, a !== undefined && b !== undefined && holds(p.op, a, b));
  }
  return { results, means, seeds: n };
}
const show = (e) => "[" + e.map((x) => (typeof x === "string" ? ":" + x : x)).join(" ") + "]";

/** One material test on the material drawn. */
export function checkMaterial([name, ...args], ex, mat, instruments, E) {
  const ins = instruments[ex.instrument], voices = E.shownVoices(ex);
  const clefs = (ex.show && ex.show.clefs) || voices.map(() => ins.clefs[0]);
  switch (name) {
    case "voices": return voices.length === args[0] && voices.every((v) => mat.voices[v] && mat.voices[v].length);
    case "meter": return mat.meter === args[0];
    case "accidentals-max": return Math.abs(E.fifths(ex.material.written ? mat.written : mat.key)) <= args[0];
    case "phrases": return mat.phrases.length === args[0];
    case "ledger-max": return voices.every((v, k) => mat.voices[v].every((n) => E.ledgers(n.written, clefs[k]) <= args[0]));
    case "quarters": return mat.quarters >= args[0] && mat.quarters <= args[1];
    case "transposed-accidentals-max": // every key a play phase transposes into
      return ex.phases.filter((p) => p.transpose).every((p) => Math.abs(E.fifths(E.transposeKey(mat.written, E.interval(String(p.transpose).replace(/^\+/, ""))))) <= args[0]);
    case "substitutes": // every staff of every transposing phase has a clef to read it in
      return ex.phases.filter((p) => p.transpose).every((p) => E.transposeHint(ex, mat, p, instruments).staves.every((s) => s.by));
    case "families": return (mat.harmony || []).every((h) => h.chord && args[0].includes(h.chord.kind));
    case "chords-max": { // at most so many chord symbols in any bar
      const per = {};
      for (const h of mat.harmony || []) { const b = h.beat < mat.pickup - 1e-9 ? 0 : 1 + Math.floor((h.beat - mat.pickup + 1e-9) / mat.quartersPerBar); per[b] = (per[b] || 0) + 1; }
      return Object.values(per).every((k) => k <= args[0]);
    }
    case "shortest": return voices.every((v) => mat.voices[v].every((n) => n.dur >= args[0] - 1e-9 || n === mat.voices[v][mat.voices[v].length - 1]));
    case "in-range": { const [lo, hi] = ins.range.map(E.midiOf); return voices.every((v) => mat.voices[v].every((n) => { const m = E.midiOf(n.written); return m >= lo && m <= hi; })); }
    default: return false;
  }
}
