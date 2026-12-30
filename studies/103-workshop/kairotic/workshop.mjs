// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 103 · workshop: bars of a work made into exercises, by recipes (recipes.edn).
//
//   the ladder   the same bars at several levels, from their frame to the page; a level is data, notes of the score and where
//                they are put, so that a note of any level is a note of the page
//   the leap     a figure looked for in the bars, and a study made of it: what the figure is stays, its key and its leap change
//   the phrase   how much each note weighs, worked out from what the note is in its figure and three numbers
//   the silences where nobody sounds in some bars, how long it is written and who breaks it (silences.mjs)
//   the door     the ways from one figure to a chord, a voice and a semitone at a time (door.mjs)
//
// Every one of the first three gives a score (score.mjs) to be drawn, heard and played, and what is expected of a player as Study 81's judge
// takes it. Pure: no page, no clock, no sound.
import { bars, sounding, midiOf, stepOf, transpose, num } from "./score.mjs";
import { silences } from "./silences.mjs";
import { door } from "./door.mjs";
export { silences, door };
import { holds } from "../../80-answer/kairotic/choose.mjs";
import { expected as expectedOf } from "../../81-exercises/kairotic/exercise.mjs";

const EPS = 1e-6, near = (a, b) => Math.abs(a - b) < EPS;
const evAt = (evs, t) => evs.find((e) => near(e.t, t) && e.notes.length && !e.grace);
const highest = (ns) => ns.slice().sort((a, b) => midiOf(b) - midiOf(a))[0];

// ── a line of notes laid in bars ──
/** Notes [{on (crotchets from the first bar), dur, notes, id, src …}] → bars of events, silences written and what crosses a bar line
 *  struck again, as the piece itself does. */
function lay(line, n, per, first, prefix) {
  return Array.from({ length: n }, (_, i) => {
    const out = [];
    let t = 0;
    const rest = (to) => { while (to - t > EPS) { const d = near(t, 0) && near(to, per) ? per : Math.min(1, to - t); out.push({ id: `${prefix}r${first + i}-${num(t)}`, bar: first + i, t, dur: d, notes: [] }); t += d; } };
    for (const x of line) {
      const a = Math.max(x.on, i * per) - i * per, b = Math.min(x.on + x.dur, (i + 1) * per) - i * per;
      if (b - a < EPS) continue;
      rest(a);
      const { on, dur, ...e } = x;
      out.push({ ...e, id: a > EPS || x.on >= i * per - EPS ? e.id : `${e.id}-again`, bar: first + i, t: a, dur: b - a });
      t = b;
    }
    if (out.length) rest(per);
    return out;
  });
}

// ── the ladder ──
/** A level of a recipe over its work → a score. Each event says which notes of the page it is (:src, their ids). */
export function level(work, recipe, k) {
  const [from, to] = recipe.bars, page = bars(work, from, to), L = recipe.levels[k], per = work.meter[0], n = to - from + 1, P = recipe.parts;
  const own = (evs) => evs.map((e) => ({ ...e, src: [e.id] })), all = (p) => page.staves[P[p]].bars.map(own);
  const melody = P[recipe.melody];
  // (the last bar is where the passage ends: its first beat, no more)
  const ends = (bs) => bs.map((evs, i) => (i < n - 1 ? evs : [...evs.filter((e) => e.t < 1 - EPS).slice(0, 1).map((e) => ({ ...e, dur: 1 })), { id: `end${bs[0][0]?.id ?? ""}`, bar: to, t: 1, dur: 1, notes: [] }, { id: `end2${bs[0][0]?.id ?? ""}`, bar: to, t: 2, dur: 1, notes: [] }]));
  let tune;
  if (L.melody === "all") tune = ends(all(recipe.melody));
  else {
    const line = L.melody.map(([b, t, ab, at], i, a) => {
      const e = evAt(page.staves[melody].bars[b - from], t);
      if (!e) throw new Error(`level ${L.id}: nothing begins at bar ${b}, beat ${t + 1} of the ${recipe.melody}`);
      const on = (ab - from) * per + at, next = a[i + 1], end = next ? (next[2] - from) * per + next[3] : n * per;
      return { id: `l${k}-${e.id}`, src: [e.id], notes: e.notes, on, dur: end - on };
    });
    tune = lay(line, n, per, from, "t");
  }
  const right = page.staves[P.right].bars, left = page.staves[P.left].bars;
  // (at the end the left hand has the triplets: their first chord closes the passage)
  const close = { id: "close", bar: to, t: 0, dur: per, notes: ["Bb3", "D4", "G4"], src: left[n - 1].filter((e) => e.t < 1 - EPS).map((e) => e.id) };
  let chords = null, bass;
  if (L.chords === "all") chords = [...right.slice(0, -1).map(own), [{ ...close, dur: 1 }, { id: "cr1", bar: to, t: 1, dur: 1, notes: [] }, { id: "cr2", bar: to, t: 2, dur: 1, notes: [] }]];
  else if (L.chords) chords = right.map((evs, i) => {
    if (i === n - 1) return [{ ...close }];
    const beats = [0, 1, 2].map((b) => evs.filter((e) => Math.floor(e.t + EPS) === b)), made = [];
    for (const b of L.chords === "bar" ? [2] : [0, 1, 2]) {
      const notes = beats[b].flatMap((e) => e.notes), last = made[made.length - 1];
      if (last && last.notes.join() === notes.join()) { last.dur++; last.src.push(...beats[b].map((e) => e.id)); }
      else made.push({ id: `c${from + i}-${b}`, bar: from + i, t: L.chords === "bar" ? 0 : b, dur: L.chords === "bar" ? per : 1, notes, src: (L.chords === "bar" ? evs : beats[b]).map((e) => e.id) });
    }
    return made;
  });
  const last = { id: "bclose", bar: to, t: 0, dur: L.bass === "all" ? 1 : per, notes: ["G2"], src: [left[n - 1][0].id] };
  if (L.bass === "all") bass = [...left.slice(0, -1).map(own), [last, { id: "br1", bar: to, t: 1, dur: 1, notes: [] }, { id: "br2", bar: to, t: 2, dur: 1, notes: [] }]];
  else bass = left.map((evs, i) => { if (i === n - 1) return [last]; const e = evs.find((x) => x.notes.length); return [{ id: `b${from + i}`, bar: from + i, t: 0, dur: per, notes: [e.notes.slice().sort((a, b) => Math.abs(midiOf(a) - 46) - Math.abs(midiOf(b) - 46))[0]], src: [e.id] }]; });   // (of an octave, the note nearest B♭2)
  const staff = (name, clef, bs) => ({ name, clef, clefs: {}, bars: bs });
  return { ...page, staves: [staff("", "F4", tune), ...(chords ? [staff("", "G2", chords)] : []), staff("", "F4", bass)] };
}

// ── the figure ──
/** Where a recipe's figure is in its bars → [{part, bar, ids: [leaning, leant on, leapt to], notes, leap (steps)}]. */
export function find(work, { bars: [from, to], find: F }) {
  const out = [];
  for (const part of F.parts) work.staves[part].bars.slice(from - work.first, to - work.first + 1).forEach((evs) => {
    const es = evs.filter((e) => e.notes.length && !e.grace);
    if (es.length !== 3 || !es.every((e, i) => near(e.t, i) && near(e.dur, 1))) return;
    const s = es.map((e) => stepOf(highest(e.notes))), leap = s[2] - s[1];
    if (s[1] - s[0] === F.step && holds({ leap: F.leap }, { leap })) out.push({ part, bar: es[0].bar, ids: es.map((e) => e.id), notes: es.map((e) => highest(e.notes)), leap: leap + 1 });
  });
  return out.sort((a, b) => a.bar - b.bar || a.part - b.part);
}
/** The minor keys, up from G as the cello's fifths go round the octave: each as the interval from G minor, and its signature. */
export const KEYS = [["G", "P1", -2], ["G#", "A1", 5], ["A", "M2", 0], ["Bb", "m3", -5], ["B", "M3", 2], ["C", "P4", -3], ["C#", "A4", 4], ["D", "P5", -1], ["Eb", "m6", -6], ["E", "M6", 1], ["F", "m7", -4], ["F#", "M7", 3]]
  .map(([tonic, up, fifths]) => ({ tonic, up, fifths }));
const NATURAL = ["G", "A", "Bb", "C", "D", "Eb", "F"];
/** The study of the leap: {key (0 … 11, KEYS), leap (4 … 8: a fourth … an octave), links, instrument} → a score. Every link is the
 *  figure (a leaning note, the step below it, the leap), then the scale back down, which ends on the next leaning note. */
export function leapStudy(recipe, { key = 0, leap = 5, instrument = "cello" } = {}) {
  const links = recipe.links, K = KEYS[key], [lo, hi] = recipe.vary.leap;
  if (!K || !(Number.isInteger(leap) && leap >= lo && leap <= hi)) throw new Error(`a key from 0 to 11 and a leap from ${lo} to ${hi}`);
  // (a degree counted from the tonic, 0; the 7th raised where it is leant on or leads to the end)
  const name = (d, raised) => { const i = ((d % 7) + 7) % 7, o = 3 + Math.floor((d + 4) / 7); return (raised && i === 6 ? "F#" : NATURAL[i]) + o; };
  // the octave: the cello at the page's and under it, the piano's right hand an octave over the page
  const home = midiOf(transpose("G3", K.up)), down = instrument === "piano" ? 1 : home > midiOf("G3") ? -1 : 0;
  const put = (d, raised) => { const nm = transpose(name(d, raised), K.up); return nm.replace(/-?\d+$/, (o) => Number(o) + down); };
  const out = [], at = 28;
  let bar = at, link = 0;
  const add = (...xs) => { let t = 0; const evs = xs.map(([nm, dur, o = {}]) => { const e = { id: `s${bar}-${num(t)}`, bar, t, dur, notes: [nm], link, ...o }; t += dur; return e; }); out.push(evs); bar++; return evs; };
  const slur = (evs, i, j) => { evs[i].slur = [evs[j].id]; };
  const figure = (a) => slur(add([put(a), 1, { role: "lean" }], [put(a - 1, true), 1, { role: "rest" }], [put(a - 2 + leap), 1, { artic: "stacc", role: "leap" }]), 0, 1);
  for (let k = 0; k < links; k++) {
    const top = k - 2 + leap, n = leap - 3;   // (the scale back: as many quavers as it takes to end a step over the last leaning note)
    link = k;
    figure(k);
    if (k < links - 1) { const evs = add([put(top), 3 - n / 2, { role: "held" }], ...Array.from({ length: n }, (_, i) => [put(top - 1 - i), 0.5, { role: "scale" }])); slur(evs, 0, evs.length - 1); }
    else { link++; slur(add([put(top), 1, { role: "lean" }], [put(top - 1), 1, { role: "rest" }], [put(-1, true), 1, { artic: "stacc", role: "plain" }]), 0, 1); }
  }
  add([put(0), 1, { artic: "stacc", role: "plain" }]);
  for (const t of [1, 2]) out[out.length - 1].push({ id: `s${bar - 1}-${t}`, bar: bar - 1, t, dur: 1, notes: [] });
  const top = Math.max(...out.flat().flatMap((e) => e.notes.map(midiOf)));
  return { fifths: K.fifths, meter: [3, 4], first: at, staves: [{ name: "", clef: instrument === "piano" ? "G2" : top > midiOf("F4") ? "C4" : "F4", clefs: {}, bars: out }] };
}

// ── the phrase ──
/** What each note of a melody is in its figure → {id: {role, link}}: lean, rest, leap, held, scale; link counts the figures, from 0. */
export function roles(work, recipe) {
  const out = {}, figs = find(work, { bars: recipe.bars, find: { parts: [recipe.melody], step: -1, leap: [">=", 2] } }), [from, to] = recipe.bars;
  const line = work.staves[recipe.melody].bars.slice(from - work.first, to - work.first + 1).flat().filter((e) => e.notes.length);
  let link = 0, resolves = null;
  for (const e of line) {
    const f = figs.find((x) => x.ids.includes(e.id));
    if (f) { link = figs.indexOf(f); out[e.id] = { role: ["lean", "rest", "leap"][f.ids.indexOf(e.id)], link }; continue; }
    // (the last figure leans and does not leap: a crotchet on the beat slurred to the next)
    const leans = near(e.t, 0) && near(e.dur, 1) && e.slur;
    if (leans) { link++; resolves = e.slur[0]; }
    out[e.id] = { role: leans ? "lean" : e.id === resolves ? "rest" : near(e.dur, 2) ? "held" : e.dur < 1 - EPS ? "scale" : "plain", link };
  }
  return out;
}
/** How loud a note is, 0 … 1: lean, what a leaning note has over its resolution; leap, what a leap has over the rest; grow, what each
 *  link has over the one before. */
export function weight({ role, link = 0 } = {}, { lean = 0, leap = 0, grow = 0 } = {}) {
  const base = 0.5 + 0.12 * grow * (link - 1);
  const own = role === "lean" ? 0.28 * lean : role === "rest" ? -0.22 * lean : role === "leap" ? 0.32 * leap : role === "scale" ? -0.05 : 0;
  return Math.min(1, Math.max(0.12, Math.round((base + own) * 1000) / 1000));
}
/** Bars written as text ("(Eb5/.5 D5/.5) r/1": a note and its crotchets, slurs in brackets) → a score of one staff. */
export function scoreOf({ fifths, meter, first = 1, clef, bars: bs }) {
  return { fifths, meter, first, staves: [{ name: "", clef, clefs: {}, bars: bs.map((b, i) => {
    let t = 0, open = null;
    return b.split(/\s+/).map((k) => {
      const [, a, nm, d, z] = /^(\()?([A-G][#b]*\d|r)\/([\d.]+)(\))?$/.exec(k), e = { id: `w${first + i}-${num(t)}`, bar: first + i, t, dur: Number(d), notes: nm === "r" ? [] : [nm] };
      if (a) open = e;
      if (z) { open.slur = [e.id]; open = null; }
      t += e.dur;
      return e;
    });
  }) }] };
}

// ── what a player is to play ──
/** A recipe's exercise as Study 81 writes one: its material, bars of a work. */
export const exerciseOf = (name, recipe, { work, tempo, play }) => ({
  id: `workshop/${name}`, title: name, premises: `Bars {[:material :bars 0]} to {[:material :bars 1]} of the work, at crotchet = {[:phases 0 :tempo]}.`,
  instrument: "piano", material: { source: "work", work, bars: recipe.bars }, answer: { play }, structural: play,
  phases: [{ phase: "play", tempo, "count-in": 3 }], rubric: recipe.rubric,
});
/** The staves of a score as the voices of that exercise ({cello: [{onset, dur, midi}]}), and what is expected of it. */
export function expected(ex, score, names) {
  const voices = Object.fromEntries(names.map((n) => [n, []]));
  for (const n of sounding(score)) if (names[n.staff] && !n.grace) voices[names[n.staff]].push({ onset: n.on, dur: n.dur, midi: n.midi });
  return expectedOf(ex, { voices }, ex.phases[0]);
}

// ── what is wrong ──
/** What is wrong with the recipes over a work, and over the others they name (:work), as sentences. */
export function problems(recipes, main, others = {}) {
  const out = [];
  for (const [name, r] of Object.entries(recipes)) {
    const at = `recipe :${name}`, work = r.work ? others[r.work] : main;
    if (!["levels", "sequence", "weights", "silences", "door"].includes(r.make)) { out.push(`${at}: :make :${r.make} (:levels :sequence :weights :silences :door)`); continue; }
    if (!work) { out.push(`${at}: :work "${r.work}" is not here (${Object.keys(others).join(" ")})`); continue; }
    const last = work.first + work.staves[0].bars.length - 1;
    if (!Array.isArray(r.bars) || r.bars[0] < work.first || r.bars[1] > last || r.bars[0] > r.bars[1]) { out.push(`${at}: :bars [${r.bars}] are not in the work (${work.first} to ${last})`); continue; }
    if (r.make === "levels") r.levels.forEach((L, k) => { try { level(work, r, k); } catch (e) { out.push(`${at}: ${e.message}`); } if (!L.why) out.push(`${at}: level :${L.id} has no :why`); });
    if (r.make === "silences" && !silences(work, r).silences.length) out.push(`${at}: nobody is silent in bars ${r.bars[0]} to ${r.bars[1]}`);
    if (r.make === "door") try { const d = door(work, r); if (d.far(d.start) > d.steps) out.push(`${at}: its goal is ${d.far(d.start)} steps away and there are ${d.steps}`); } catch (e) { out.push(`${at}: ${e.message}`); }
    if (r.make === "sequence" && !find(work, r).length) out.push(`${at}: its figure is not in bars ${r.bars[0]} to ${r.bars[1]}`);
    if (r.make === "weights") for (const x of r.readings) for (const k of ["lean", "leap", "grow"]) if (!(x.set[k] >= 0 && x.set[k] <= 1)) out.push(`${at}: reading :${x.id}: :${k} is from 0 to 1`);
  }
  return out;
}
