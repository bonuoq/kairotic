// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 83 · plan: the time of execution (discussion #614). A plan is EDN: states, and in each the
// transitions that leave it — what a phase of an exercise (Study 81) and a strategy of the duet (Study 80) both are.
//
//   {:plan/id :answer/duet
//    :initial :duet
//    :judges {:ear {:file "../78-listen/listen.edn"}}            ; what turns notes into events (Study 78, a rubric…)
//    :states {:duet {:choose {:seed 7 :repeat false :otherwise :silence :delay 0.4}
//                    :on [{:id :ground :when {:event :ear/key-change} :do {:engine :ison …} :weight 5 :why "…"} …]}}}
//
// The four things #614's comparison left to settle, settled here:
//  1. Events are maps with a namespaced :event — :ear/phrase-end, :ear/key-change (Study 78), :phase/start,
//     :phase/end, :rubric/judged (Study 81), :time/after (a state's clock, below).
//  2. A transition is a map in a vector: {:id :when :to :do :priority :weight :repeat :why}. :when tests the fields of
//     an event with Study 80's syntax (a value, nil, :any, [:< x] [:<= x] [:> x] [:>= x] [:between a b] [:in a b …],
//     a map into a map). With :to it leaves the state (an exercise's phases); without it, it stays and does what :do
//     says (the duet's strategies).
//  3. Which of the transitions that hold is taken is the state's :choose. Without it, the first in the vector
//     (statecharts). With it, Study 80's chooser: the highest :priority, a seeded draw by :weight, never the same
//     twice in a row unless :repeat, else :otherwise.
//  4. Events that come at one moment are one step: the transitions are tested on all of them together, and one is
//     taken (a phrase's end and the key change it told give one answer, not two).
//
// Pure: no clock, no page. The host steps it (step(events, t)) and asks it for the time that has passed (at(t)); it
// answers with the transition taken, the state it is in and the actions to do, and the host does them (an engine
// plays, a judge listens).

import { holds } from "../../80-answer/kairotic/choose.mjs";

/** A seeded random (mulberry32), as Study 80's: the same seed, the same draws. */
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const PLAN_KEYS = ["plan/id", "title", "about", "initial", "sources", "judges", "views", "states", "tests"];
const STATE_KEYS = ["on", "choose", "show", "run", "final", "phase", "seconds", "ask", "tempo", "count-in", "transpose", "why"];
const TR_KEYS = ["id", "when", "to", "do", "priority", "weight", "repeat", "why"];
const CHOOSE_KEYS = ["seed", "repeat", "otherwise", "delay"];

/** What is wrong with a plan, as sentences (none: it can run). */
export function problems(plan) {
  const out = [], bad = (s) => out.push(s);
  if (!plan || typeof plan !== "object") return ["a plan is a map"];
  for (const k of Object.keys(plan)) if (!PLAN_KEYS.includes(k)) bad(`an unknown key :${k}`);
  const S = plan.states || {};
  if (!Object.keys(S).length) bad("no :states");
  if (!S[plan.initial]) bad(`:initial :${plan.initial} is not one of the :states`);
  for (const [name, st] of Object.entries(S)) {
    for (const k of Object.keys(st || {})) if (!STATE_KEYS.includes(k)) bad(`state :${name}: an unknown key :${k}`);
    if (st.on !== undefined && !Array.isArray(st.on)) bad(`state :${name}: :on is a vector of transitions`);
    for (const k of Object.keys(st.choose || {})) if (!CHOOSE_KEYS.includes(k)) bad(`state :${name}: :choose: an unknown :${k} (${CHOOSE_KEYS.map((x) => ":" + x).join(" ")})`);
    const ids = new Set();
    (st.on || []).forEach((tr, i) => {
      const at = `state :${name}, transition ${tr.id ? ":" + tr.id : i}`;
      for (const k of Object.keys(tr)) if (!TR_KEYS.includes(k)) bad(`${at}: an unknown key :${k}`);
      if (!tr.when || typeof tr.when !== "object") bad(`${at}: no :when`);
      else if (typeof tr.when.event !== "string") bad(`${at}: its :when tests no :event`);
      else if (!tr.when.event.includes("/")) bad(`${at}: the event :${tr.when.event} has no namespace (:ear/phrase-end, :rubric/judged, :time/after…)`);
      if (tr.to !== undefined && !S[tr.to]) bad(`${at}: :to :${tr.to} is not one of the :states`);
      if (tr.to === undefined && !tr.do) bad(`${at}: neither :to nor :do: it would do nothing`);
      if (tr.id) { if (ids.has(tr.id)) bad(`${at}: the same :id twice in a state`); ids.add(tr.id); }
    });
    if (st.final && (st.on || []).some((t) => t.to)) bad(`state :${name}: a :final state is not left`);
  }
  return out;
}

/** A plan running. opts: {t} the time it starts at. step(events, t) — the events of one moment, tested together —
 *  and at(t) — the time passing, for a state's :time/after — each → {state, from, taken (the transition's :id, or
 *  "otherwise", or null), to, event (the one it held of), actions [{…:do, id, why, t}], candidates [ids]}. */
export function machine(plan, { t = 0 } = {}) {
  const S = plan.states;
  let state = plan.initial, entered = t;
  const lastOf = {}, rngs = {}, timed = new Set(), log = [{ event: "plan/enter", state, t }];
  const random = (name) => rngs[name] || (rngs[name] = rng((S[name].choose && S[name].choose.seed) ?? 1));

  function pick(name, events) {
    const st = S[name], C = st.choose;
    const holding = [];
    for (const tr of st.on || []) {
      const e = events.find((ev) => holds(tr.when, ev));
      if (e) holding.push({ tr, e });
    }
    if (!C) return { pick: holding[0] || null, candidates: holding.map((c) => c.tr.id) };
    // Study 80's chooser, kept to the letter: no repeat, the top priority, a draw by weight, else :otherwise
    let cs = holding.filter((c) => !(c.tr.id === lastOf[name] && !(c.tr.repeat ?? C.repeat)));
    const top = Math.max(...cs.map((c) => c.tr.priority ?? 0));
    cs = cs.filter((c) => (c.tr.priority ?? 0) === top);
    let p = null;
    if (cs.length) {
      const total = cs.reduce((a, c) => a + (c.tr.weight ?? 1), 0);
      let r = random(name)() * total;
      p = cs.find((c) => (r -= c.tr.weight ?? 1) < 0) || cs[cs.length - 1];
    }
    if (!p && C.otherwise) p = { tr: { id: "otherwise", do: { engine: C.otherwise }, why: "no transition holds" }, e: events[0] };
    lastOf[name] = p ? p.tr.id : null;
    return { pick: p, candidates: cs.map((c) => c.tr.id) };
  }

  function step(events, now = entered) {
    const from = state, st = S[from];
    if (!events.length || st.final) return { state, from, taken: null, to: null, event: null, actions: [], candidates: [] };
    const { pick: p, candidates } = pick(from, events);
    const res = { state, from, taken: null, to: null, event: null, actions: [], candidates };
    if (!p) return res;
    const delay = (st.choose && st.choose.delay) || 0;
    res.taken = p.tr.id ?? null; res.event = p.e;
    if (p.tr.do) res.actions.push({ ...p.tr.do, id: p.tr.id, why: p.tr.why || "", t: Math.round((now + delay) * 1000) / 1000 });
    if (p.tr.to !== undefined) {
      state = p.tr.to; entered = now; timed.clear();
      res.to = state;
      log.push({ event: "plan/enter", state, t: now });
    }
    res.state = state;
    log.push({ event: "plan/step", from, taken: res.taken, to: res.to, t: now });
    return res;
  }

  /** The time passing: a :time/after event for each wait of this state's transitions that is over (each once). */
  function at(now) {
    const waits = [...new Set((S[state].on || []).filter((tr) => tr.when && tr.when.event === "time/after").map((tr) => tr.when.seconds))]
      .filter((s) => now - entered >= s - 1e-9 && !timed.has(s)).sort((a, b) => a - b);
    for (const s of waits) timed.add(s);
    return waits.length ? step(waits.map((s) => ({ event: "time/after", seconds: s })), now) : step([], now);
  }

  return { step, at, get state() { return state; }, get entered() { return entered; }, log, plan };
}

// ── the files of Studies 80 and 81, as plans (#614: "an exercise translates mechanically") ──

/** Study 80's strategies.edn as a plan: one state, never left; each strategy a transition without :to. */
export function fromStrategies(file, { id = "answer/duet", listen = "../78-listen/listen.edn" } = {}) {
  const keep = (s) => Object.fromEntries(TR_KEYS.filter((k) => s[k] !== undefined).map((k) => [k, s[k]]));
  return { "plan/id": id, initial: "duet", judges: { ear: { file: listen } },
           states: { duet: { choose: { ...(file.chooser || {}) }, on: (file.strategies || []).map(keep) } } };
}

/** Study 81's exercise as a plan: a state a phase, in order; a read phase left when its seconds are over, a play phase
 *  when the rubric has judged it; then :done. The phase's own data (what it shows, its tempo, what it transposes)
 *  stays in its state. */
export function fromExercise(ex) {
  const names = [], count = {};
  for (const p of ex.phases) { count[p.phase] = (count[p.phase] || 0) + 1; names.push(count[p.phase] === 1 ? p.phase : `${p.phase}-${count[p.phase]}`); }
  const states = {};
  ex.phases.forEach((p, i) => {
    const next = names[i + 1] || "done", { phase, ...data } = p;
    const when = phase === "read" ? { event: "time/after", seconds: p.seconds } : { event: "rubric/judged" };
    states[names[i]] = { phase, ...data, run: phase === "play" ? ["rubric"] : undefined, on: [{ when, to: next }] };
    if (states[names[i]].run === undefined) delete states[names[i]].run;
  });
  states.done = { final: true };
  return { "plan/id": ex.id, initial: names[0], sources: { exercise: ex.id }, judges: { rubric: { exercise: ex.id } },
           views: ex.views, states };
}

/** A value with its keys sorted, to compare two plans whatever order their maps were written in. */
export function canon(v) {
  if (Array.isArray(v)) return v.map(canon);
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => [k, canon(v[k])]));
  return v;
}
