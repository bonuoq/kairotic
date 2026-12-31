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
//     (statecharts). With it, Study 80's chooser itself (choose.mjs, not a copy): the highest :priority, a seeded
//     draw by :weight, never the same twice in a row unless :repeat, else :otherwise.
//  4. Events that come at one moment are one step, rank by rank (dsim's ranks, below): the transitions are tested
//     on all the events of a rank together, and one is taken in each region (a phrase's end and the key change it
//     told give one answer, not two); the next rank meets the states the first left.
//
// From dsim.cljc (#614, the first reference of Kairotic), its model, not its code — a plan stays EDN:
//  - ranks: an event's :rank orders what comes at one moment;
//  - paths: states inside states (:initial :states) and regions side by side (:regions), one map of state; a
//    transition is looked for from the inside out, its :to a name (the nearest) or a path; a compound state whose
//    leaf is :final, or a parallel one all of whose regions are, is done (:plan/done);
//  - historic: the inputs of a run are kept, and fork(k) runs it again up to any of them, to branch from there.
//
// From ossia score and Study 1's `transicion 30..60s` (Study 90, the layer of form of #284): a transition may have a
// **window** [min max] in seconds from when its state was entered. Before min its :when does not count (the event
// is kept as early: plan/early); between min and max it is taken when its :when holds (kairos); at max it is taken
// anyway (chronos: a :time/window event). Without :when, a window is a span of fixed or open length. A :user/go
// event with the state's path (and the transition's :id or index, or none: the first) takes a transition by hand,
// window or not: the musician decides; a transition with `:by :hand` is taken only so, and needs no :when. If it has
// one, its :when says when it is **offered** (Study 98, a notebook's ways on): never taken by it, only put forward, with
// the event it held of, until the state is left or the same kind of event says otherwise. jump(path) enters any state
// at once, outside the plan's order.
//
// Pure: no clock, no page. The host steps it (step(events, t)) and asks it for the time that has passed (at(t)); it
// answers with the transition taken, the state it is in and the actions to do, and the host does them (an engine
// plays, a judge listens).

import { holds, chooser } from "../../80-answer/kairotic/choose.mjs";

const PLAN_KEYS = ["plan/id", "title", "about", "initial", "sources", "judges", "views", "states", "tests", "limits"];
// (:enter, :exit and a flow's :at are the host's: what a state does to the lines it governs, Study 90;
// :title, :text, :lines, :boxes, :topic, :puts, :sets, :figure and :tune too: what a page of a notebook says, what it is about and what it can
// write there; :limits, its numbers. Study 98)
const STATE_KEYS = ["on", "choose", "show", "run", "final", "phase", "seconds", "ask", "tempo", "count-in", "transpose", "why",
                    "initial", "states", "regions", "flows", "enter", "exit",
                    "title", "text", "lines", "hear", "boxes", "topic", "puts", "sets", "figure", "tune"];
const FLOW_KEYS = ["seconds", "from", "to", "every", "why", "at"];
const TR_KEYS = ["id", "when", "to", "do", "priority", "weight", "repeat", "why", "max", "window", "by"];
const CHOOSE_KEYS = ["seed", "repeat", "otherwise", "delay"];

// ── paths: where a state is (dsim's paths, #614) ──
//
// A state may hold states of its own (:initial and :states: a compound state, as in statecharts) or regions that run
// side by side (:regions {:name {:initial … :states …}}: a parallel state, each region one chart). A state's path is
// the names from the top down, a region's name between a parallel state and its own states:
//   [:exercise :play-2]   [:ensemble :strings :playing]
// Written as a key, a path is its names joined by "/" ("ensemble/strings/playing"); a flat plan's paths are its names.

const key = (path) => path.join("/");
/** The chart (a map with :initial and :states) a prefix of a path names: [] the plan; [... :s] a compound state s;
 *  [... :s :r] the region r of a parallel state s. */
function chartAt(plan, prefix) {
  let chart = plan;
  for (let i = 0; i < prefix.length; i++) {
    const st = chart && chart.states && chart.states[prefix[i]];
    if (!st) return null;
    if (st.states) { chart = st; continue; }
    if (st.regions && i + 1 < prefix.length) { chart = st.regions[prefix[++i]]; continue; }
    return null;
  }
  return chart && chart.states ? chart : null;
}
const stateAt = (plan, path) => { const c = chartAt(plan, path.slice(0, -1)); return c ? c.states[path[path.length - 1]] : undefined; };
/** A state's path and those of the states that hold it, innermost first (the region names are skipped). */
function ancestors(plan, path) {
  const out = [];
  for (let k = path.length; k > 0; k--) if (chartAt(plan, path.slice(0, k - 1))) out.push(path.slice(0, k));
  return out;
}
/** Where a transition's :to goes from the state at `from`: a path written out (a vector), or a name looked for among
 *  the state's siblings, then among those of the states that hold it, outward (the nearest wins). */
export function resolve(plan, from, to) {
  if (Array.isArray(to)) return stateAt(plan, to) ? to : null;
  for (let k = from.length - 1; k >= 0; k--) {
    const c = chartAt(plan, from.slice(0, k));
    if (c && c.states[to]) return [...from.slice(0, k), to];
  }
  return null;
}
/** The leaf paths a state is entered at: itself, or its :initial down, or every region's. */
function entry(plan, path) {
  const st = stateAt(plan, path);
  if (st && st.states) return entry(plan, [...path, st.initial]);
  if (st && st.regions) return Object.keys(st.regions).flatMap((r) => entry(plan, [...path, r, st.regions[r].initial]));
  return [path];
}
/** The leaves a path is entered at when its own outer states are entered too (going into a region of a parallel
 *  state enters the other regions at their :initial). */
function entryDown(plan, top, path) {
  if (path.length <= top.length) return entry(plan, path);
  const head = path.slice(0, top.length + 1), st = stateAt(plan, head);
  if (st && st.regions && path.length > head.length) {
    const region = path[head.length];
    return Object.keys(st.regions).flatMap((r) => r === region ? entryDown(plan, [...head, r], path) : entry(plan, [...head, r, st.regions[r].initial]));
  }
  if (st && st.states && path.length > head.length) return entryDown(plan, head, path);
  return entry(plan, head);
}
const prefixOf = (a, b) => a.length <= b.length && a.every((x, i) => x === b[i]);
/** Every state of a plan, as [path, state], the outer before the inner. */
export function allStates(plan, prefix = [], chart = plan) {
  const out = [];
  for (const [n, st] of Object.entries((chart && chart.states) || {})) {
    const p = [...prefix, n];
    out.push([p, st || {}]);
    if (st && st.states) out.push(...allStates(plan, p, st));
    if (st && st.regions) for (const [r, c] of Object.entries(st.regions)) out.push(...allStates(plan, [...p, r], c));
  }
  return out;
}

/** What is wrong with a plan, as sentences (none: it can run). */
export function problems(plan) {
  const out = [], bad = (s) => out.push(s);
  if (!plan || typeof plan !== "object") return ["a plan is a map"];
  for (const k of Object.keys(plan)) if (!PLAN_KEYS.includes(k)) bad(`an unknown key :${k}`);
  const S = plan.states || {};
  if (!Object.keys(S).length) bad("no :states");
  if (!S[plan.initial]) bad(`:initial :${plan.initial} is not one of the :states`);
  for (const [path, st] of allStates(plan)) {
    const name = path.join("/");
    for (const k of Object.keys(st || {})) if (!STATE_KEYS.includes(k)) bad(`state :${name}: an unknown key :${k}`);
    if (st.states && st.regions) bad(`state :${name}: :states or :regions, not both`);
    if (st.states && !st.states[st.initial]) bad(`state :${name}: its :initial :${st.initial} is not one of its :states`);
    for (const [r, c] of Object.entries(st.regions || {}))
      if (!c || !c.states || !c.states[c.initial]) bad(`state :${name}, region :${r}: a region is {:initial … :states …}, its :initial one of its states`);
    if (st.on !== undefined && !Array.isArray(st.on)) bad(`state :${name}: :on is a vector of transitions`);
    for (const k of Object.keys(st.choose || {})) if (!CHOOSE_KEYS.includes(k)) bad(`state :${name}: :choose: an unknown :${k} (${CHOOSE_KEYS.map((x) => ":" + x).join(" ")})`);
    const ids = new Set();
    (Array.isArray(st.on) ? st.on : []).forEach((tr, i) => {
      const at = `state :${name}, transition ${tr.id ? ":" + tr.id : i}`;
      for (const k of Object.keys(tr)) if (!TR_KEYS.includes(k)) bad(`${at}: an unknown key :${k}`);
      const w = tr.window;
      if (w !== undefined && !(Array.isArray(w) && w.length === 2 && typeof w[0] === "number" && w[0] >= 0 &&
                               (w[1] === null || (typeof w[1] === "number" && w[1] >= w[0]))))
        bad(`${at}: :window is [min max], seconds from when the state was entered (max nil: open), min ≤ max`);
      else if (tr.by !== undefined && tr.by !== "hand") bad(`${at}: :by is :hand (taken only by hand), or left out`);
      else if (tr.by === "hand") { /* by hand: nothing else takes it */ }
      else if (w !== undefined && !tr.when && w[1] === null) bad(`${at}: a :window with no :when needs a max, or :by :hand`);
      if (tr.by === "hand") { if (tr.when !== undefined && typeof tr.when !== "object") bad(`${at}: :when is a map`); }
      else if (w === undefined && (!tr.when || typeof tr.when !== "object")) bad(`${at}: no :when (or :by :hand)`);
      else if (!tr.when) { /* a span: its window says when */ }
      else if (typeof tr.when !== "object") bad(`${at}: :when is a map`);
      else if (typeof tr.when.event !== "string") bad(`${at}: its :when tests no :event`);
      else if (!tr.when.event.includes("/")) bad(`${at}: the event :${tr.when.event} has no namespace (:ear/phrase-end, :rubric/judged, :time/after…)`);
      if (tr.to !== undefined && !resolve(plan, path, tr.to)) bad(`${at}: :to :${[].concat(tr.to).join("/")} is not one of the :states`);
      if (tr.to === undefined && !tr.do) bad(`${at}: neither :to nor :do: it would do nothing`);
      if (tr.id) { if (ids.has(tr.id)) bad(`${at}: the same :id twice in a state`); ids.add(tr.id); }
      if (tr.max !== undefined && !(Number.isInteger(tr.max) && tr.max > 0)) bad(`${at}: :max is how many times it may be taken, a whole number over 0`);
    });
    if (st.final && (st.on || []).some((t) => t.to)) bad(`state :${name}: a :final state is not left`);
    for (const [f, d] of Object.entries(st.flows || {})) {
      for (const k of Object.keys(d || {})) if (!FLOW_KEYS.includes(k)) bad(`state :${name}, flow :${f}: an unknown key :${k} (${FLOW_KEYS.map((x) => ":" + x).join(" ")})`);
      if (d.seconds !== undefined && !(d.seconds > 0)) bad(`state :${name}, flow :${f}: :seconds is a time over 0 (none: it flows until it is ended)`);
      if (d.every !== undefined && !(d.every > 0)) bad(`state :${name}, flow :${f}: :every is a time over 0`);
      for (const k of ["from", "to"]) if (d[k] !== undefined && typeof d[k] !== "number") bad(`state :${name}, flow :${f}: :${k} is a number`);
    }
  }
  return out;
}

/** A flow's place at `now`: p from 0 to 1 over its :seconds (null if it has none: infinite), and its value, :from
 *  → :to along p (none given: p itself; infinite: the seconds it has run). */
function value(f, now) {
  const el = Math.max(0, now - f.start), d = f.def;
  if (d.seconds === undefined) return { p: null, value: d.from !== undefined ? d.from : el };
  const p = Math.min(1, el / d.seconds), a = d.from ?? 0, b = d.to ?? 1;
  return { p, value: d.from === undefined && d.to === undefined ? p : a + (b - a) * p };
}

// ── ranks: the order of what comes at one moment (dsim's ranks, #614) ──
//
// An event may say its :rank, the levels after its time: a number or a vector of them, compared level by level,
// lowest first; none is 0. The events of a moment are taken rank by rank: those of one rank are tested together (a
// phrase's end and the key change it told give one answer, not two), and the next rank meets the states the first
// left — a judge's verdict (rank 0) before what reacts to the phase's end (rank 1).
const rankOf = (e) => [].concat(e && e.rank !== undefined ? e.rank : 0);
const cmpRank = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
/** A moment's events in ranks: [[events of the lowest rank], …]. */
export function byRank(events) {
  const groups = [];
  for (const e of [...events].sort((a, b) => cmpRank(rankOf(a), rankOf(b)))) {
    const last = groups[groups.length - 1];
    if (last && !cmpRank(rankOf(last[0]), rankOf(e))) last.push(e); else groups.push([e]);
  }
  return groups;
}

/** A plan running. opts: {t} the time it starts at. step(events, t) — the events of one moment, rank by rank — and
 *  at(t) — the time passing, for a state's :time/after — each → {state, from, taken (the transition's :id, or
 *  "otherwise", or null), to, event (the one it held of), actions [{…:do, id, why, t}], candidates [ids], steps (one
 *  for each transition taken, with its paths)}. Its leaves (`leaves`, paths) are the states it is in: one, or one for
 *  each region running. `state` is the first leaf's name (a flat plan's state). The inputs it was given are kept
 *  (`inputs`), and fork(k) is the same plan run again from its start with the first k of them: a branch from any step
 *  (dsim's historic: the same seed, the same draws). */
export function machine(plan, { t = 0 } = {}) {
  const t0 = t;
  let leaves = entry(plan, [plan.initial]);
  const entered = new Map(), choosers = {}, timed = new Map(), inputs = [], log = [];
  // flows (dsim's flows, #614): what is alive in a state while it is in it — a state's :flows start when it is entered
  // and stop when it is left; a finite one (:seconds) ends by itself, an infinite one when end(name) says so
  const running = new Map(); // "path#name" → {path, name, def, start, ended, sampled}
  const takenCount = new Map(); // "path#transition" → how many times taken (for :max)
  const enterAll = (paths, now) => { for (const p of paths) for (const a of ancestors(plan, p)) if (!entered.has(key(a))) {
    entered.set(key(a), now); timed.set(key(a), new Set());
    for (const [n, d] of Object.entries(stateAt(plan, a).flows || {})) running.set(key(a) + "#" + n, { path: key(a), name: n, def: d || {}, start: now, ended: false, sampled: 0 });
  } };
  enterAll(leaves, t);
  for (const l of leaves) log.push({ event: "plan/enter", state: key(l), t });
  const chooserOf = (path) => { const k = key(path), st = stateAt(plan, path); return choosers[k] || (choosers[k] = chooser({ chooser: st.choose, strategies: (st.on || []).filter((tr) => tr.by !== "hand") })); };

  let early = []; // the events a window's min kept from counting, in this call
  // what is offered (a transition :by :hand whose :when has held): "path#transition" → {state, tr, event, t}. An event
  // offers anew what its kind had offered: after a right answer, what a wrong one offered is no longer there
  const offered = new Map();
  let fresh = [];
  function offer(path, events, now) {
    const here = key(path), since = entered.has(here) ? entered.get(here) : now, on = stateAt(plan, path).on || [];
    if (!on.some((tr) => tr.by === "hand" && tr.when)) return;
    for (const [k, o] of [...offered]) if (o.state === here && events.some((e) => e.event === o.event.event)) offered.delete(k);
    on.forEach((tr, i) => {
      if (tr.by !== "hand" || !tr.when) return;
      const tid = tr.id ?? i, w = tr.window;
      if (tr.max !== undefined && (takenCount.get(here + "#" + tid) || 0) >= tr.max) return;
      if (w && (now - since < w[0] - 1e-9 || (w[1] !== null && now - since > w[1] + 1e-9))) return;
      const e = events.find((ev) => holds(tr.when, ev));
      if (e) { const o = { state: here, tr: tid, to: tr.to ?? null, event: e, why: tr.why || "", t: now }; offered.set(here + "#" + tid, o); fresh.push(o); }
    });
  }
  function pick(path, events, now) {
    const st = stateAt(plan, path);
    if (st.choose) {
      const go = events.find((ev) => ev.event === "user/go" && ev.state === key(path));
      const i = go ? (st.on || []).findIndex((tr, i) => tr.by === "hand" && (go.tr === undefined || go.tr === (tr.id ?? i))) : -1;
      if (i >= 0) { const c = key(path) + "#" + (st.on[i].id ?? i); takenCount.set(c, (takenCount.get(c) || 0) + 1); return { pick: { tr: st.on[i], e: go, i }, candidates: [st.on[i].id] }; }
      const r = chooserOf(path).choose(events);
      return { pick: r && { tr: r.strategy, e: r.event }, candidates: r ? r.candidates : [] };
    }
    // without :choose, the first transition in the vector that holds of one of the events (statecharts); one with
    // :max, only while it has been taken fewer times than that in this run (dsim's replay with a limit)
    const holding = [], here = key(path), since = entered.has(here) ? entered.get(here) : now;
    (st.on || []).forEach((tr, i) => {
      if (tr.max !== undefined && (takenCount.get(key(path) + "#" + (tr.id ?? i)) || 0) >= tr.max) return;
      const tid = tr.id ?? i, w = tr.window, soon = !!w && now - since < w[0] - 1e-9;
      // by hand (:user/go, window or not), at the window's max (:time/window), or its :when once the window is open
      // (one that is only by hand is never taken by its :when, nor by its window: offer() puts it forward)
      const own = (ev) => ev.state === here && ((ev.event === "user/go" && (ev.tr === undefined || ev.tr === tid)) ||
                                               (ev.event === "time/window" && ev.tr === tid && tr.by !== "hand"));
      const e = events.find((ev) => own(ev) || (tr.when && tr.by !== "hand" && !soon && holds(tr.when, ev)));
      if (e) holding.push({ tr, e, i });
      else if (soon && tr.when && tr.by !== "hand") for (const ev of events) if (holds(tr.when, ev))
        early.push({ state: here, tr: tid, event: ev.event, t: now, opens: Math.round((since + w[0]) * 1000) / 1000 });
    });
    if (holding[0]) { const c = key(path) + "#" + (holding[0].tr.id ?? holding[0].i); takenCount.set(c, (takenCount.get(c) || 0) + 1); }
    return { pick: holding[0] || null, candidates: holding.map((c) => c.tr.id) };
  }

  /** One rank's events: each leaf, its own transitions first, then those of the states that hold it (outward); a
   *  leaf another region's transition has already left is not tested. */
  function rankStep(events, now) {
    const steps = [];
    for (const k of new Set(leaves.flatMap((l) => ancestors(plan, l).map(key)))) offer(k.split("/"), events, now);
    for (const leaf of [...leaves]) {
      if (!leaves.some((l) => key(l) === key(leaf))) continue;
      for (const src of ancestors(plan, leaf)) {
        const st = stateAt(plan, src);
        if (st.final || !(st.on || []).length) continue;
        const { pick: p, candidates } = pick(src, events, now);
        if (!p) continue;
        const delay = (st.choose && st.choose.delay) || 0;
        const s = { from: src, taken: p.tr.id ?? null, event: p.e, to: null, candidates, actions: [], why: p.tr.why || "" };
        if (p.tr.do) s.actions.push({ ...p.tr.do, id: p.tr.id, why: p.tr.why || "", t: Math.round((now + delay) * 1000) / 1000 });
        if (p.tr.to !== undefined) {
          const target = resolve(plan, src, p.tr.to);
          // the states left: all under the outermost state between the source and the target (their common chart's child)
          let c = 0; while (c < src.length - 1 && c < target.length - 1 && src[c] === target[c]) c++;
          const top = src.slice(0, c + 1);
          for (const k of [...entered.keys()]) if (prefixOf(top, k.split("/"))) { entered.delete(k); timed.delete(k); for (const o of [...offered.keys()]) if (o.startsWith(k + "#")) offered.delete(o); }
          for (const [k, f] of [...running]) if (prefixOf(top, f.path.split("/"))) running.delete(k);
          const kept = leaves.filter((l) => !prefixOf(top, l));
          const into = entryDown(plan, target.slice(0, c), target);
          leaves = [...kept, ...into];
          enterAll(into, now);
          s.to = target; s.entered = into;
          for (const l of into) log.push({ event: "plan/enter", state: key(l), t: now });
        }
        log.push({ event: "plan/step", from: key(src), taken: s.taken, to: s.to ? key(s.to) : null, t: now });
        steps.push(s);
        break;
      }
    }
    // a compound state whose leaf has just become :final, or a parallel state all of whose regions now are, is done:
    // :plan/done (once, when it happens)
    const done = [], fresh = steps.flatMap((s) => s.entered || []);
    for (const l of fresh) if ((stateAt(plan, l) || {}).final) for (const a of ancestors(plan, l).slice(1)) {
      const st = stateAt(plan, a);
      if (st.regions ? Object.keys(st.regions).every((r) => leaves.some((x) => prefixOf([...a, r], x) && stateAt(plan, x).final)) : true) done.push(key(a));
      if (!st.regions) break;
    }
    return { steps, done: [...new Set(done)] };
  }

  function step(events, now = t0) {
    inputs.push({ kind: "step", events, t: now });
    return run(events, now);
  }
  function run(events, now) {
    const from = key(leaves[0]).split("/").pop(), steps = [];
    early = []; fresh = [];
    const queue = byRank(events);
    const doneSeen = new Set();
    while (queue.length) {
      const r = rankStep(queue.shift(), now);
      steps.push(...r.steps);
      const fresh = r.done.filter((d) => !doneSeen.has(d));
      for (const d of fresh) doneSeen.add(d);
      if (fresh.length) queue.unshift(fresh.map((d) => ({ event: "plan/done", state: d.split("/").pop(), path: d })));
    }
    const first = steps[0];
    const res = { state: key(leaves[0]).split("/").pop(), from, taken: first ? first.taken : null, to: null, event: first ? first.event : null,
                  actions: steps.flatMap((s) => s.actions), candidates: first ? first.candidates : [], steps, early };
    // an early event is kept only if nothing took it in the end
    res.early = early.filter((x) => !steps.some((s) => s.event && s.event.event === x.event));
    for (const x of res.early) log.push({ event: "plan/early", ...x });
    // what this moment offers, by hand (offers still standing: open(now) tells them all)
    res.offered = fresh.filter((o) => offered.get(o.state + "#" + o.tr) === o);
    for (const { event, ...o } of res.offered) log.push({ ...o, event: "plan/offer", of: event.event });
    // :to, the state it went to: the leaf it entered (the last move of the moment), as a flat plan's name
    const moved = steps.filter((s) => s.to).pop();
    if (moved) { const l = moved.entered[0]; res.to = l[l.length - 1]; res.toPath = key(l); }
    return res;
  }

  /** The time passing: a :time/after event for each wait of the states it is in that is over (each once, counted
   *  from when that state was entered). */
  function at(now) {
    inputs.push({ kind: "at", t: now });
    const evs = [];
    for (const [k, since] of entered) {
      const st = stateAt(plan, k.split("/"));
      for (const s of new Set((st.on || []).filter((tr) => tr.when && tr.when.event === "time/after").map((tr) => tr.when.seconds)))
        if (now - since >= s - 1e-9 && !timed.get(k).has(s)) { timed.get(k).add(s); evs.push({ event: "time/after", seconds: s }); }
      // a window's max: its transition taken anyway (chronos), once
      (st.on || []).forEach((tr, i) => {
        const w = tr.window, tid = tr.id ?? i, mark = "window#" + tid;
        if (w && w[1] !== null && now - since >= w[1] - 1e-9 && !timed.get(k).has(mark)) {
          timed.get(k).add(mark); evs.push({ event: "time/window", state: k, tr: tid, seconds: w[1] });
        }
      });
    }
    // a sampled flow (:every) tells its value once for each interval that has passed (the latest), a finite one that
    // is over ends: :flow/sample, then :flow/end (a rank after)
    for (const f of running.values()) {
      if (f.ended) continue;
      const v = value(f, now);
      if (f.def.every) { const k = Math.floor((now - f.start) / f.def.every + 1e-9); if (k > f.sampled) { f.sampled = k; evs.push({ event: "flow/sample", flow: f.name, state: f.path, p: v.p, value: v.value, rank: 0 }); } }
      if (f.def.seconds !== undefined && v.p >= 1) { f.ended = true; evs.push({ event: "flow/end", flow: f.name, state: f.path, rank: 1 }); }
    }
    return run(evs, now);
  }

  /** Ends a flow before its time, or an infinite one (dsim's end-flow): the nearest running flow of that name. */
  function end(name, now) {
    inputs.push({ kind: "end", name, t: now });
    const f = [...running.values()].reverse().find((x) => x.name === name && !x.ended);
    if (!f) return run([], now);
    f.ended = true;
    return run([{ event: "flow/end", flow: name, state: f.path, ended: true }], now);
  }

  /** Where each running flow is at `now`: {state, name, p (0 → 1; null for an infinite one), value (:from → :to),
   *  elapsed, ended}. The host samples them to draw what is alive (a countdown, a ramp). */
  function flows(now) {
    return [...running.values()].map((f) => ({ state: f.path, name: f.name, ...value(f, now), elapsed: now - f.start, ended: f.ended }));
  }

  /** Enters a state at once, whatever it is in (ossia's intervals started by hand, "out of time"): every state is
   *  left and the path given (a vector, or "a/b") entered, its outer states too. */
  function jump(to, now) {
    inputs.push({ kind: "jump", to, t: now });
    const target = Array.isArray(to) ? to : String(to).split("/");
    if (!stateAt(plan, target)) return { ...run([], now), refused: `no state ${key(target)}` };
    const from = key(leaves[0]).split("/").pop();
    entered.clear(); timed.clear(); running.clear(); offered.clear();
    leaves = entryDown(plan, [], target);
    enterAll(leaves, now);
    for (const l of leaves) log.push({ event: "plan/enter", state: key(l), t: now, by: "jump" });
    const s = { from: null, taken: "jump", event: { event: "user/jump", to: key(target) }, to: target, entered: leaves.map((l) => [...l]), candidates: [], actions: [], why: "by hand" };
    const l = leaves[0];
    return { state: l[l.length - 1], from, taken: "jump", to: l[l.length - 1], toPath: key(l), event: s.event, actions: [], candidates: [], steps: [s], early: [] };
  }

  /** The ways out of the states it is in, as they stand at `now`: {state, tr (:id, or the index), id, to, when,
   *  window, opens, closes (null: no max), open (its :when counts now), by (:hand), offered (the event that offers it, or
   *  null), why}. What a view shows as possible. */
  function open(now) {
    const out = [];
    for (const [k, since] of entered) {
      const p = k.split("/"), st = stateAt(plan, p);
      (st.on || []).forEach((tr, i) => {
        if (tr.to === undefined) return;
        const t = resolve(plan, p, tr.to), w = tr.window || null;
        out.push({ state: k, tr: tr.id ?? i, id: tr.id ?? null, to: t ? key(t) : null, when: tr.when || null, window: w, since,
                   opens: since + (w ? w[0] : 0), closes: w && w[1] !== null ? since + w[1] : null,
                   open: !w || now - since >= w[0] - 1e-9, by: tr.by || null,
                   offered: (offered.get(k + "#" + (tr.id ?? i)) || {}).event || null, why: tr.why || "" });
      });
    }
    return out;
  }

  function fork(k = inputs.length) {
    const m = machine(plan, { t: t0 });
    for (const inp of inputs.slice(0, k))
      inp.kind === "at" ? m.at(inp.t) : inp.kind === "end" ? m.end(inp.name, inp.t) : inp.kind === "jump" ? m.jump(inp.to, inp.t) : m.step(inp.events, inp.t);
    return m;
  }

  return { step, at, end, flows, fork, jump, open, inputs, log, plan,
           /** every state it is in, outer and inner, as paths ("a", "a/r/b"), in the order they were entered */
           get active() { return [...entered.keys()]; }, enteredAt: (k) => entered.get(k),
           get state() { return leaves[0][leaves[0].length - 1]; }, get leaves() { return leaves.map((l) => [...l]); },
           get paths() { return leaves.map(key); }, get entered() { return entered.get(key(leaves[0])); },
           get done() { return leaves.every((l) => (stateAt(plan, l) || {}).final) && leaves.every((l) => l.length === 1); } };
}

// ── a plan's own tests (#614's `test`): moments and the states it should end in ──
//   {:id :well :moments [[10] [40] [70 {:event :rubric/judged :total 0.8}]] :expect [:next] :actions 1}
// A moment is [t] — the time passing (its :time/after) — or [t event] or [t [event …]]: those events at t, then the
// time passing. :expect is the paths it ends in, written flat ([:next], or [:ensemble :strings :play :ensemble …]:
// leaf after leaf, each from the top); :actions, if given, how many actions it did; :offers, if given, the ways out offered by hand
// at the end (each its :id, or the state it goes to).

/** Runs one of a plan's tests. → {id, ok, paths (where it ended), expect, actions, offers, rows [{t, events, paths, taken}]} */
export function runTest(plan, test) {
  const m = machine(plan, { t: 0 }), rows = [];
  let actions = 0;
  for (const mo of test.moments || []) {
    const [t, evs] = mo, list = evs === undefined ? [] : [].concat(evs);
    const r = list.length ? m.step(list, t) : { steps: [], actions: [] };
    const r2 = m.at(t);
    const steps = [...r.steps, ...r2.steps];
    actions += r.actions.length + r2.actions.length;
    rows.push({ t, events: list.map((e) => e.event + (e.rank !== undefined ? ` (rank ${e.rank})` : "")).join(", ") || "(time)",
                paths: m.paths, taken: steps.map((s) => `${key(s.from)}${s.taken ? " :" + s.taken : ""}${s.to ? " → " + key(s.to) : ""}`) });
  }
  // the expected paths, written flat: split where a name is a top-level state
  const exp = [], top = Object.keys(plan.states);
  for (const n of test.expect || []) { if (top.includes(n) || !exp.length) exp.push([n]); else exp[exp.length - 1].push(n); }
  const want = exp.map((p) => p.join("/")).sort(), got = [...m.paths].sort();
  const offers = m.open(rows.length ? rows[rows.length - 1].t : 0).filter((o) => o.offered).map((o) => o.id ?? [].concat(o.to).join("/"));
  const ok = JSON.stringify(want) === JSON.stringify(got) && (test.actions === undefined || test.actions === actions) &&
    (test.offers === undefined || JSON.stringify([...test.offers].sort()) === JSON.stringify(offers.sort()));
  return { id: test.id, ok, paths: m.paths, expect: want, actions, offers, rows };
}

// ── the files of Studies 80 and 81, as plans (#614: "an exercise translates mechanically") ──

/** Study 80's strategies.edn as a plan: one state, never left; each strategy a transition without :to. */
export function fromStrategies(file, { id = "answer/duet", listen = "../78-listen/listen.edn" } = {}) {
  const keep = (s) => Object.fromEntries(TR_KEYS.filter((k) => s[k] !== undefined).map((k) => [k, s[k]]));
  return { "plan/id": id, initial: "duet", judges: { ear: { file: listen } },
           states: { duet: { choose: { ...(file.chooser || {}) }, on: (file.strategies || []).map(keep) } } };
}

/** Study 81's exercise as a plan: a state a phase; a read phase left when its seconds are over, a play phase when the
 *  rubric has judged it; then :done. The phase's own data (what it shows, its tempo, what it transposes) stays in its
 *  state. A phase may name itself (:id) and say where it goes (:on, transitions as in a plan): its :on is tested
 *  first, and then the way on that every phase has. That way on is the next phase in the order — the phases that a
 *  transition goes :to by name are out of that order (a branch: reached only when its :when holds), and after the last
 *  phase in the order comes :done. Without :id or :on, an exercise is the linear plan it always was. */
export function fromExercise(ex) {
  const names = [], count = {};
  for (const p of ex.phases) {
    if (p.id) { names.push(p.id); continue; }
    count[p.phase] = (count[p.phase] || 0) + 1;
    names.push(count[p.phase] === 1 ? p.phase : `${p.phase}-${count[p.phase]}`);
  }
  const targets = new Set(ex.phases.flatMap((p) => (p.on || []).map((tr) => tr.to)).filter((x) => x !== undefined));
  const onward = (i) => { for (let k = i + 1; k < names.length; k++) if (!targets.has(names[k])) return names[k]; return "done"; };
  const states = {};
  ex.phases.forEach((p, i) => {
    const { phase, id, on, replay, ...data } = p;
    // a read phase's time is a flow (dsim's finite flow, #614): its seconds counting down, and its end the way on;
    // stopping the reading ends the flow early (end("read"))
    const when = phase === "read" ? { event: "flow/end", flow: "read" } : { event: "rubric/judged" };
    // :replay {:while … :max n} — the same phase again while the rubric's judgement is what :while says, n times at
    // most (dsim's wq-replay with a predicate): a transition to itself, with :max, before the way on
    const again = replay ? [{ id: "replay", when: { event: "rubric/judged", ...(replay.while || {}) }, to: names[i], max: replay.max ?? 1,
                              why: replay.why || "the same phase once more" }] : [];
    // a gesture on the instrument (:user/again, Study 81's gestures) takes the phase from its start, unjudged
    const restart = [{ id: "user-again", when: { event: "user/again" }, to: names[i], why: "again, from the instrument" }];
    states[names[i]] = { phase, ...data, run: phase === "play" ? ["rubric"] : undefined, on: [...(on || []), ...again, { when, to: onward(i) }, ...restart] };
    if (phase === "read") states[names[i]].flows = { read: { seconds: p.seconds, from: p.seconds, to: 0 } };
    if (states[names[i]].run === undefined) delete states[names[i]].run;
  });
  states.done = { final: true };
  return { "plan/id": ex.id, initial: names.find((n) => !targets.has(n)) || names[0], sources: { exercise: ex.id },
           judges: { rubric: { exercise: ex.id } }, views: ex.views, states };
}

/** The state names fromExercise gives an exercise's phases, in their order (the page enters a state by the phase it
 *  was made from). */
export function phaseNames(ex) {
  const count = {};
  return ex.phases.map((p) => { if (p.id) return p.id; count[p.phase] = (count[p.phase] || 0) + 1; return count[p.phase] === 1 ? p.phase : `${p.phase}-${count[p.phase]}`; });
}

// ── the plan drawn (a lens of it: #614's first step toward the IDE) ──

/** A :when in words: the event first, then each other test ("rubric/judged · total < 0.6", "after 30 s"). */
export function whenWords(when) {
  if (!when) return "always";
  if (when.event === "time/after") return `after ${when.seconds} s`;
  if (when.event === "flow/end" && Object.keys(when).length === 2 && when.flow) return `:${when.flow} over`;
  const t = (v) => Array.isArray(v) ? (v[0] === "between" ? `${v[1]}–${v[2]}` : v[0] === "in" ? `∈ ${v.slice(1).join(" ")}` : `${v[0]} ${v[1]}`)
    : v === null ? "none" : v === "any" ? "any" : v && typeof v === "object" ? `{${Object.entries(v).map(([k, x]) => `${k} ${t(x)}`).join(" ")}}` : `= ${v}`;
  const rest = Object.entries(when).filter(([k]) => k !== "event").map(([k, v]) => `${k} ${t(v)}`);
  return [when.event || "any event", ...rest].join(" · ");
}

/** Where a plan's states and transitions go when drawn: the states it can be in (its leaves) in a row, in the order
 *  the plan is written, each chart's :initial first; a state that holds others (compound, or
 *  parallel, and each region) a frame around them, its name above; a transition with :to an arrow from its state (a
 *  leaf or a frame) to the one it goes to — the next in the row ("next"), over some ("over", drawn above) or back
 *  ("back", drawn below); a transition without :to (or to its own state) a loop listed under its state, with what it
 *  does. An arrow over or back rises (or falls) `rise` a state it spans. Positions only: the page draws them (SVG).
 *  A flat plan's ids are its states' names; a nested one's, their paths ("lesson/read"). */
export function layout(plan, { w = 140, h = 46, gap = 110, top = 0, rise = 30, pad = 9, label = 14 } = {}) {
  const all = allStates(plan);
  // the leaves in the order the plan is written, each chart's :initial first (then the rest as they come): a
  // compound state's states side by side, a parallel state's regions one after the other
  const order = [];
  (function walk(prefix, chart) {
    const names = Object.keys(chart.states || {}), first = names.includes(chart.initial) ? [chart.initial] : [];
    for (const n of [...first, ...names.filter((x) => x !== chart.initial)]) {
      const st = chart.states[n] || {}, p = [...prefix, n];
      if (st.states) walk(p, st);
      else if (st.regions) for (const [r, c] of Object.entries(st.regions)) walk([...p, r], c);
      else order.push(p);
    }
  })([], plan);
  const col = Object.fromEntries(order.map((l, i) => [key(l), i]));
  // the columns a state's leaves are in (a frame's span; a leaf's own)
  const span = (p) => { const cs = order.filter((l) => prefixOf(p, l)).map((l) => col[key(l)]); return [Math.min(...cs), Math.max(...cs)]; };
  // frames: compound and parallel states, and the regions of a parallel one; `inner` the frames inside them
  const framed = [];
  for (const [p, st] of all) {
    if (st.states || st.regions) framed.push({ path: p, kind: st.regions ? "parallel" : "compound" });
    if (st.regions) for (const r of Object.keys(st.regions)) framed.push({ path: [...p, r], kind: "region" });
  }
  const depthIn = (f) => Math.max(0, ...framed.filter((g) => g !== f && prefixOf(f.path, g.path)).map((g) => 1 + depthIn(g)));
  const most = Math.max(0, ...framed.map((f) => depthIn(f) + 1));
  const y = top + 34 + most * (pad + label);
  const x = (c) => 16 + most * pad + c * (w + gap);
  const frames = framed.map((f) => {
    const [a, b] = span(f.path), d = depthIn(f) + 1;
    return { id: key(f.path), name: f.path[f.path.length - 1], kind: f.kind, x: x(a) - d * pad, w: x(b) + w - x(a) + 2 * d * pad,
             y: y - d * (pad + label), h: h + d * (2 * pad + label), initial: f.path.length === 1 && f.path[0] === plan.initial };
  });
  const edges = [], loops = {};
  const ordered = all.filter(([p]) => order.some((l) => prefixOf(p, l)))
    .sort(([p], [q2]) => span(p)[0] - span(q2)[0] || p.length - q2.length);
  for (const [p, st] of ordered)
    for (const tr of st.on || []) {
      const from = key(p), lbl = whenWords(tr.when), id = tr.id ?? null, t = tr.to !== undefined ? resolve(plan, p, tr.to) : null;
      if (!t || key(t) === from) { (loops[from] ||= []).push({ id, label: lbl, does: (tr.do && tr.do.engine) || null }); continue; }
      const a = span(p)[1], b = span(t)[0];
      edges.push({ from, to: key(t), id, label: lbl, kind: b === a + 1 ? "next" : b > a ? "over" : "back", span: Math.max(1, Math.abs(b - a)) });
    }
  const initial = key(entry(plan, [plan.initial])[0]);
  // a leaf's flows, in words, listed under it after its loops ("∿ :read 30 → 0 in 30 s")
  const flowWords = (n, d) => `:${n} ` + (d.seconds === undefined ? "until ended" : `${d.from ?? 0} → ${d.to ?? 1} in ${d.seconds} s`) + (d.every ? `, every ${d.every} s` : "");
  const nodes = order.map((l, i) => ({ id: key(l), name: l[l.length - 1], x: x(i), y, w, h, initial: key(l) === initial && l.length === 1,
                                       final: !!stateAt(plan, l).final, loops: (loops[key(l)] || []).length,
                                       flows: Object.entries(stateAt(plan, l).flows || {}).map(([n, d]) => flowWords(n, d || {})) }));
  const over = Math.max(0, ...edges.filter((e) => e.kind === "over").map((e) => e.span));
  const back = Math.max(0, ...edges.filter((e) => e.kind === "back").map((e) => e.span));
  const lots = Math.max(0, ...nodes.map((n) => n.loops + n.flows.length));
  const lift = over * rise;
  for (const n of nodes) n.y += lift; for (const f of frames) f.y += lift;
  return { nodes, frames, edges, loops, w, h, rise, width: x(order.length) - gap + most * pad + 16,
           height: y + lift + h + most * pad + Math.max(back * rise + 30, lots * 16 + 14) + 8 };
}

/** A value with its keys sorted, to compare two plans whatever order their maps were written in. */
export function canon(v) {
  if (Array.isArray(v)) return v.map(canon);
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => [k, canon(v[k])]));
  return v;
}
