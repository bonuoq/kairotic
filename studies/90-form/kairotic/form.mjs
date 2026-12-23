// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 90 · form: the layer of form of discussion #284 — states, transitions with a window, instructions
// and regions — governing the lines of a work. The four classes Study 1 named and never ran (`estado`, `transicion
// 30..60s`, `consigna`, `region`), on the engine of Study 83 (plan.mjs: its states, regions, flows and ranks, and
// the :window it gained for this study).
//
//   a form       a plan (Study 83) whose states also say what they do to lines:
//                  :enter [[:pin "@drone" 12] [:send "@drone" 0 :bang] [:preset "@drone" 2] [:mute "@motif"] …]
//                  :exit  [… the same, when it is left]
//                  :show  {:all "long notes, ppp"}            an instruction, for everybody or for one player
//                  :flows {:filter {:at ["@drone" 1] :from 0.2 :to 0.6 :seconds 60}}   a curve into an inlet
//                and whose transitions may have a :window [min max] (seconds from when their state was entered):
//                before min their :when does not count, between it counts, at max they are taken anyway.
//   the lines    what the form holds them to while it runs — each line's version (:pin), its preset, whether the
//                performance mutes it — and the last message sent to each inlet. Nothing of it is written in the
//                history of a work: it is the performance (as a timeline's pins are), the form is the work.
//   a timeline   a form without kairos (fromTimeline): a region a track, a state a key, a fixed window between keys.
//
// Pure data and functions: no clock, no sound, no page. The host steps it with the events of a moment and the time
// passing, and does the actions it answers with.
import { machine, problems as planProblems, allStates, whenWords } from "../../83-plan/kairotic/plan.mjs";

export const VERBS = ["pin", "send", "preset", "mute", "unmute", "set"];
// [:set :name value] keeps a value of the performance (not of a line) that later states read: their :show says
// {name} where it goes ("play it {dynamic}"), so what one state ends with is how the next begins.
const isLine = (x) => typeof x === "string" && /^@[A-Za-z0-9_-]+$/.test(x);
const depth = (k) => k.split("/").length;

// ── relative values (#284, Stockhausen's +, −, = as an idea): an action's value may say how it changes what the line
// had, not what it is: [:+ x], [:- x], [:* x], or [:=] (the same again). [:send "@drone" 1 [:+ 0.1]] opens the
// drone's filter a tenth more than it was; [:pin "@motif" [:+ 1]] moves it one point on in its history. With nothing
// before, a send starts from 0 and a pin from 0.
export const SIGNS = ["+", "-", "*", "="];
const isRel = (v) => Array.isArray(v) && SIGNS.includes(v[0]) && (v[0] === "=" ? v.length === 1 : v.length === 2 && typeof v[1] === "number");
const relWords = (v) => v[0] === "=" ? "=" : `${v[0] === "-" ? "−" : v[0] === "*" ? "×" : "+"} ${v[1]}`;
/** A relative value against what was: → the new value. */
export function resolve(v, was) {
  if (!isRel(v)) return v;
  const b = typeof was === "number" ? was : 0;
  return v[0] === "=" ? b : v[0] === "+" ? b + v[1] : v[0] === "-" ? b - v[1] : b * v[1];
}

/** What is wrong with a form, as sentences: the plan's problems, then its actions'. */
export function problems(form) {
  const out = planProblems(form);
  if (out.length && !(form && form.states)) return out;
  for (const [path, st] of allStates(form)) {
    const name = path.join("/");
    for (const k of ["enter", "exit"]) {
      if (st[k] === undefined) continue;
      if (!Array.isArray(st[k])) { out.push(`state :${name}: :${k} is a vector of actions`); continue; }
      st[k].forEach((a, i) => {
        const at = `state :${name}, :${k} ${i}`;
        if (!Array.isArray(a) || !VERBS.includes(a[0])) return out.push(`${at}: an action is [:verb "@line" …], its verb one of ${VERBS.map((v) => ":" + v).join(" ")}`);
        if (a[0] === "set") { if (typeof a[1] !== "string" || isLine(a[1]) || a.length !== 3) out.push(`${at}: [:set :name value], a name (not a line) and its value`); return; }
        if (!isLine(a[1])) return out.push(`${at}: [:${a[0]} …] names a line, "@name"`);
        if (a[0] === "pin" && !(Number.isInteger(a[2]) && a[2] >= 0) && !(isRel(a[2]) && (a[2][0] === "=" || Number.isInteger(a[2][1]))))
          out.push(`${at}: [:pin "@line" n], n a point of its history (0 and up), or a change of it: [:+ 1], [:- 2], [:=]`);
        if (a[0] === "send" && Array.isArray(a[3]) && SIGNS.includes(a[3][0]) && !isRel(a[3]))
          out.push(`${at}: a change is [:+ x], [:- x], [:* x] or [:=], x a number`);
        if (a[0] === "preset" && a[2] === undefined) out.push(`${at}: [:preset "@line" n], the number or label of a preset`);
        if (a[0] === "send" && !(Number.isInteger(a[2]) && a[2] >= 0 && a.length >= 4)) out.push(`${at}: [:send "@line" inlet value], the inlet from 0`);
      });
    }
    if (st.show !== undefined && (typeof st.show !== "object" || Array.isArray(st.show) || Object.values(st.show).some((v) => typeof v !== "string")))
      out.push(`state :${name}: :show is a map, who → what to do: {:all "long notes"}`);
    for (const [f, d] of Object.entries(st.flows || {}))
      if (d && d.at !== undefined && !(Array.isArray(d.at) && isLine(d.at[0]) && Number.isInteger(d.at[1]) && d.at[1] >= 0))
        out.push(`state :${name}, flow :${f}: :at is ["@line" inlet], the inlet from 0`);
  }
  return out;
}

const stateOf = (form, k) => {
  let chart = form, st;
  const p = k.split("/");
  for (let i = 0; i < p.length; i++) {
    st = chart.states && chart.states[p[i]];
    if (!st) return undefined;
    if (i + 1 < p.length) { if (st.states) chart = st; else if (st.regions) chart = st.regions[p[++i]]; }
  }
  return st;
};

/** A transition in words, for the view and the log: its :id, what it waits for, its window. */
export function exitWords(o) {
  const w = o.window, when = o.when ? whenWords(o.when) : null;
  const win = !w ? "" : w[1] === null ? `from ${w[0]} s` : w[0] === w[1] ? `at ${w[1]} s` : `${w[0]}–${w[1]} s`;
  return [o.id ? ":" + o.id : null, when, win, !when && !win ? "by hand" : null].filter(Boolean).join(" · ");
}

/** A form performed. step(events, t), at(t) — the time passing — go(state, tr, t) — a transition taken by hand —
 *  and jump(path, t) — any state entered at once — each → {…the plan's answer, actions [{verb, line, args, state,
 *  t, why}], entered [paths], left [paths]}. lines() is what the lines are held to; shows() the instructions to be
 *  seen; flows(t) the curves running, each with the inlet it drives; open(t) the ways out, as the view draws them;
 *  log the record of the run, each row with its why. start() → the actions of the states it starts in. */
const r3 = (x) => typeof x === "number" ? Math.round(x * 1000) / 1000 : x;
export function performance(form, { t = 0 } = {}) {
  const M = machine(form, { t });
  const lines = {}, log = [], vars = {};
  let active = [];
  const for_ = (xs, f) => { for (const x of xs || []) f(x); };
  const line = (l) => (lines[l] ||= { pin: null, preset: null, mute: false, sent: {} });
  function apply(a) {
    const L = a.verb === "set" ? null : line(a.line);
    // (a relative value is resolved against what the line had, and the change kept in the log with its why)
    const rel = (v, was, what) => {
      if (!isRel(v)) return v;
      const now = a.verb === "pin" ? Math.max(0, Math.round(resolve(v, was))) : Math.round(resolve(v, was) * 1e9) / 1e9;
      log.push({ t: a.t, kind: "change", event: `${a.line} ${what}`, from: was === null || was === undefined ? "—" : String(r3(was)), to: String(r3(now)),
                 taken: null, why: `${relWords(v)} ${a.why}` });
      return now;
    };
    if (a.verb === "pin") L.pin = rel(a.args[0], L.pin, "version");
    else if (a.verb === "preset") L.preset = a.args[0];
    else if (a.verb === "mute") L.mute = true;
    else if (a.verb === "unmute") L.mute = false;
    else if (a.verb === "set") {
      const was = vars[a.line], v = isRel(a.args[0]) ? Math.round(resolve(a.args[0], was) * 1e9) / 1e9 : a.args[0];
      vars[a.line] = v;
      log.push({ t: a.t, kind: "change", event: ":" + a.line, from: was === undefined ? "—" : String(r3(was)), to: String(r3(v)), taken: null,
                 why: (isRel(a.args[0]) ? relWords(a.args[0]) + " " : "") + a.why });
    }
    else if (a.verb === "send") L.sent[a.args[0]] = rel(a.args[1], L.sent[a.args[0]], `inlet ${a.args[0]}`);
  }
  /** After the plan moved: the states left (inner first) do their :exit, those entered (outer first) their :enter. */
  function settle(r, now, why) {
    const after = M.active;
    const left = active.filter((k) => !after.includes(k)).sort((a, b) => depth(b) - depth(a));
    const entered = after.filter((k) => !active.includes(k)).sort((a, b) => depth(a) - depth(b));
    active = after;
    const actions = [];
    const does = (k, which, reason) => for_(stateOf(form, k)?.[which], (a) => actions.push({ verb: a[0], line: a[1], args: a.slice(2), state: k, t: now, why: reason }));
    for (const k of left) does(k, "exit", `leaving :${k}`);
    for (const k of entered) does(k, "enter", `in :${k}` + (why ? ` (${why})` : ""));
    for (const s of r.steps || [])
      log.push({ t: now, kind: s.taken === "jump" ? "jump" : s.event && s.event.event === "user/go" ? "go" : s.event && s.event.event === "time/window" ? "max" : "event",
                 event: s.event ? s.event.event : null, from: s.from ? s.from.join("/") : null, to: s.to ? s.to.join("/") : null,
                 taken: s.taken, why: s.why || (s.event && s.event.event === "time/window" ? `nothing came: its window's max, ${s.event.seconds} s` : "") });
    for (const e of r.early || []) log.push({ t: now, kind: "early", event: e.event, from: e.state, to: null, taken: e.tr, why: `too early: it counts from ${e.opens} s` });
    for (const a of actions) apply(a);
    return { ...r, actions: [...(r.actions || []), ...actions], entered, left };
  }
  return {
    start() { log.push({ t, kind: "start", event: null, from: null, to: M.paths.join(" ∥ "), taken: null, why: "" }); return settle({ steps: [] }, t, "the start"); },
    step(events, now) { return settle(M.step([].concat(events), now), now); },
    at(now) { return settle(M.at(now), now); },
    go(state, tr, now) { return settle(M.step([{ event: "user/go", state, ...(tr === undefined || tr === null ? {} : { tr }) }], now), now, "by hand"); },
    jump(path, now) { return settle(M.jump(path, now), now, "by hand"); },
    end(name, now) { return settle(M.end(name, now), now); },
    lines() { return JSON.parse(JSON.stringify(lines)); },
    vars() { return { ...vars }; },
    shows() {
      const out = {};
      for (const k of [...active].sort((a, b) => depth(a) - depth(b))) Object.assign(out, stateOf(form, k)?.show || {});
      for (const w of Object.keys(out)) out[w] = out[w].replace(/\{([\w-]+)\}/g, (m, n) => (n in vars ? String(vars[n]) : m));
      return out;
    },
    flows(now) {
      return M.flows(now).map((f) => ({ ...f, at: (stateOf(form, f.state)?.flows?.[f.name] || {}).at || null }));
    },
    open(now) { return M.open(now).map((o) => ({ ...o, words: exitWords(o) })); },
    get active() { return [...active]; }, get paths() { return M.paths; }, log, machine: M, form,
  };
}

/** A timeline (the app's box: {:length :tracks {"@line" [[step point] …]}}) as a form: a region a track, a state a
 *  key — it pins its line to the key's point, nil leaving it as it is — and a fixed window to the next key; after the
 *  last key, the end of the timeline. `seconds` the length of a step. */
export function fromTimeline(tl, { seconds = 1 } = {}) {
  const regions = {};
  for (const [ln, keys] of Object.entries(tl.tracks || {})) {
    const ks = [...keys].sort((a, b) => a[0] - b[0]), states = {}, name = (i) => `k${i}`;
    if (!ks.length || ks[0][0] > 0) ks.unshift([0, null]);
    ks.forEach(([step, point], i) => {
      const next = i + 1 < ks.length ? ks[i + 1][0] : tl.length;
      const pin = Array.isArray(point) ? point[1] : point;
      states[name(i)] = { ...(pin === null || pin === undefined ? {} : { enter: [["pin", ln, pin]] }),
                          on: [{ window: [(next - step) * seconds, (next - step) * seconds], to: i + 1 < ks.length ? name(i + 1) : "end",
                                 why: i + 1 < ks.length ? `the next key, step ${next}` : "the end of the timeline" }] };
    });
    states.end = { final: true };
    regions[ln.slice(1)] = { initial: "k0", states };
  }
  return { initial: "timeline", states: { timeline: { regions } } };
}
