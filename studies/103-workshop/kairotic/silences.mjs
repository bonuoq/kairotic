// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 103 · workshop: the silences of some bars. Where nobody sounds, how long it is written, and who breaks it: read from
// the score, not said by hand. Pure: no page, no clock, no sound.
import { bars, sounding } from "./score.mjs";

const EPS = 1e-3;
/** A recipe over its work → {gestures: [{from, to, notes}], silences: [{bar, at, written, by: [parts], fermata}]}, in crotchets from its first
 *  bar. The silence k follows the gesture k; one after the last gesture is broken by what comes next (:then :by). */
export function silences(work, recipe) {
  const [from, to] = recipe.bars, page = bars(work, from, to), per = work.meter[0], notes = sounding(page), gestures = [];
  for (const n of notes) {
    const g = gestures[gestures.length - 1];
    if (g && n.on < g.to + EPS) { g.to = Math.max(g.to, n.on + n.dur); g.notes.push(n); } else gestures.push({ from: n.on, to: n.on + n.dur, notes: [n] });
  }
  const end = Math.max(...page.staves.flatMap((s) => s.bars.flatMap((evs, i) => evs.map((e) => i * per + e.t + e.dur))));
  const who = (staff) => recipe.parts[staff], barOf = (t) => from + Math.floor(t / per + EPS), out = [];
  gestures.forEach((g, k) => {
    const next = gestures[k + 1], until = next ? next.from : end;
    if (until - g.to < EPS) return;
    const by = next ? [...new Set(next.notes.filter((n) => n.on < next.from + EPS).map((n) => who(n.staff)))] : recipe.then ? recipe.then.by : [];
    // (told by the bar where most of it is)
    const bar = barOf((g.to + until) / 2);
    out.push({ bar, at: g.to, written: until - g.to, by, ...(recipe.fermata === bar ? { fermata: true } : {}) });
  });
  return { gestures, silences: out };
}
/** The gestures one after another, each silence as long as its factor says (1: as written) → notes, and where the last silence ends. */
export function spaced({ gestures, silences: S }, factors = []) {
  const notes = [];
  let t = 0;
  gestures.forEach((g, k) => { for (const n of g.notes) notes.push({ ...n, on: t + n.on - g.from }); t += g.to - g.from + (S[k] ? S[k].written * (factors[k] ?? 1) : 0); });
  return { notes, end: t };
}
/** What the lengths kept say, as data: silences written alike and how they came out, and the one furthest from the page (of the long ones).
 *  → {alike: [i, j, difference in crotchets] | null, furthest: [i, factor] | null} */
export function heard({ silences: S }, factors) {
  let alike = null, furthest = null;
  for (let i = 0; i + 1 < S.length && !alike; i++) if (S[i].written > 1 && Math.abs(S[i].written - S[i + 1].written) < EPS) alike = [i, i + 1, S[i + 1].written * (factors[i + 1] ?? 1) - S[i].written * (factors[i] ?? 1)];
  S.forEach((s, i) => { if (factors[i] && s.written > 1 && !s.fermata && (!furthest || Math.abs(Math.log(factors[i])) > Math.abs(Math.log(furthest[1])))) furthest = [i, factors[i]]; });
  return { alike, furthest };
}
