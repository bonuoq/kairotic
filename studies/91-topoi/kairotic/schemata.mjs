// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 91 · topoi: a partimento read through the contract (contract.mjs), in two steps: which schema serves
// a bass, then the upper voice that realizes it, unit by unit. The schemata are @kairotic/cac's (partimento.mjs,
// chapter 1 of Job IJzerman's Harmony, Counterpoint, Partimento) and the rules and the search @kairotic/rules's
// (overBass, solve), used as they are: here the schemata become topoi, and what the engine says becomes a trace.
import { rng } from "../../80-answer/kairotic/choose.mjs";
import { matching, whyNot } from "./contract.mjs";

// the packages themselves, not copies: in the repository (packages/<name>/assets/), or as the published site serves
// them (kairotic/packages/<name>/)
const load = async (name, file) => {
  let first;
  for (const at of [`packages/${name}/assets/`, `kairotic/packages/${name}/`])
    try { return await import(new URL(`../../../${at}${file}`, import.meta.url).href); } catch (e) { first = first || e; }
  throw first;
};
const [P, R, { SOFT }, { codeDegree, codeAlter }] = await Promise.all([load("cac", "partimento.mjs"), load("rules", "rules.mjs"), load("rules", "soft.mjs"), load("rules", "tonal.mjs")]);

const PRE = "partimento/";
const DEG = "①②③④⑤⑥⑦";
/** A bass in words: each note's degree and the half bars it lasts ("↑" an upbeat, ' an octave up, , an octave down). */
export const bassWords = (events, phase = 0) => (phase ? "↑ " : "") +
  events.map(([d, len]) => DEG[((d % 7) + 7) % 7] + (d >= 7 ? "'" : d < 0 ? "," : "") + (len === 1 ? "" : len)).join(" ");

/** A schema of partimento.mjs as a topos: it serves the bass it is written on; its figures are what it asks of the upper voice. */
export function toposOf(id, s) {
  return { id: PRE + id, family: "partimento", holes: ["upper"], when: { bass: bassWords(s.events, s.phase) },
           bass: s.events.map(([d, len]) => [d, len]), figures: s.events.map(([, , f]) => f), ...(s.phase ? { phase: s.phase } : {}),
           asks: [{ step: "upper", rule: "figures", why: "the upper voice sounds the figures over each half bar" }],
           source: { book: "IJzerman, Harmony, Counterpoint, Partimento", ref: s.ref.replace(/^IJzerman /, "") }, name: s.name, why: `${s.name}: ${s.about}` };
}
/** … and back: the schema partimento.mjs reads. */
export function schemaOf(t) {
  return { name: t.name, ref: `IJzerman ${t.source.ref}`, about: t.why.slice(t.name.length + 2), ...(t.phase ? { phase: t.phase } : {}),
           events: t.bass.map(([d, len], i) => [d, len, t.figures[i]]) };
}
export const topoi = Object.entries(P.SCHEMATA).map(([id, s]) => toposOf(id, s));

// what a soft rule says when it costs: soft.mjs's own words; three have none there, and are said here
const WORDS = { ...Object.fromEntries(SOFT.map((s) => [s.id, s.doc])), "leading-tone": "The leading tone goes up to the tonic.",
                "chord-skip": "A skip inside the chord over a held bass: its leap weighs less.",
                "structural-parallels": "Parallel 5ths or octaves from one strong half bar to the next." };

/** The engine that writes the upper voice: overBass's own, and when the musician fixes notes ({unit code}) the same
 *  rules and the same search with one more rule: that note, at that unit, whatever the rules say of it. */
function engineOf(spec, fixed) {
  const S = R.overBass(spec), at = Object.keys(fixed).map(Number);
  if (!at.length) return { S, F: S };
  const free = (r) => ({ ...r, check: (x) => (fixed[x.t] === x.c ? null : r.check(x)) });
  const mine = { id: "fixed", lookback: 0, check: ({ t, c }) => (fixed[t] !== undefined && fixed[t] !== c ? "the musician fixed another note here" : null) };
  return { S, F: R.solve({ n: S.n, codes: S.codes, at: S.world.at, rules: [mine, ...S.rules.map(free)], soft: S.soft, window: S.window, name: S.name }) };
}

/** What the engine is asked for a schema's topos (or none: the bass alone, no figures), in a key. */
export function specOf(given, topos, key) {
  const schema = topos ? schemaOf(topos) : given;
  return { bass: P.bassOf(schema, P.keyOf(key)), phase: schema.phase ?? 0, key, figured: !!topos };
}

/** A partimento as a system. schema: the id of the one the musician names; its bass is what is given. */
export function partimento({ schema, key = (P.PROTOTYPES[schema] || {}).key || { tonic: "C" } }) {
  const given = P.SCHEMATA[schema], facts = { bass: bassWords(given.events, given.phase) }, K = P.keyOf(key);
  const places = [];
  P.bassOf(given, K).forEach((b, t) => places.push({ id: String(t + 1), label: `${t + 1} · ${K.name(b.d, b.r)}` }));
  const codeOf = new Map(), claim = (rule, does, why, at) => ({ claim: does.refused ? "topos/refused" : "topos/costs", rule, by: "engine", at, ...does, why });
  const run = ({ off = [], pins = {}, seed = null } = {}) => {
    // 1. the schema
    const on = topoi.filter((t) => !off.includes(t.id)), serve = matching(on, facts), asked = pins[0] ?? PRE + schema;
    const topos = serve.find((t) => t.id === asked) || serve[0] || null, mine = topos && topos.id === asked, at0 = [["bass", facts.bass]];
    const first = { step: "schema", place: { id: "0", label: "the schema" }, chosen: topos ? topos.id : null, by: mine ? "musician" : "engine",
      why: mine ? "named by the musician" : topos ? "the first that serves this bass" : "no schema serves this bass: the rules alone write the upper voice", remain: serve.length,
      ...(pins[0] && !mine ? { warning: `${pins[0]} is not a schema of this bass` } : {}),
      alternatives: serve.map((t) => ({ id: t.id, label: t.name, topos: t.id, cost: 0, claims: [claim("partimento/bass", { cost: 0 }, t.why, at0)] })),
      refused: on.filter((t) => !serve.includes(t)).map((t) => ({ id: t.id, label: t.name, topos: t.id, claims: [claim("partimento/when", { refused: true }, whyNot(t.when, facts).join("; "), at0)] })) };
    // 2. the upper voice
    const spec = specOf(given, topos, key), byName = (t) => codeOf.get(pins[t + 1]);
    const { S: S0 } = engineOf(spec, {});
    for (const c of S0.codes) codeOf.set(S0.name(c), c);
    const fixed = Object.fromEntries(places.map((_, t) => [t, byName(t)]).filter(([, c]) => c !== undefined));
    const { S, F } = engineOf(spec, fixed);
    const U = F.engine(seed === null ? { temp: 0 } : { r: rng(seed) });
    const tid = topos ? topos.id : null;
    // (nothing goes with what is fixed: the rule it breaks is read on the voice the engine writes without it)
    const U0 = U ? null : S.engine({ temp: 0 }), broken = (t) => { const e = U0 && S.why(U0.slice(0, t), t, fixed[t]); return e ? `${e.id}: ${e.reason}; ` : ""; };
    const upper = places.map((place, t) => {
      const at = [["unit", t + 1]], pin = fixed[t];
      if (!U) return { step: "upper", place, chosen: pin === undefined ? null : S.name(pin), by: pin === undefined ? "engine" : "musician", remain: pin === undefined ? 0 : 1,
                       why: pin === undefined ? "no upper voice goes with what the musician fixed" : "fixed by the musician", ...(pin === undefined ? {} : { warning: `${broken(t)}no upper voice goes with it` }),
                       alternatives: pin === undefined ? [] : [{ id: S.name(pin), label: S.name(pin), topos: tid, cost: 0, claims: [] }], refused: [] };
      const before = U.slice(0, t), alternatives = [], refused = [];
      // (where a note is fixed, what the rules alone would allow is still said)
      for (const x of (pin === undefined ? F : S).fan(before)) {
        const one = { id: x.name, label: x.name, topos: tid };
        if (x.reason) refused.push({ ...one, claims: [claim(S.why(before, t, x.note).id, { refused: true }, x.reason, at)] });
        else if (x.futures === 0n && x.note !== pin) refused.push({ ...one, claims: [claim("futures", { refused: true }, "nothing can follow it to the end", at)] });
        else {
          const parts = Object.entries(S.costParts(before, x.note)).filter(([, c]) => c);
          alternatives.push({ ...one, futures: String(x.futures), cost: parts.reduce((a, [, c]) => a + c, 0), claims: parts.map(([id, cost]) => claim(id, { cost }, WORDS[id] || id, at)) });
        }
      }
      let warning;
      if (pin !== undefined && !alternatives.some((a) => a.id === S.name(pin))) {
        const i = refused.findIndex((r) => r.id === S.name(pin)), [r] = refused.splice(i, 1);
        warning = `${r.claims[0].rule}: ${r.claims[0].why}`;
        alternatives.push({ ...r, cost: 0 });
      }
      alternatives.sort((a, b) => a.cost - b.cost);
      return { step: "upper", place, chosen: S.name(U[t]), by: pin === undefined ? "engine" : "musician", remain: alternatives.length, ...(warning ? { warning } : {}),
               why: pin !== undefined ? "fixed by the musician" : seed === null ? "the least cost with a way on to the end" : "drawn, the cheaper the likelier", alternatives, refused };
    });
    return [first, ...upper];
  };
  return { id: "partimento", title: "Partimento · an upper voice over a bass", given: `a bass, in ${key.tonic} ${key.mode || "major"}: ${facts.bass}`, moment: null, pins: true, topoi, run };
}

/** What partimento.mjs (schemata) and rules.mjs (overBass) write themselves for a schema, for the tests to compare. */
export function writtenBy(schema, seed = null, key = (P.PROTOTYPES[schema] || {}).key || { tonic: "C" }) {
  const o = () => (seed === null ? { temp: 0 } : { r: rng(seed) });
  const S = P.schemata({ schema, key }), N = R.overBass({ bass: S.bass, phase: P.SCHEMATA[schema].phase ?? 0, key });
  return { cac: S.engine(o()).map((c) => N.key.name(codeDegree(c), codeAlter(c))), rules: N.engine(o()).map(N.name) };
}
export const SCHEMATA = P.SCHEMATA;
