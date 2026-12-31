// SPDX-License-Identifier: MPL-2.0
// Kairotic · @kairotic/cac · continuo: a figured bass filled by a keyboard's right hand, two voices, under a melody that
// is free above it (discussion #323; Study 94, #731). What cac partimento writes in a style whose melody is free
// (continuo-2), what cac inner offers where no alto and tenor fit, and how cac judge reads either.
//
// The voices are @kairotic/rules' (fromNotes, three parts, the style as data). This module keeps them under the melody's
// lowest note where it can, and says what the style warns by instead of refusing: the rules in its :warns (dissonance),
// and what a free melody does against what sounds below it. The right hand above the melody is no fault of a continuo:
// it is said apart, as a fact.

import { onlyWritten, sounding } from "./figures.mjs";
import { judge as judged, ownFaults, rests } from "./rests.mjs";

// the box's random numbers (Park–Miller, as cac.cljs's)
const rng = (seed) => { let s = Math.max(1, seed % 2147483647); return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const mod = (a, b) => ((a % b) + b) % b;
export const HANDS = ["right hand 1", "right hand 2"];
const UNDER = ["right hand's upper voice", "right hand's lower voice", "bass"];
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const tonicOf = (key) => [...key.tonic.slice(1)].reduce((pc, x) => pc + ("#♯".includes(x) ? 1 : "b♭".includes(x) ? -1 : 0), PC[key.tonic[0]]);
const nameOf = (x) => (x.name || ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"][mod(x.midi, 12)]).replace(/-?\d+$/, "").replace(/^[a-g]/, (c) => c.toUpperCase()).replace("#", "♯").replace(/(?<=.)b/, "♭");

/** Is the melody free above what a style writes (:melody "free")? */
export const isFree = (rules, style) => !!style && rules.resolveStyle(style).melody === "free";

/** What a free melody does against the voices below it, unit by unit: soprano ([{midi, name, struck} a unit, or null
 *  where it rests]), under (the voices' MIDI notes, from the highest, the bass the last), bass (fromNotes's units: their
 *  keys and beats), key: {warnings, facts}, each [{unit, voice, rule, why}]. */
export function against(soprano, under, units, key) {
  const warnings = [], facts = [], n = soprano.length;
  let before = new Set();
  for (let t = 0; t < n; t++) {
    const m = soprano[t], now = new Set();
    if (m) {
      const p = t ? soprano[t - 1] : null, lt = mod(tonicOf(units[t].key || key) + 11, 12);
      // (what a held note goes on doing is said once)
      const held = p && p.midi === m.midi && !m.struck;
      const say = (list, rule, why) => { now.add(rule + why); if (!(held && before.has(rule + why))) list.push({ unit: t, voice: "melody", rule, why }); };
      if (mod(m.midi, 12) === lt && under.some((v) => mod(v[t], 12) === lt)) say(warnings, "leading-tone-doubled", `the melody's leading tone (${nameOf(m)}) doubled below it`);
      under.forEach((v, j) => {
        if (!p || p.midi === m.midi || v[t - 1] === v[t]) return;
        const i = mod(m.midi - v[t], 12);
        if ((i === 0 || i === 7) && i === mod(p.midi - v[t - 1], 12)) say(warnings, "parallels", `${i ? "fifths" : "octaves"} in a row between the melody and the ${UNDER[j]}`);
      });
      if (!under.some((v) => mod(v[t] - m.midi, 12) === 0)) say(warnings, "outside-chord", `the melody's ${nameOf(m)} is not in the chord${units[t].strong ? ", on a strong beat" : ": a passing or neighbour note"}`);
      if (under.slice(0, -1).some((v) => v[t] > m.midi)) say(facts, "above-melody", "the right hand goes above the melody");
    }
    before = now;
  }
  return { warnings, facts };
}

// what the rules a style only warns by (:warns) say of a realization, at every unit where either voice breaks one
function strict(rules, spec, style, R) {
  const st = rules.strictOf(style);
  if (!st) return [];
  const ob = rules.fromNotes({ ...spec, style: st });
  return [R.top, R.middle].flatMap((U, i) => ownFaults(rules, ob, i, U, st).map(({ unit, why }) => ({ unit, voice: HANDS[i], rule: "dissonance", why })));
}
const sorted = (ws) => ws.sort((a, b) => a.unit - b.unit);
// (NaN where a hand rests: at no interval from anything)
const midisOf = (ob, R, bass) => [...[R.top, R.middle].map((U) => U.map((c) => (c === null ? NaN : ob.midi(c)))), bass.flatMap((n) => Array(Math.max(1, n.units || 1)).fill(n.midi))];

/**
 * A bass (fromNotes's notes) filled under a free melody: spec {soprano (against's, or null: no melody), bass, key, style
 * ("continuo-2"), voices (refused when
 * the style writes another number), countMs, searchMs}. Gives {ob, count (a string; null: too many to count in time; "0": none), dead
 * ({unit, note, reasons}, where there is none), draw({seed, temp, any})}: a realization {R, warnings, facts}, or null.
 */
export function continuo(rules, { soprano = null, bass: given, key, style = "continuo-2", voices, countMs = 1500, searchMs = 2000 }) {
  // (in minor, the figures' ⑥ and ⑦ and no others)
  const bass = onlyWritten(rules, given, key, soprano);
  const spec = { notes: bass, ...(key ? { key } : {}), ...(voices ? { voices } : {}), fill: true };
  const make = (st) => rules.fromNotes({ ...spec, style: st });
  const st = rules.resolveStyle(style), free = make(style), sung = (soprano || []).filter(Boolean).map((x) => x.midi);
  const counted = (ob) => { const c = ob.countWithin(countMs); return c === null ? null : String(c); };
  // the right hand under the melody: its highest degree a step below the melody's lowest note, or, where nothing fits
  // there, a little higher each time, else as high as the style lets it
  let ob = null, count = "0";
  if (sung.length) {
    const lowest = Math.min(...sung), c = free.code(lowest) ?? free.code(lowest - 1), low = Math.floor(c / 3);
    for (const hi of [low - 1, low + 1, low + 3]) {
      ob = make({ extends: { ...st, extends: undefined }, voice: { rules: [["range", { lo: 4, hi }]] } });
      count = counted(ob);
      if (count !== "0") break;
    }
  }
  if (!ob || count === "0") { ob = free; count = counted(ob); }
  const draw = ({ seed = 1, temp = 0.05, any = false } = {}) => {
    if (count === "0") return null;
    const r = rng(seed);
    let R = null;
    try { R = count === null ? ob.search({ temp: any ? Math.max(2, temp) : temp, r, ms: searchMs }) : any ? ob.sample(r) : ob.engine({ temp, r }); } catch (e) { if (!e.tooLong) throw e; }
    if (!R) return null;
    const a = soprano ? against(soprano, midisOf(ob, R, bass), ob.units, ob.key) : { warnings: [], facts: [] };
    return { R, warnings: sorted([...strict(rules, spec, style, R), ...a.warnings]), facts: a.facts };
  };
  const d = count === "0" ? ob.deadEnd() : null;
  sounding(ob);
  return { ob, count, draw, dead: d && { ...d, reasons: d.reasons.map((x) => x[0]) } };
}

/** A continuo written, judged by its style: spec {soprano (or null), top, middle ([{midi, name} a unit, or null]), bass,
 *  key, style}: {ok, why (the first rule broken, or null), warnings, facts, chords, style, silent (where a hand rests: what
 *  sounds is judged, rests.mjs)}. */
export function judge(rules, { soprano = null, top, middle, bass, key, style }) {
  const spec = { notes: bass, ...(key ? { key } : {}) }, ob = rules.fromNotes({ ...spec, style });
  const codes = (v) => v.map((x, t) => (x ? (x.name ? ob.code(x.name) : null) ?? ob.code(x.midi, t) : null));
  const R = { top: codes(top), middle: codes(middle) }, st = ob.style, name = { style: st.style, version: st.version };
  const out = [top, middle].flatMap((v, i) => v.flatMap((x, t) => (x && [R.top, R.middle][i][t] === null ? [{ t, x, i }] : []))).sort((a, b) => a.t - b.t)[0];
  if (out) return { ok: false, why: `unit ${out.t + 1}: a note out of the key (${nameOf(out.x)}, the ${HANDS[out.i]})`, warnings: [], facts: [], chords: null, ...name };
  const J = rests(ob, R) ? judged(rules, ob, R) : { why: ob.judge(R), chords: ob.chords(R), silent: {} };
  const no = J.why, a = soprano ? against(soprano, midisOf(ob, R, bass), ob.units, ob.key) : { warnings: [], facts: [] };
  return { ok: no === null, why: no === null ? null : String(no.why || no), warnings: sorted([...(no === null ? strict(rules, spec, style, R) : []), ...a.warnings]), facts: a.facts, chords: J.chords, ...(Object.keys(J.silent).length ? { silent: Object.fromEntries(Object.entries(J.silent).map(([v, ts]) => [HANDS[v === "top" ? 0 : 1], ts])) } : {}), ...name };
}

// (a box loads the module's default export: api/import-module)
export default { HANDS, isFree, against, continuo, judge };
