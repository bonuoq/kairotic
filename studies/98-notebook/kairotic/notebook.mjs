// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 98 · notebook: the model of an interactive notebook, without a page.
//
//   a notebook    a plan of Study 83 whose states are pages: a page is a state with a :title, a :text and the :lines
//                 it is about. Its text's holes ({[@line :tempo]}, {@line}: live.mjs) name values of the work
//   the work      named lines, one text each (a map of data, or code), shared by every page: pages are linked because
//                 they are about the same line, not by copies. What the reader changes goes into that line's history;
//                 pinning a line at an earlier point is how the author's version is heard again, nothing being lost
//   the ways on   transitions :by :hand: the plan offers them when their :when holds, with their :why; the reader takes
//                 one, or goes to any page. One may change the work as it is taken (:do {:set ["@exercise" :step [:- 1]]})
//   the walk      the pages read, the answers, what was offered and why: kept apart from the work, as a take is. The
//                 plan's inputs are enough to run it again
//
// Pure: no clock, no sound, no page; the code of a line is evaluated by the page (it is Clojure: Scittle).
import { machine, problems as planProblems, allStates, fromExercise } from "../../83-plan/kairotic/plan.mjs";
import { resolve as change, SIGNS } from "../../90-form/kairotic/form.mjs";
import { tokens, spanAt, setAt, addKey, dropKey, pieces, locate, writeAt, numbers } from "../../_shared/live.mjs";
import { readEdn } from "../../75-voice/kairotic/edn.mjs";

/** What a page may :run, and what each reads of the work. */
export const RUNS = { choice: "one note of the line is moved: which? (:answer/given)", follower: "the line is played and judged (:rubric/judged)" };
/** The figures a page may draw over the patch, worked out from numbers of the work (beating.mjs). */
export const FIGURES = { roughness: "how rough every interval is with this timbre (:freq :ratio :partials :stretch)", seven: "seven tones that part and meet again (:rise :apart)" };
/** The values whose limits are known (those the sound and the exercises read): dragging or changing one stays within. */
export const RANGES = { tempo: [20, 300], step: [1, 7], partials: [1, 32], fall: [0, 4] };
const isLine = (x) => typeof x === "string" && /^@[A-Za-z0-9_-]+$/.test(x);

/** A text in the language asked: a string, a vector, or {:en … :es …} (the other one if that is missing). */
export const inLanguage = (x, lang) => (x && typeof x === "object" && !Array.isArray(x) ? x[lang] ?? x.en ?? x.es : x) ?? "";
/** A page's paragraphs in a language. */
export const paragraphs = (page, lang) => [].concat(inLanguage(page && page.text, lang)).filter(Boolean);

/** The notebook with its exercises inside: a page that names one (:exercise "second-voice") holds the states Study 81's
 *  exercise runs as, and stays the page while they go by. exercises: {name: exercise}. */
export function withExercises(nb, exercises) {
  const states = Object.fromEntries(Object.entries(nb.states).map(([name, page]) => {
    if (!page.exercise) return [name, page];
    const ex = exercises[page.exercise];
    if (!ex) throw new Error(`page :${name}: no exercise "${page.exercise}"`);
    const { exercise, ...rest } = page, { initial, states } = fromExercise(ex);
    return [name, { ...rest, initial, states }];
  }));
  return { ...nb, states };
}

/** The notebook with topics of the app's help as pages, each read where it is written (docs/topics, by the catalog the
 *  app opens its lessons from) and not copied. A page {:topic "tresillo"} takes from the topic's first step, an example
 *  that sounds, its title and its text (a page may say its own), and its patch as a line of the work, @tresillo.
 *  → {nb, lines: {"@tresillo": "[(box …) …]"}}. topics: the catalog's :topics. */
export function withTopics(nb, topics) {
  const lines = {};
  const states = Object.fromEntries(Object.entries(nb.states).map(([name, page]) => {
    if (!page.topic) return [name, page];
    const topic = topics.find((x) => x.id === page.topic);
    if (!topic) throw new Error(`page :${name}: no topic "${page.topic}"`);
    const line = "@" + topic.id, step = topic.steps[0];
    // (its notes: a hole names a box of its one patch, and strong words are written with two stars)
    const said = (x, lang) => !x || !x[lang] ? [] : x[lang].split(/\n\s*\n/).map((p) => p.replace(/\{\[(:b\d+ \d+)\]\}/g, `{[${line} $1]}`).replace(/\*\*([^*]+)\*\*/g, "*$1*"));
    lines[line] = `[${step.code.join("\n ")}]`;
    return [name, { title: topic.title, text: Object.fromEntries(["en", "es"].map((l) => [l, [...said(step.note, l), ...said(step.try, l)]])), ...page, lines: [line] }];
  }));
  return { nb: { ...nb, states }, lines };
}

// ── the work ──
/** The file of a work → {"@name": text}: each line's text as it is written there. */
export function readWork(src) {
  const data = readEdn(src), out = {};
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("a work is a map of lines, {\"@name\" …}");
  for (const n of Object.keys(data)) { if (!isLine(n)) throw new Error(`"${n}" is not a line's name ("@name")`); out[n] = spanAt(src, [n]).text; }
  return out;
}
export const isCode = (text) => String(text).trim()[0] === "(";
/** The boxes of a line that is a patch, as its file writes them ([(box :b1 "grove @melody" 40 40) …]) → {b1: "grove @melody"};
 *  one that holds code ((code :b2 "{:dur 1}")), {text, code}. */
export function boxes(text) {
  const forms = readEdn(text), out = Object.fromEntries(forms.filter((f) => f[0] === "box").map(([, id, t]) => [id, t]));
  for (const [f, id, code] of forms) if (f === "code" && typeof out[id] === "string") out[id] = { text: out[id], code };
  return out;
}
/** A work whose lines are patches → {"@name": {box: text}}, what holes and problems read. */
export const readPatches = (src) => Object.fromEntries(Object.entries(readWork(src)).map(([n, t]) => [n, boxes(t)]));
/** The other lines a line reads: in its code, @name outside its strings and comments; in a patch, the @name of its
 *  boxes (grove @melody). */
export const refs = (text) => text && typeof text === "object" ? [...new Set(Object.values(text).flatMap((t) => (t.text ?? t).split(/\s+/).slice(1, 2).filter(isLine)))]
  : !isCode(text) ? [] : [...new Set(tokens(text).filter((t) => t.type === "atom" && isLine(t.text)).map((t) => t.text))];
/** The names read by a line's code, by the code of those, and so on; a line that reads itself is among its own. */
export function reads(texts, name) {
  const out = new Set(), go = (n) => { for (const r of refs(texts[n] ?? "")) if (!out.has(r)) { out.add(r); go(r); } };
  go(name);
  return [...out];
}
/** What a hole says: the value written there (undefined if nothing is). A reference: its name. */
export function valueAt(texts, hole) {
  if (hole.ref) return texts[hole.path[0]] === undefined ? undefined : hole.path[0];
  const at = locate(texts, hole.path);
  return at ? readEdn(at.text) : undefined;
}
const clamp = (v, key) => { const r = RANGES[key]; return r ? Math.min(r[1], Math.max(r[0], v)) : v; };
/** A number as a token, no longer than it needs: 45, 0.75. */
const token = (v) => (typeof v === "number" ? String(Math.round(v * 1000) / 1000) : typeof v === "string" ? JSON.stringify(v) : String(v));

/** A work open: its lines, each with its history. points: [{text, by, t}], the first the author's; pin: the point it
 *  is held at, or null (the last). */
export function openWork(texts) {
  const lines = {};
  for (const [n, text] of Object.entries(texts)) lines[n] = { points: [{ text, by: "author", t: 0 }], pin: null };
  const line = (n) => { if (!lines[n]) throw new Error(`no line ${n}`); return lines[n]; };
  const textOf = (n) => { const l = line(n); return l.points[l.pin ?? l.points.length - 1].text; };
  const W = {
    lines,
    text: textOf,
    texts: () => Object.fromEntries(Object.keys(lines).map((n) => [n, textOf(n)])),
    /** The lines as the author left them: what a notebook's texts are written about. */
    authored: () => Object.fromEntries(Object.entries(lines).map(([n, l]) => [n, l.points[0].text])),
    /** A line written anew: a point of its history. Changes with the same :gesture (a drag) are one point. Writing
     *  on a line that is pinned starts from what it is pinned to, and lets it go. → whether it changed. */
    write(n, text, { by = "reader", t = 0, gesture = null, why } = {}) {
      const l = line(n), last = l.points[l.points.length - 1];
      if (text === textOf(n)) return false;
      const point = { text, by, t, ...(why ? { why } : {}), ...(gesture !== null ? { gesture } : {}) };
      if (l.pin !== null && l.pin < l.points.length - 1) point.from = l.pin;
      if (gesture !== null && last.gesture === gesture && l.pin === null) l.points[l.points.length - 1] = { ...point, ...(last.from !== undefined ? { from: last.from } : {}) };
      else l.points.push(point);
      l.pin = null;
      return true;
    },
    /** A value written at a hole's path (["@line", "tempo"], ["@answer", 0]), kept within its limits. */
    set(path, value, opts) {
      const key = path[path.length - 1];
      const tok = typeof value === "string" ? (RANGES[key] && Number(value) !== clamp(Number(value), key) ? token(clamp(Number(value), key)) : value) : token(clamp(value, key));
      const { of, text } = writeAt(W.texts(), path, tok);
      return W.write(of, text, opts);
    },
    /** Holds a line at a point of its history (0: the author's), or lets it go (null). */
    pin(n, k) { const l = line(n); if (k !== null && !l.points[k]) throw new Error(`${n} has no point ${k}`); l.pin = k === l.points.length - 1 ? null : k; },
    changed: (n) => line(n).points.length > 1,
  };
  return W;
}

/** A number's token within what the notebook says that number may be (:limits [[["@main" :figuration 0] 0 5]]), or any
 *  number inside what is written there ([["@main" :pattern :dur] 0.05 16]). A whole number stays one. */
export function within(nb, path, tok) {
  const l = (nb.limits || []).find(([p]) => p.length <= path.length && p.every((k, i) => String(k) === String(path[i])));
  if (!l) return tok;
  const v = Math.min(l[2], Math.max(l[1], Number(tok)));
  return v === Number(tok) ? tok : token(/\./.test(tok) ? v : v > Number(tok) ? Math.ceil(v) : Math.floor(v));
}

/** What a :do {:set [line key value]} would write: → {path, was, value}, the value within its limits; a sign ([:- 1],
 *  Study 90's) changes what the line had. null: it does nothing the notebook knows. */
export function setting(texts, act) {
  if (!act || !Array.isArray(act.set)) return null;
  const path = act.set.slice(0, -1), v = act.set[act.set.length - 1], was = valueAt(texts, { path });
  if (was === undefined) return null;
  const to = change(v, was), whole = Number.isInteger(was) && typeof to === "number" ? Math.round(to) : to;
  return { path, was, value: typeof whole === "number" ? clamp(whole, path[path.length - 1]) : whole };
}

// ── what a page can write in the reader's code ──
//
// :puts [{:at ["@main" :pattern :degree] :as "#pat/shuffle {it}" :say "…"} …]: each is a button. Pressed, it writes a value
// of a box's code; {it} is what the reader has there, so theirs goes on inside. Pressed again, what was there comes back.
// Two :puts at the same place are alternatives: one takes the other's place, over the same {it}.
const IT = "{it}";
/** What a value's text has where :as says {it} ("" if :as has none), or null if it is not written that way. The numbers of
 *  :as may be others: the reader drags them. */
function inside(as, text) {
  const any = (s) => s.trim().split(/(\s+|-?\d+(?:\.\d+)?)/).map((x) => (/^\s+$/.test(x) ? "\\s+" : /^-?\d/.test(x) ? "-?\\d+(?:\\.\\d+)?" : x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))).join("");
  const [a, b] = as.split(IT), m = new RegExp(`^${any(a)}${b === undefined ? "" : `\\s*([\\s\\S]+?)\\s*${any(b)}`}$`).exec(text.trim());
  return m && (m[1] ?? "");
}
/** Whether a :put is what is written there. With :exact (a value worked out, not one to be dragged), number by number. */
const holds = (p, text) => (p.exact ? p.as.trim() === text.trim() : inside(p.as, text) !== null);
/** Whether :as can go round a value: inside a vector, round one value; after a tag, round a vector with no tag. */
const fits = (as, it) => !as.includes(IT) || (it !== null && (as.trim()[0] === "[" ? !/^[[#{(]/.test(it) : it[0] === "["));
/** The :puts of a page as they stand: [{on, can}]. was: {"@main pattern dur": text}, what a :put with no {it} replaced. */
export function puts(page, texts) {
  const all = page.puts || [], at = (p) => locate(texts, p.at);
  return all.map((p) => {
    const v = at(p), on = !!v && holds(p, v.text);
    return { on, can: on || fits(p.as, bare(all, p, v)) };
  });
}
/** What the reader has at a :put's place, out of any :put that is round it now (null: nothing). */
function bare(all, p, v) {
  if (!v) return null;
  for (const o of all) if (String(o.at) === String(p.at)) { const it = inside(o.as, v.text); if (it) return it; }
  return v.text;
}
/** The :put k of a page pressed → {of, text (the box's code), was}, or null if it cannot be written. */
export function put(page, texts, k, was = {}) {
  const all = page.puts || [], p = all[k], key = p.at.join(" "), v = locate(texts, p.at), code = texts[p.at[0]][p.at[1]].code, path = p.at.slice(2), of = [p.at[0], p.at[1], "code"];
  const { on, can } = puts(page, texts)[k];
  if (!can) return null;
  const write = (text) => (text === null ? dropKey(code, path[0]) : v ? setAt(code, path, text) : addKey(code, path[0], text));
  const it = bare(all, p, v), alone = v && all.some((o) => String(o.at) === String(p.at) && !o.as.includes(IT) && holds(o, v.text));
  if (on) return p.as.includes(IT) ? { of, text: write(it), was } : { of, text: write(was[key] ?? null), was: { ...was, [key]: null } };
  return { of, text: write(p.as.replace(IT, it)), was: p.as.includes(IT) || alone ? was : { ...was, [key]: it } };
}

// ── what is wrong ──
/** What is wrong with a notebook over a work's texts, as sentences: the plan's problems, then its pages'. */
export function problems(nb, texts) {
  const out = planProblems(nb);
  if (!nb || !nb.states) return out;
  for (const n of Object.keys(texts)) {
    for (const r of refs(texts[n])) if (texts[r] === undefined) out.push(`${n} reads ${r}, which is not a line of the work`);
    if (reads(texts, n).includes(n)) out.push(`${n} reads itself`);
  }
  for (const [path, least, most] of nb.limits || []) {
    const v = valueAt(texts, { path });
    // (a key of a box's code may not be written yet: a :put writes it)
    if (v === undefined && path.length === 3 && typeof ((texts[path[0]] || {})[path[1]] || {}).code === "string" && typeof path[2] === "string") continue;
    if (typeof v !== "number" || !(least <= v && v <= most)) out.push(`:limits [${path.join(" ")}]: ${v === undefined ? "names nothing of the work" : `${v} is not between ${least} and ${most}`}`);
  }
  for (const [name, page] of Object.entries(nb.states)) {
    const at = `page :${name}`;
    if (!page.title) out.push(`${at}: no :title`);
    for (const l of page.lines || []) if (texts[l] === undefined) out.push(`${at}: :lines names ${l}, which is not a line of the work`);
    for (const r of page.run || []) if (!RUNS[r]) out.push(`${at}: :run :${r} is not one of ${Object.keys(RUNS).map((k) => ":" + k).join(" ")}`);
    for (const b of page.boxes || []) if ((texts[(page.lines || [])[0]] || {})[b] === undefined) out.push(`${at}: :boxes names :${b}, which is not a box of ${(page.lines || [])[0]}`);
    if (page.hear && (texts["@main"] || {})[page.hear] === undefined) out.push(`${at}: :hear :${page.hear} is not a box of @main`);
    for (const p of page.puts || []) {
      const box = (texts[p.at[0]] || {})[p.at[1]];
      if (!box || typeof box.code !== "string" || p.at.length !== 3) out.push(`${at}: :puts [${p.at.join(" ")}] is not a key of the code of a box`);
      if (!p.as || !p.say) out.push(`${at}: :puts [${p.at.join(" ")}] needs what it writes (:as) and its words (:say)`);
    }
    for (const [what, x] of [["figure", page.figure], ["tune", page.tune]]) for (const [k, p] of Object.entries(x || {}))
      if (Array.isArray(p) && isLine(p[0]) && typeof valueAt(texts, { path: p }) !== "number") out.push(`${at}: :${what} :${k} names no number of the work`);
    for (const x of page.sets || []) if (typeof valueAt(texts, { path: x.at }) !== "number" || typeof x.to !== "number" || !x.say) out.push(`${at}: :sets [${x.at.join(" ")}] needs a number of the work (:at), its value (:to) and its words (:say)`);
    if (page.figure && !FIGURES[page.figure.kind]) out.push(`${at}: :figure :${page.figure.kind} is not one of ${Object.keys(FIGURES).map((k) => ":" + k).join(" ")}`);
    const seen = new Set();
    for (const lang of ["en", "es"]) for (const p of paragraphs(page, lang)) for (const h of pieces(p))
      if (typeof h !== "string" && !seen.has(h.src) && valueAt(texts, h) === undefined) { seen.add(h.src); out.push(`${at}: ${h.src} names nothing of the work`); }
    (Array.isArray(page.on) ? page.on : []).forEach((tr, i) => {
      const w = `${at}, way ${tr.id ? ":" + tr.id : i}`;
      if (tr.to !== undefined && tr.by !== "hand") out.push(`${w}: a page is left :by :hand (the reader decides; its :when says when it is offered)`);
      if (tr.by === "hand" && tr.when && !tr.why) out.push(`${w}: offered with no :why`);
      if (tr.do && !setting(texts, tr.do)) out.push(`${w}: :do is {:set ["@line" :key value]}, a value of the work or a change of it (${SIGNS.map((s) => ":" + s).join(" ")})`);
    });
  }
  return out;
}

// ── a notebook read ──
/** A notebook open over a work: the reader's place in it. Every call says when (t, seconds). */
export function openNotebook(nb, work, { t = 0, inputs = [] } = {}) {
  let M = machine(nb, { t });
  const walk = [], pages = [nb.initial];
  const page = () => M.paths[0].split("/")[0];
  const seen = () => { if (!pages.includes(page())) pages.push(page()); };
  const note = (r) => { walk.push(r); return r; };
  const told = (r) => (r.offered || []).map((o) => ({ to: [].concat(o.to).join("/"), tr: o.tr, why: o.why }));

  const R = {
    get page() { return page(); },
    get plan() { return M; },
    /** The pages opened, in the order the reader opened them. */
    pages,
    /** The walk: [{t, page, event}, and what it offered (offers) or how it went on (to, why)]. */
    walk,
    /** Something that happened on a page (an event, {event: "sound/end", of: "@line"}). Being busy with a page is
     *  being on it: if it is not the current one, the reader has gone back to it. */
    event(ev, on, now) {
      if (on && on !== page()) R.jump(on, now);
      const r = M.step([ev], now);
      note({ t: now, page: page(), event: ev, offers: told(r) });
      return R.offers(now);
    },
    /** What is offered now: {tr, to, why, event, set (what it would change of the work)}. One that would change
     *  nothing (a step already at its smallest) is not offered. */
    offers(now) {
      const texts = work.texts();
      return M.open(now).filter((o) => o.offered).map((o) => {
        const st = nb.states[page()], tr = (st.on || []).find((x, i) => (x.id ?? i) === o.tr), set = tr && tr.do ? setting(texts, tr.do) : null;
        return { state: o.state, tr: o.tr, to: o.to.split("/")[0], why: o.why, event: o.offered, set };
      }).filter((o) => !o.set || o.set.value !== o.set.was);
    },
    /** Where the reader is inside the page: the phase of its exercise ("read", "play"… "done"), or null. */
    get phase() { return M.paths[0].split("/")[1] ?? null; },
    /** The time passing: a phase whose time is over ends. → whether one did. */
    time(now) {
      if (!M.flows(now).some((f) => !f.ended && f.p !== null && f.p >= 1)) return false;
      const from = R.phase;
      M.at(now);
      note({ t: now, page: page(), event: { event: "flow/end" }, from, phase: R.phase });
      return true;
    },
    /** A phase ended before its time ("read": the reader has looked enough). */
    end(name, now) { const from = R.phase; M.end(name, now); note({ t: now, page: page(), event: { event: "flow/end" }, from, phase: R.phase }); },
    /** The seconds left of the phase, or null if it has no time. */
    left(now) { const f = M.flows(now).find((x) => !x.ended && x.p !== null); return f ? Math.max(0, f.value) : null; },
    /** A way taken: its page, and what it changes of the work (a point of that line's history, with its why). */
    go(state, tr, now) {
      const from = page(), r = M.step([{ event: "user/go", state, tr }], now), s = r.steps[0];
      if (!s) return false;
      for (const a of r.actions) { const x = setting(work.texts(), a); if (x) work.set(x.path, x.value, { by: "notebook", t: now, why: a.why }); }
      seen();
      note({ t: now, page: from, event: { event: "user/go" }, to: page(), why: s.why });
      return true;
    },
    /** To any page at once: the reader needs no offer. */
    jump(to, now) {
      const from = page(), r = M.jump(to, now);
      if (r.refused) return false;
      seen();
      note({ t: now, page: from, event: { event: "user/jump" }, to: page(), why: "" });
      return true;
    },
  };
  // a walk run again (the notebook edited while it is read): the same inputs on the plan as it is now. What they
  // changed of the work is already in its history, so nothing is changed again
  for (const i of inputs) {
    const from = page();
    if (i.kind === "jump") { if (!M.jump(i.to, i.t).refused) note({ t: i.t, page: from, event: { event: "user/jump" }, to: page(), why: "" }); }
    else if (i.kind === "at") M.at(i.t);
    else if (i.kind === "end") M.end(i.name, i.t);
    else if (i.kind === "step") {
      const r = M.step(i.events, i.t), s = r.steps[0], go = i.events[0].event === "user/go";
      if (!go || s) note({ t: i.t, page: from, event: go ? { event: "user/go" } : i.events[0], ...(go ? { to: page(), why: s.why } : { offers: told(r) }) });
    }
    seen();
  }
  return R;
}
export { numbers, pieces, locate };
