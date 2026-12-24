// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 91 · topoi: one contract for the systems that propose music (discussions #353, #731, #650). What is
// shared is what a system says and how it says it, not how it searches: Study 89's chorale cadences and Study 80's live
// answers keep their engines, and are read here in one form.
//
//   a topos   a learnt mould, as data (EDN):
//               {:id :family :holes [names] :when {field test} :asks [{:step :why}] :elaborations [ids]
//                :source {:book :ref} | {:hand "…"} | {:corpus "…"} :why "…"}   and, beside them, its domain's own keys
//             :when is read by Study 80's holds (choose.mjs): a value, nil, :any, [:in a b], [:< x] …
//   a claim   a judgement (#650, the shape mt/prosody-claims writes):
//               {:claim :rule :by :at :why} and what it does: :refused true, :cost x (it pushes away) or :odds x (it draws)
//   an entry  one decision of a trace, whatever the system:
//               {:step :place {:id :label} :chosen id|nil :by :engine|:musician :why :remain n
//                :warning why what the musician fixed was not kept (only then)
//                :alternatives [{:id :label :topos :claims [claim …] :cost|:odds :futures n}] :refused [the same]}
//   a system  {:id :title :given :moment :topoi [topos …] :run (opts → [entry …])}, opts {off [topos id], pins {place id}, seed, odds {topos id n}}
//
// Pure: no page, no sound.
import { holds, test } from "../../80-answer/kairotic/choose.mjs";

const COMMON = ["id", "family", "holes", "when", "asks", "elaborations", "source", "why"];
const say = (v) => v === null || v === undefined ? "nothing" : Array.isArray(v) ? `[${v.map(say).join(" ")}]` : typeof v === "object" ? JSON.stringify(v) : String(v);
const isMap = (x) => !!x && typeof x === "object" && !Array.isArray(x);

/** A test in words: ["<", 4] → "under 4". */
export function testWords(t) {
  if (t === null) return "nothing";
  if (t === "any") return "anything";
  if (!Array.isArray(t)) return say(t);
  const [op, ...a] = t;
  return op === "<" ? `under ${a[0]}` : op === "<=" ? `${a[0]} at most` : op === ">" ? `over ${a[0]}` : op === ">=" ? `${a[0]} at least`
    : op === "between" ? `between ${a[0]} and ${a[1]}` : op === "in" ? a.map(say).join(" or ") : say(t);
}

/** What is wrong with some topoi, as sentences ([] when nothing is). */
export function problems(topoi) {
  const out = [], seen = new Set();
  if (!Array.isArray(topoi)) return ["the topoi are a vector"];
  topoi.forEach((t, i) => {
    const name = t && t.id ? `:${t.id}` : `topos ${i}`;
    if (!isMap(t)) return out.push(`${name} is a map`);
    for (const k of ["id", "family", "why"]) if (typeof t[k] !== "string" || !t[k]) out.push(`${name} has no :${k}`);
    if (seen.has(t.id)) out.push(`${name} is written twice`);
    seen.add(t.id);
    if (!isMap(t.source) || !Object.keys(t.source).length) out.push(`${name} has no :source (where it was learnt)`);
    for (const k of ["holes", "asks", "elaborations"]) if (t[k] !== undefined && !Array.isArray(t[k])) out.push(`${name}: :${k} is a vector`);
    for (const a of Array.isArray(t.asks) ? t.asks : []) if (!isMap(a) || !a.step || !(a.rule || a.why)) out.push(`${name}: what it :asks names a :step, and a :rule or a :why`);
    if (t.when !== undefined && !isMap(t.when)) out.push(`${name}: :when is a map`);
    else try { check(t.when || {}); } catch (e) { out.push(`${name}: :when: ${e.message}`); }
  });
  return out;
}
// (an unknown test throws only when it meets a value: each is tried on one)
function check(when) { for (const t of Object.values(when)) if (isMap(t)) check(t); else test(t, 0); }

/** The keys of a topos that belong to its domain, not to the contract. */
export const ownKeys = (t) => Object.keys(t).filter((k) => !COMMON.includes(k));

/** The topoi that hold of some facts, in their order. */
export const matching = (topoi, facts) => topoi.filter((t) => holds(t.when, facts));

/** Why a :when does not hold of some facts, in words, a reason for each field that fails ([] when it holds). */
export function whyNot(when, facts) {
  return Object.entries(when || {}).flatMap(([k, t]) => {
    const v = facts ? facts[k] : undefined;
    if (test(t, v)) return [];
    if (isMap(t) && isMap(v)) return whyNot(t, v).map((w) => `${k}: ${w}`);
    return [`${k} is ${say(v)}, not ${isMap(t) ? say(t) : testWords(t)}`];
  });
}

/** What is wrong with a claim, as sentences. */
export function claimProblems(c) {
  const out = [];
  if (!isMap(c)) return ["a claim is a map"];
  for (const k of ["claim", "rule", "by", "why"]) if (typeof c[k] !== "string" || !c[k]) out.push(`a claim has no :${k}`);
  if (c.at === undefined) out.push("a claim has no :at");
  const does = ["refused", "cost", "odds"].filter((k) => c[k] !== undefined);
  if (does.length !== 1) out.push(`a claim does one thing, :refused, :cost or :odds (${does.length ? does.join(", ") : "none"})`);
  return out;
}

/** What is wrong with a trace, as sentences: every entry whole, every refusal with its why, what was chosen among what was left. */
export function traceProblems(trace) {
  const out = [];
  trace.forEach((e, i) => {
    const at = `entry ${i}`;
    for (const k of ["step", "place", "by"]) if (!e[k]) out.push(`${at} has no :${k}`);
    if (e.remain !== e.alternatives.length) out.push(`${at}: :remain ${e.remain}, but ${e.alternatives.length} alternatives`);
    if (e.chosen !== null && !e.alternatives.some((a) => a.id === e.chosen)) out.push(`${at}: ${e.chosen} chosen, not among the alternatives`);
    for (const a of [...e.alternatives, ...e.refused]) for (const c of a.claims) for (const p of claimProblems(c)) out.push(`${at}, ${a.id}: ${p}`);
    for (const a of e.refused) if (!a.claims.some((c) => c.refused)) out.push(`${at}: ${a.id} refused, no claim says why`);
  });
  return [...new Set(out)];
}

/** What every system promises, tried on this one: [{id, says, kept: true|false|null, why}] (null: not tried, or it does not apply). */
export function promises(system, opts = {}) {
  const base = system.run(opts), out = [];
  const add = (id, says, kept, why) => out.push({ id, says, kept, why });
  // 1. a pin on a refused alternative stays
  // (a rule broken, not a mould whose :when does not hold: that one is not there to be fixed)
  const broken = (a) => a.claims.some((c) => c.refused && !/\/when$/.test(c.rule)), i = base.findIndex((e) => e.refused.some(broken));
  if (!system.pins) add("pin", "What the musician fixes stays, with a warning if a rule refuses it", null, "nothing can be fixed in this system yet");
  else if (i < 0) add("pin", "What the musician fixes stays, with a warning if a rule refuses it", null, "nothing is refused here");
  else {
    const id = base[i].refused.find(broken).id, e = system.run({ ...opts, pins: { [i]: id } })[i];
    add("pin", "What the musician fixes stays, with a warning if a rule refuses it", e.chosen === id && e.by === "musician" && !!e.warning,
      e.chosen === id ? `${id} stayed, ${e.warning ? `with its warning (${e.warning})` : "but nothing says which rule it breaks"}` : `${id}, fixed, was refused${e.warning ? ` and the trace says so (${e.warning})` : ""}; the engine chose ${e.chosen}${e.warning ? "" : " and said nothing"}`);
  }
  // 2. alternatives, and how many
  const many = base.filter((e) => e.remain > 1).length;
  add("possible", "Never one result alone: the alternatives, and how many are left", base.every((e) => typeof e.remain === "number"), `${many} of ${base.length} places have more than one`);
  // 3. every judgement with its why; a topos switched off is not used
  const bad = traceProblems(base), used = base.map((e) => (e.alternatives.find((a) => a.id === e.chosen) || {}).topos).find((t) => t && system.topoi.some((x) => x.id === t));
  const left = used ? system.run({ ...opts, off: [...(opts.off || []), used] }).filter((e) => e.alternatives.some((a) => a.topos === used)).length : 0;
  add("why", "Everything has its why, and can be switched off", !bad.length && !left, bad[0] || (used ? `:${used} switched off: nowhere used` : "nothing chosen"));
  // 4. the same seed
  add("seed", "The same seed gives the same", JSON.stringify(system.run(opts)) === JSON.stringify(base), "run twice");
  // 5. a proposal is a ghost until it is kept
  add("ghost", "A proposal is a ghost until it is kept", null, "a study writes no history");
  // 6. a pin redoes the rest of its step
  if (!system.pins || base.length < 2) add("redo", "Fixing one place redoes the rest of its step", null, system.pins ? "one place only" : "nothing can be fixed in this system yet");
  else {
    // (a later place of a step fixed to what its first one chose, or, if none can be, the last one with a choice: do the
    // judgements before it, in its step, change?)
    const head = (k) => base.findIndex((e) => e.step === base[k].step), can = (k) => head(k) < k;
    const same = base.findLastIndex((e, k) => can(k) && e.remain > 1 && e.alternatives.some((a) => a.id === base[head(k)].chosen));
    const n = same > 0 ? same : base.findLastIndex((e, k) => can(k) && e.remain > 1), last = n > 0 ? base[n].alternatives : [], h = n > 0 ? head(n) : 0;
    const to = last.find((a) => a.id === base[h].chosen && a.id !== base[n].chosen) || last.find((a) => a.id !== base[n].chosen) || (same > 0 ? last.find((a) => a.id === base[h].chosen) : undefined);
    if (!to) add("redo", "Fixing one place redoes the rest of its step", null, "no place after the first of its step has more than one alternative");
    else {
      const t = system.run({ ...opts, pins: { [n]: to.id } }), moved = t.slice(h, n).some((x, k) => JSON.stringify(x) !== JSON.stringify(base[h + k]));
      add("redo", "Fixing one place redoes the rest of its step", moved, moved ? `place ${base[n].place.label} fixed: those before it are judged again` : `place ${base[n].place.label} fixed: those before it stay as they were`);
    }
  }
  return out;
}

/** An entry as a view needs it: the first n alternatives (the chosen one among them), and the refusals grouped by
 *  topos and rule, each with how many it refused and one of them as an example. */
export function digest(entry, n = 8) {
  const shown = entry.alternatives.slice(0, n), pick = entry.alternatives.find((a) => a.id === entry.chosen);
  if (pick && !shown.includes(pick)) shown.push(pick);
  const by = new Map();
  for (const a of entry.refused) {
    const c = a.claims.find((x) => x.refused), k = `${a.topos}|${c.rule}`;
    if (by.has(k)) by.get(k).n++; else by.set(k, { id: a.id, topos: a.topos, rule: c.rule, n: 1, label: a.label, why: c.why });
  }
  const left = {};
  for (const a of entry.alternatives) if (a.topos) left[a.topos] = (left[a.topos] || 0) + 1;
  return { ...entry, alternatives: shown, refused: [...by.values()].sort((a, b) => b.n - a.n), refusedN: entry.refused.length, left };
}
