// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 102 · a form realized: what the plan (form.mjs) leaves out. Which lines sound in each section, what
// the players are told, what is waited for and for how many seconds. The same plan can have several.
//
//   {:every    {:enter [[:send "@drone" 1 [:seeks :tension 0.1 0.9]]]}      done in every section
//    :sections {:A {:enter [[:pin "@drone" 12] [:unmute "@drone"]]          Study 90's actions, instructions, flows
//                   :show  {:all "long notes, ppp"}
//                   :on    [{:when {:event :onset/attack} :window [30 60] :why "…"}]}}   how it is left: not where to
//    :at-end   {:enter [[:mute "@drone"]]}
//    :draws 7}                                                              a seed: where several can come, one is drawn
//
// [:seeks :tension] in an action is what the section seeks in the plan, and [:seeks :tension 0.1 0.9] the same laid from
// 0.1 to 0.9: changing the plan is heard. An action that asks for what is not decided is not done.
//
//   live        the form performed by Study 90's engine, which is not changed: its states, windows, flows and log
//   timeline    one way through it as the keys of the app's `timeline` box, and what such a box cannot hold
//
// Pure: no clock, no sound, no page. The host steps a performance, as it does Study 90's.
import { performance, VERBS } from "../../90-form/kairotic/form.mjs";
import { rng } from "../../80-answer/kairotic/choose.mjs";

const KEYS = ["title", "about", "every", "sections", "at-end", "draws"], PLACE_KEYS = ["enter", "exit", "show", "flows", "on"];
const list = (x) => (Array.isArray(x) ? x : []);

/** What is wrong with a realization of a form, as sentences. */
export function problems(P, real) {
  const out = [];
  if (!real || typeof real !== "object" || Array.isArray(real)) return ["a realization is a map"];
  for (const k of Object.keys(real)) if (!KEYS.includes(k)) out.push(`an unknown key :${k} (${KEYS.map((x) => ":" + x).join(" ")})`);
  for (const id of Object.keys(real.sections || {})) if (!P.ids.includes(id)) out.push(`:${id} is not a section of the form that sounds`);
  for (const [at, s] of [["every", real.every], ["at-end", real["at-end"]], ...Object.entries(real.sections || {})]) {
    if (!s) continue;
    for (const k of Object.keys(s)) if (!PLACE_KEYS.includes(k)) out.push(`:${at}: an unknown key :${k} (${PLACE_KEYS.map((x) => ":" + x).join(" ")})`);
    for (const a of [...list(s.enter), ...list(s.exit)]) if (!Array.isArray(a) || !VERBS.includes(a[0])) out.push(`:${at}: an action is [:verb "@line" …], its verb one of ${VERBS.map((v) => ":" + v).join(" ")}`);
    for (const tr of list(s.on)) if (tr.to !== undefined) out.push(`:${at}: where it goes is the form's to say, not :to`);
  }
  return out;
}

/** An action with what its section seeks in the place of [:seeks …], or null where that is not decided. */
function filled(P, id, a) {
  let ok = true;
  const out = a.map((x) => {
    if (!Array.isArray(x) || x[0] !== "seeks") return x;
    const v = id === null ? undefined : P.value(id, x[1]).v;
    if (v === undefined) { ok = false; return x; }
    return typeof v === "number" && x.length === 4 ? Math.round((x[2] + (x[3] - x[2]) * v) * 1000) / 1000 : typeof v === "string" ? v.replace(/^:/, "") : v;
  });
  return ok ? out : null;
}
const place = (real, id) => (id === null ? real["at-end"] || {} : real.sections?.[id] || {});
const actions = (P, real, id, k) => [...(id === null ? [] : list(real.every?.[k])), ...list(place(real, id)[k])].map((a) => filled(P, id, a)).filter(Boolean);
const ways = (P, real, id) => list(place(real, id).on ?? real.every?.on);

/**
 * The form performed: Study 90's performance of a form that is written as it is played, a state for each section that
 * comes (named by the path to it, "a c a"), because what can follow depends on the way so far.
 *
 * Where one section can come, what the realization waits for (:when, :window) goes on to it. Where several can, a sound
 * cannot say which: they are offered and the player takes one, or with :draws one is drawn, each way to the end as
 * likely, and any other can still be taken by hand.
 *
 * step(events, t) · at(t) · go(id, t): that section now, or "end"; one that a rule refuses is taken too, with its
 * warning · path · now (the section, or null) · choices() · canEnd() · ended · visits [{id, t, against}] · perf (Study 90's)
 */
export function live(P, real, { t = 0 } = {}) {
  const states = {}, r = real.draws === undefined ? null : rng(real.draws), key = (path) => path.join(" ") || "·", visits = [];
  let path = [], ended = false;
  const shows = (id) => ({ ...(id === null ? {} : real.every?.show), ...place(real, id).show });
  const body = (id) => ({ enter: actions(P, real, id, "enter"), exit: actions(P, real, id, "exit"), show: shows(id), flows: { ...(id === null ? {} : real.every?.flows), ...place(real, id).flows } });
  states.end = { ...body(null), final: true };
  /** One of the sections that can come, each way to the end as likely. */
  function drawn(p, cs) {
    const ns = cs.map((id) => P.count([...p, id]) ?? 1);
    let x = r() * ns.reduce((a, b) => a + b, 0);
    return cs[Math.max(0, ns.findIndex((n) => (x -= n) < 0))];
  }
  /** The ways out of the state at a path, and the states they go to (whose own ways out are written when they are entered). */
  function open(p) {
    const cs = P.choices(p).filter((c) => c.ok).map((c) => c.id), end = P.canEnd(p), out = [];
    for (const id of cs) states[key([...p, id])] ||= { ...body(id), on: [] };
    const on = p.length ? ways(P, real, p[p.length - 1]) : [];
    let one = cs.length === 1 && !end ? cs[0] : !cs.length && end ? "end" : null, why = "";
    if (!one && r && cs.length) {
      one = drawn(p, cs); why = "drawn";
    }
    const to = (id) => (id === "end" ? "end" : key([...p, id]));
    for (const id of [...cs, ...(end ? ["end"] : [])]) {
      const auto = id === one && on.length;
      (on.length ? on : [{}]).forEach((tr, i) => out.push({ ...tr, id: i ? `${id} ${i}` : id, to: to(id), ...(auto ? {} : { by: "hand" }), why: [auto ? why : "", tr.why || ""].filter(Boolean).join(": ") || "by hand" }));
    }
    return out;
  }
  // (before the first section there is a state with nothing in it: which one comes first may be open too)
  states[key([])] = {};
  states[key([])].on = open([]);
  const perf = performance({ initial: key([]), states }, { t });
  /** After the engine moved: the ways out of where it is now are written, before anything else is asked of it. */
  function settle(res, now, against) {
    const at = perf.paths[0];
    if (at === "end") { if (!ended) { ended = true; visits.push({ id: "end", t: now }); } }
    else if (at !== key(path)) { path = at.split(" "); states[at].on = open(path); visits.push({ id: path[path.length - 1], t: now, ...(against ? { against } : {}) }); }
    return res;
  }
  const me = {
    start: () => perf.start(),
    /** The first section, where the plan leaves one alone, or where they are drawn; else it waits for the player. */
    begin(now) { const cs = P.choices([]).filter((c) => c.ok).map((c) => c.id), id = cs.length === 1 ? cs[0] : r ? drawn([], cs) : null; return id && !path.length ? me.go(id, now) : null; },
    step: (events, now) => settle(perf.step(events, now), now),
    at: (now) => settle(perf.at(now), now),
    go(id, now) {
      if (ended) return null;
      if (id === "end" ? P.canEnd(path) : P.choices(path).some((c) => c.ok && c.id === id)) return settle(perf.go(key(path), id, now), now);
      if (id === "end") return settle(perf.jump("end", now), now);
      if (!P.ids.includes(id)) return null;
      const no = P.choices(path).find((c) => c.id === id), k = key([...path, id]);
      states[k] ||= { ...body(id), on: [] };
      return settle(perf.jump(k, now), now, no ? no.why : `the order has no place for :${id} here`);
    },
    choices: () => (ended ? [] : P.choices(path)),
    canEnd: () => !ended && P.canEnd(path),
    get path() { return [...path]; }, get now() { return ended || !path.length ? null : path[path.length - 1]; }, get ended() { return ended; }, visits, perf,
  };
  return me;
}

/** A performance again, of a form or a realization that has changed: the same sections at the same times, up to now. */
export function again(P, real, visits, now) {
  const L = live(P, real); L.start();
  for (const v of visits) if (v.id === "end" || P.ids.includes(v.id)) L.go(v.id, v.t);
  L.at(now);
  return L;
}

/**
 * One way through the form on the app's `timeline`: {timeline: {length, tracks {"@line" [[step point] …]}}, spans [{id, at,
 * length}], lost [{what, in, why}]}. Its `length` steps are shared out by what each section weighs; each line has a key where a
 * section pins it. `node` is the node of its history the points are of. What the box has no place for is told, not dropped in silence.
 */
export function timeline(P, real, path, { length = 64, node = "s1" } = {}) {
  const whole = path.reduce((a, id) => a + P.length(id), 0), tracks = {}, spans = [], lost = new Map(), held = {};
  const lose = (what, id, why) => { const l = lost.get(what) || { what, in: [], why }; if (!l.in.includes(id)) l.in.push(id); lost.set(what, l); };
  let sum = 0;
  for (const id of path) {
    const at = Math.round((sum / whole) * length);
    sum += P.length(id);
    spans.push({ id, at, length: Math.round((sum / whole) * length) - at });
    for (const [verb, line, v] of actions(P, real, id, "enter")) {
      if (verb !== "pin") { lose(":" + verb, id, verb === "mute" || verb === "unmute" ? "a track sounds from the first step to the last" : "a track says only which point of its line is played"); continue; }
      held[line] = Array.isArray(v) ? Math.max(0, Math.round((held[line] || 0) + (v[0] === "+" ? v[1] : v[0] === "-" ? -v[1] : 0))) : v;
      const ks = (tracks[line] ||= []).filter((k) => k[0] !== at);
      tracks[line] = [...ks, [at, [node, held[line]]]];
    }
    if (actions(P, real, id, "exit").length) lose(":exit", id, "a track has no end of a section");
    if (Object.keys({ ...real.every?.flows, ...place(real, id).flows }).length) lose(":flows", id, "a track has no curves");
    if (Object.keys({ ...real.every?.show, ...place(real, id).show }).length) lose(":show", id, "it tells the players nothing");
    if (ways(P, real, id).some((tr) => tr.when || tr.window)) lose(":on", id, "it waits for nobody: a section lasts what it weighs");
  }
  return { timeline: { length, tracks }, spans, lost: [...lost.values()] };
}

/** The data of a timeline, as the app writes it: (data :b1 {:length … :tracks {"@line" [[step ["s1" 7]] …]}}). */
export const timelineText = (tl) => `{:length ${tl.length}\n :tracks {${Object.entries(tl.tracks).map(([l, ks]) => `"${l}" [${ks.map(([t, [n, k]]) => `[${t} ["${n}" ${k}]]`).join(" ")}]`).join("\n          ")}}}`;
