// SPDX-License-Identifier: MPL-2.0
// Kairotic · @kairotic/cac · inner: the alto and the tenor between a soprano and a bass given, as several alternatives
// with their why (discussion #323).
//
// The voices are @kairotic/rules' (fromOuter: its hard rules, its costs, its exact count): this module changes none of
// it, and tells it which ⑥ and ⑦ a figured chord in minor has (figures.mjs). It asks the engine for a pool of realizations, near its cheapest and then freer (drawn evenly among all the valid
// ones, most cost three times as much: they are not proposed, :any gives them), keeps the cheapest, which the style
// recommends, and then others that are far from those already kept, so that the musician chooses between different things and not between shades of one. What each costs is grouped
// under what a musician would call it, as Study 89's step 4 does (studies/89-elaboration/engine/voices.cljc), and said
// in the form of docs/engines.md (claims).

import { asWritten } from "./figures.mjs";

/** The rules of a style's costs, by what a musician would call them: each names the costs (@kairotic/rules' SOFT_RULES
 *  and SOFT_BETWEEN) it gathers. */
export const GROUPS = [
  { id: "spacing", says: "how far apart the voices lie", features: ["bach-spacing", "unison", "open"] },
  { id: "roles", says: "which tone of the chord each voice takes", features: ["bach-roles"] },
  { id: "doubling", says: "the tone doubled", features: ["doubling"] },
  { id: "lines", says: "how the alto and the tenor move", features: ["bach-turns", "motion", "bach-motion", "leap-size", "tie", "return", "hover", "climax", "novelty", "step-back", "contrary-after-leap", "leap-after-leap", "memory", "sequence", "run", "leading-tone", "raised-sixth"] },
  { id: "against-outer", says: "what they make with the melody and the bass", features: ["bach-vertical", "direct-perfect"] },
  { id: "dissonance", says: "their dissonances", features: ["dissonance-map", "suspension-life", "passing"] },
  { id: "chord", says: "how full the chords sound", features: ["complete", "bare", "functions", "final-figure"] },
  { id: "exchange", says: "voices trading their notes", features: ["voice-exchange"] },
];
const groupOf = (k) => { const f = k.slice(k.indexOf("/") + 1); const g = GROUPS.find((x) => x.features.includes(f)); return g ? g.id : "other"; };
const saysOf = (id) => (GROUPS.find((g) => g.id === id) || { says: "the style's other costs" }).says;

// the box's random numbers (Park–Miller, as cac.cljs's)
const rng = (seed) => { let s = Math.max(1, seed % 2147483647); return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };

/** What each cost of the style charges a realization R, summed over its units ({"alto/motion": 2.1 …}): the same costs
 *  its engine draws by. */
export function partsOf(ob, R) {
  const W = [[], [], []], tot = {};
  for (let t = 0; t < R.alto.length; t++) {
    const x = [R.soprano[t], R.alto[t], R.tenor[t]];
    const c = ob.P.fan(W, false).find((y) => y.x[0] === x[0] && y.x[1] === x[1] && y.x[2] === x[2]);
    if (c) for (const [k, v] of Object.entries(c.parts || {})) tot[k] = (tot[k] || 0) + v;
    W.forEach((U, i) => U.push(x[i]));
  }
  return tot;
}

const INTERVALS = ["unison", "2nd", "3rd", "4th", "5th", "6th", "7th", "octave"];
const intervalName = (steps) => INTERVALS[steps] || `${steps + 1}th`;

/** What a realization is like: {held (the units the alto and the tenor hold their note into), leap ({voice, steps,
 *  unit}: the widest, null when they only step), open (the units in open position: more than an octave from the
 *  soprano to the tenor), units}. */
export function traitsOf(ob, R) {
  const step = (c) => { const p = ob.spell(c); return "cdefgab".indexOf(p[0]) + 7 * Number(p.match(/-?\d+$/)[0]); };
  const n = R.alto.length, deg = { soprano: R.soprano.map(step), alto: R.alto.map(step), tenor: R.tenor.map(step) };
  let held = 0, leap = null, open = 0;
  for (let t = 0; t < n; t++) {
    if (deg.soprano[t] - deg.tenor[t] > 7) open++;
    if (t) for (const v of ["alto", "tenor"]) {
      if (R[v][t] === R[v][t - 1]) held++;
      const s = Math.abs(deg[v][t] - deg[v][t - 1]);
      if (s > 1 && (!leap || s > leap.steps)) leap = { voice: v, steps: s, unit: t };
    }
  }
  return { held, leap, open, units: n };
}

const positionOf = ({ open, units }) => (open === 0 ? "close" : open === units ? "open" : open * 2 >= units ? "mostly open" : "mostly close");
/** The traits in words: "close · 5 held · tenor leaps a 4th": its position, how many notes the alto and the tenor hold, the widest leap. */
export const saysTraits = (t) => [positionOf(t), `${t.held} held`,
  t.leap ? `${t.leap.voice} leaps ${t.leap.steps === 7 ? "an" : "a"} ${intervalName(t.leap.steps)}` : "only steps"].join(" · ");

// how many units two realizations differ in, of the alto's and the tenor's
const apart = (a, b) => a.R.alto.reduce((k, x, t) => k + (x !== b.R.alto[t]) + (a.R.tenor[t] !== b.R.tenor[t]), 0);

/** One realization as an alternative: {id, R, cost, groups, traits, claims, label}. */
function alternative(ob, R) {
  const groups = {};
  for (const [k, v] of Object.entries(partsOf(ob, R))) if (v) groups[groupOf(k)] = (groups[groupOf(k)] || 0) + v;
  const traits = traitsOf(ob, R);
  return { id: `${R.alto.map(ob.spell).join(" ")} | ${R.tenor.map(ob.spell).join(" ")}`, R, groups, traits, label: saysTraits(traits),
           cost: Object.values(groups).reduce((a, b) => a + b, 0) };
}

// what cac judge would say of a realization written out, its chords as figures over the bass (null: nothing): counted
// without figures, the engine lets through some 7ths unprepared that the chord they make forbids. The melody is excused:
// it is given.
function verdict(make, bass, ob, R) {
  const made = ob.chords(R), first = new Map();
  ob.units.forEach((u, t) => { if (!first.has(u.note)) first.set(u.note, made[t]); });
  const why = make(bass.map((n, i) => ({ ...n, fig: first.get(i) }))).judge(R);
  return why === null ? null : String(why.why || why);
}

// its why, beside the one recommended: what it costs more, and in what most; where it does better
function explain(a, best) {
  const diff = Object.keys({ ...a.groups, ...best.groups }).map((id) => [id, (a.groups[id] || 0) - (best.groups[id] || 0)]).sort((x, y) => y[1] - x[1]);
  const worse = diff[0], better = diff[diff.length - 1];
  a.claims = Object.entries(a.groups).map(([id, cost]) => ({ claim: `inner/${id}`, rule: id, by: "engine",
    // (what attracts is odds, never a cost below 0: docs/engines.md)
    ...(cost < 0 ? { odds: +Math.exp(-cost).toFixed(2) } : { cost: +cost.toFixed(2) }), why: saysOf(id) }));
  const why = a === best ? "the least cost of those drawn: the style recommends it"
    : [`costs ${(a.cost - best.cost).toFixed(1)} more than ★${worse && worse[1] > 0.05 ? `, most for ${saysOf(worse[0])}` : ""}`,
       better && better[1] < -0.05 ? `better in ${saysOf(better[0])}` : null].filter(Boolean).join("; ");
  a.why = a.warning ? `⚠ ${a.warning}; ${why}` : why;
  return a;
}

/**
 * The alternatives between a soprano and a bass: spec {soprano ([{midi, name} a unit, or null where it rests]), bass
 * (notes, fromNotes's), key, style, seed, want (how many: 6), countMs, searchMs}. rules: the module @kairotic/rules'
 * rules.mjs. Gives {ob, count (a string; null: too many to count in time), alternatives (the first the one
 * recommended), unknown (the melody's notes no key writes, by unit), dead ({unit, note, reasons}, where nothing can go
 * on), verdict (what cac judge would say of a realization), figures (true: without the bass's figures there would be a way)}.
 */
export function inner(rules, { soprano, bass: given, key, style, seed = 1, want = 6, countMs = 1500, searchMs = 2000 }) {
  const sop = soprano.map((x) => (x ? { midi: x.midi, name: x.name, units: 1 } : { midi: null, units: 1 }));
  // (in minor, the figures' ⑥ and ⑦ and no others: an e flat chord in C minor has its b flat)
  let at = 0;
  const over = given.map((n) => soprano.slice(at, (at += Math.max(1, n.units || 1))).filter(Boolean).map((x) => x.midi));
  const chroma = asWritten(given, key || rules.guessKey(given.map((n) => n.midi)), over);
  const bass = given.map((n, i) => (chroma[i] ? { ...n, chroma: chroma[i] } : n));
  const make = (notes) => rules.fromOuter({ soprano: sop, bass: notes, ...(key ? { key } : {}), ...(style ? { style } : {}) });
  const ob = make(bass);
  // (a note the key cannot write would be left free by the kernel: another melody. It is said instead)
  const unknown = sop.flatMap((x, t) => (x.midi === null || (x.name && ob.code(x.name) !== null) || ob.code(x.midi, t) !== null ? [] : [t]));
  if (unknown.length) return { ob, count: "0", alternatives: [], unknown };
  const c = ob.countWithin(countMs), count = c === null ? null : String(c);
  const none = (more) => ({ ob, count, alternatives: [], unknown, ...more });
  if (c === 0n) {
    const d = ob.deadEnd(), figured = bass.some((n) => n.fig);
    let figures = false;
    if (figured) try { figures = !!make(bass.map(({ fig, chroma, ...n }) => n)).search({ temp: 0.5, r: rng(seed), ms: 800 }); } catch (e) { if (!e.tooLong) throw e; }
    return none({ figures, dead: d && { ...d, reasons: d.reasons.map((r) => r[0]).filter((r) => r !== "the soprano is given") } });
  }
  // the pool, within searchMs in all: the first draw nearly the cheapest, the rest by a chance in proportion to what a
  // unit of it costs (a style's costs may be ten times another's)
  // (those cac judge would refuse are kept apart, and proposed, with their warning, only when there is no other)
  const refused = new Map();
  const add = (R) => {
    const k = `${R.alto}|${R.tenor}`;
    if (pool.has(k) || refused.has(k)) return;
    const a = alternative(ob, R), no = verdict(make, bass, ob, R);
    if (unit === null) unit = Math.max(0.1, a.cost / R.alto.length);
    if (no) refused.set(k, { ...a, warning: no }); else pool.set(k, a);
  };
  const until = Date.now() + searchMs, pool = new Map(), draws = 4 * want;
  let unit = null;
  for (let j = 0; j < draws; j++) {
    const left = until - Date.now();
    if (left <= 0 && (pool.size || refused.size)) break;
    const r = rng(seed * 7919 + j * 104729 + 1), temp = j === 0 ? 0.05 : (unit || 1) * [0.1, 0.4, 0.8][j % 3];
    let R = null;
    try { R = c === null ? ob.search({ temp, r, ms: Math.max(1, left) }) : ob.engine({ temp, r }); } catch (e) { if (!e.tooLong) throw e; break; }
    if (R) add(R);
  }
  // (few in all, or few the engine likes: some drawn evenly among them)
  for (let j = 0; c !== null && pool.size < want && j < draws && Date.now() < until; j++) add(ob.sample(rng(seed * 6151 + j * 104729 + 1)));
  const from = pool.size ? pool : refused;
  if (!from.size) return none({ late: true });
  const all = [...from.values()].sort((a, b) => a.cost - b.cost), best = all[0], kept = [best];
  // then the cheapest that differs from every one kept in a quarter of its notes, and less where there is none so far
  for (let share = 0.5; kept.length < want && share > 0.01; share /= 2)
    for (const a of all) if (kept.length < want && !kept.includes(a) && kept.every((k) => apart(a, k) >= share * a.R.alto.length)) kept.push(a);
  for (const a of all) if (kept.length < want && !kept.includes(a)) kept.push(a);
  return { ob, count, unknown, verdict: (R) => verdict(make, bass, ob, R), alternatives: kept.sort((a, b) => a.cost - b.cost).map((a) => explain(a, best)) };
}

/** Any valid one, each as likely (too many to count: by a freer search), as one more alternative beside the best; null
 *  when none was found in time. */
export function any({ ob, count, alternatives, verdict: says }, seed, searchMs = 2000) {
  const r = rng(seed), until = Date.now() + searchMs;
  let R = null, no = null;
  // (drawn again while cac judge would refuse it)
  for (let j = 0; j < 40 && (j === 0 || (no && Date.now() < until)); j++) {
    try { R = count === null ? ob.search({ temp: 4, r, ms: Math.max(1, until - Date.now()) }) : ob.sample(r); } catch (e) { if (!e.tooLong) throw e; break; }
    if (!R) return null;
    no = says(R);
  }
  return R ? explain({ ...alternative(ob, R), ...(no ? { warning: no } : {}) }, alternatives[0]) : null;
}

// (a box loads the module's default export: api/import-module)
export default { GROUPS, inner, any, partsOf, traitsOf, saysTraits };
