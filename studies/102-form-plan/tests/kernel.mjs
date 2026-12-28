// SPDX-License-Identifier: MPL-2.0
// Study 102 · the plan of a form · the kernel's tests, in Node (node studies/102-form-plan/tests/kernel.mjs) and in the
// browser (kernel.html).
import * as F from "../kairotic/form.mjs";
import * as R from "../kairotic/realize.mjs";
import * as E from "../kairotic/edit.mjs";
import { layout } from "../kairotic/layout.mjs";
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import { fromTimeline, performance as perform90, problems as problems90 } from "../../90-form/kairotic/form.mjs";
import { countPerformances, choices as choices70 } from "../../70-open/kairotic/open.mjs";
import { rng } from "../../80-answer/kairotic/choose.mjs";

export const FORMS = ["closed", "islands", "ways", "mixed"];
const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));

export async function run() {
  const results = [], notes = [], is = (w, ok) => results.push([w, !!ok]);
  const text = (n) => readText(new URL(`../forms/${n}.edn`, import.meta.url));
  const P = {}, L = {};
  for (const n of FORMS) { P[n] = F.make(F.read(await text(n))); L[n] = readEdn(await text(n + ".live")); }
  const make = (s) => F.make(F.read(s)), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // 1 · reading and writing
  is("a set and a vector are read apart", same(F.read("[:a #{:b \"c\"} 1.5 nil]"), [":a", { set: [":b", "c"] }, 1.5, null]));
  for (const n of FORMS) is(`${n}: no problems (${[...P[n].problems, ...R.problems(P[n], L[n])].join("; ")}), and written it reads the same`,
    !P[n].problems.length && !R.problems(P[n], L[n]).length && same(F.read(F.write(P[n].form)), P[n].form));

  // 2 · what each section seeks, with its why
  const c = P.closed, v = (id, k) => c.value(id, k);
  is(`a contrast is the opposite, and says of what (${v("B", "tension").why})`, v("B", "tension").v === 0.7 && v("B", "tension").by === "contrasts" && /:A \(0\.3\)/.test(v("B", "tension").why));
  is("a return has what it returns to, but for what it changes", v("A'", "tension").v === 0.3 && v("A'", "key").v === "dm" && v("A'", "density").v === 0.6 && v("A'", "density").by === "change");
  is("a contrast does not choose a key, nor what the electronics does", v("B", "electronics").v === undefined && v("B", "key").by === "written");
  const up = make((await text("closed")).replace(":tension 0.3", ":tension 0.8"));
  is("A changed: B and A' follow", up.value("B", "tension").v === 0.2 && up.value("A'", "tension").v === 0.8);
  is("the opposite of the middle hardly contrasts, and says so", make("{:sections {:a {:seeks {:t 0.5}} :b {:contrasts :a}}}").value("b", "t").weak === true && !v("B", "tension").weak);
  is("a section inside another has what that one seeks, where it says nothing", P.mixed.value("x", "tension").v === 0.25 && P.mixed.value("x", "tension").by === "inside" && P.mixed.value("z", "tension").v === 0.6 && P.mixed.value("y", "electronics").v === ":listen");
  is("lengths are by comparison; a section's is that of its own", c.length("B") === 2 && c.length("A'") === 1 && P.mixed.length("isles") === 3 && P.mixed.length("A'") === 1);

  // 3 · the order
  is("closed: one way", c.count() === 1 && same(c.draw(), ["A", "B", "A'"]));
  is("four islands: 24 ways; none left out, none twice", P.islands.count() === 24 && [1, 2, 3].every((s) => new Set(P.islands.draw(rng(s))).size === 4));
  is("mixed: the islands in any order, between A and A'", P.mixed.count() === 6 && same(P.mixed.choices(["A"]).map((x) => x.id), ["x", "y", "z"]) && same(P.mixed.choices(["A", "y", "x"]).map((x) => x.id), ["z"]) && same(P.mixed.choices(["A", "y", "x", "z"]).map((x) => x.id), ["A'"]));
  const open = (n, more = "", each = () => "{}") => `{:sections {${"abcdefgh".slice(0, n).split("").map((x) => `:${x} ${each(x)}`).join(" ")}} ${more}}`;
  is("no :order: any order", make(open(5)).count() === factorial(5));
  is("one that may be left out: 24 + 6", make(open(4, "", (x) => (x === "a" ? "{:times [0 1]}" : "{}"))).count() === 30);
  is("a :final ends it, and nothing else does: 1 + 3 + 6 + 6", make(open(4, "", (x) => (x === "b" ? "{:final true}" : "{}"))).count() === 16);
  // against Study 70's own counter, whose rules these are
  const w70 = (n, end, x = {}) => ({ start: "any", end, frags: "abcdefgh".slice(0, n).split("").map((id) => ({ id, next: "any", notes: [[0, 1, 60]], ...(x[id] || {}) })) });
  for (const [k, n, m] of [["after", 3, 4], ["repeat", 2, 4], ["repeat", 3, 3]])
    is(`:end {:${k} ${n}} over ${m} sections: as many ways as Study 70 counts (${make(open(m, `:end {:${k} ${n}}`)).count()})`, make(open(m, `:end {:${k} ${n}}`)).count() === countPerformances(w70(m, { [k]: n }), 20));
  const nots = { a: { not: ["b"] }, c: { not: ["a", "c"] } }, withNot = make(open(4, ":end {:repeat 2}", (x) => (nots[x] ? `{:not #{${nots[x].not.map((y) => ":" + y).join(" ")}}}` : "{}")));
  is(`:not, the same as in Study 70 (${withNot.count()})`, withNot.count() === countPerformances(w70(4, { repeat: 2 }, nots), 20)
    && [["a"], ["c"], ["a", "c"], ["b", "d"], ["a", "a"]].every((p) => same(withNot.choices(p).filter((x) => x.ok).map((x) => x.id), choices70(w70(4, { repeat: 2 }, nots), p))));
  const W = P.ways, after = (...p) => W.choices(p);
  is(`:near and :not refuse with their why (${after("b").filter((x) => !x.ok).map((x) => x.why).join("; ")})`, same(after("b").filter((x) => !x.ok).map((x) => [x.id, x.rule]), [["a", "near"]]) && same(after("a").filter((x) => !x.ok).map((x) => [x.id, x.rule]), [["b", "not"]]));
  is(":times is a limit with :end too: c once", !after("c", "d").some((x) => x.id === "c") && after("d", "d").some((x) => x.id === "d"));
  is("the ways a path leaves are those of what can come, added", (() => { const go = (p, d) => { const n = W.count(p), s = W.choices(p).filter((x) => x.ok).reduce((a, x) => a + W.count([...p, x.id]), W.canEnd(p) ? 1 : 0); return n === s && (!d || W.choices(p).filter((x) => x.ok).every((x) => go([...p, x.id], d - 1))); }; return go([], 3); })());
  notes.push(`ways: ${W.count()} ways through it`);
  is("ways drawn are all allowed, and end where the form lets them", Array.from({ length: 60 }, (_, s) => W.draw(rng(s + 1))).every((p) => W.legal(p) && W.canEnd(p)));
  const seen = {}; const R4 = rng(5); for (let i = 0; i < 6000; i++) { const p = P.mixed.draw(R4).join(""); seen[p] = (seen[p] || 0) + 1; }
  is(`each way as likely (${Object.values(seen).join(" ")} of 6000)`, Object.keys(seen).length === 6 && Object.values(seen).every((n) => Math.abs(n - 1000) < 130));
  const stuck = make(open(3, ":end {:after 3}", (x) => (x === "a" ? "{:not #{:a :b :c}}" : "{}")));
  is("a section nothing can follow: no way on, and it says why", stuck.choices(["a"]).every((x) => !x.ok && x.why) && stuck.count(["a"]) === 0 && stuck.count() === 12 && !stuck.draw(rng(1)).slice(0, 2).includes("a"));
  is("rules that refuse every way are a problem", /no way through/.test(make(open(2, "", () => "{:not #{:a :b}}")).problems.join()));
  const t0 = Date.now(), big = make(open(8, ":end {:repeat 5}")), n = big.count();
  is(`too many to count: it says so (${n}), and still draws one (${Date.now() - t0} ms)`, n === null && big.canEnd(big.draw(rng(2))));

  // 4 · what is wrong is told
  for (const [s, re] of [["{}", /has :sections/], ["{:sections {:a {:returns :b}}}", /:returns names a section/], ["{:sections {:a {:returns :b} :b {:returns :a}}}", /related to itself/],
    ["{:order [:a :a] :sections {:a {}}}", /twice/], ["{:order [:a] :sections {:a {} :b {}}}", /:b is in no order/], ["{:order [:a] :end {:after 1} :sections {:a {}}}", /of an open order/],
    ["{:sections {:a {:seeks {:t 3}}}}", /from 0 to 1/], ["{:sections {:a {:seeks {:t [:+ 0.1]}}}}", /not related/], ["{:sections {:a {:seconds 3}}}", /unknown key :seconds/],
    ["{:order [:a] :sections {:a {:final true}}}", /:final/], ["{:sections {:a {:length :b} :b {:length :a}}}", /measured by itself/], ["{:sections {:a {:times [2 1]}}}", /:times/]])
    is(`told: ${make(s).problems[0]}`, re.test(make(s).problems.join("; ")));
  is("told of a realization that says where to go", /form's to say/.test(R.problems(c, { sections: { A: { on: [{ to: "B" }] } } }).join()));

  // 5 · what a gesture writes
  const ok = (f) => { const p = F.make(f); if (p.problems.length) notes.push("problem: " + p.problems.join("; ")); return p; };
  const e1 = ok(E.seek(c, "A'", "tension", 0.45)), e2 = ok(E.seek(c, "B", "density", 0.5)), e3 = ok(E.seek(e2, "B", "density", undefined));
  is("dragged in a return: a change is written, so it goes on following", same(e1.section("A'").seeks.tension, [":+", 0.15]) && ok(E.seek(e1, "A", "tension", 0.5)).value("A'", "tension").v === 0.65);
  is("dragged in a contrast: the number is written; let go, it is worked out again", e2.value("B", "density").by === "written" && e3.value("B", "density").by === "contrasts" && same(e3.form, c.form));
  const e4 = ok(E.relate(c, "B", "grows-from", "A")), e5 = ok(E.relate(c, "B", null));
  is("another relation: its numbers worked out from it, its key kept", e4.value("B", "tension").v === 0.3 && e4.value("B", "key").v === "F");
  is("no relation: what it sought is written", e5.value("B", "tension").v === 0.7 && e5.value("B", "tension").by === "written");
  is("a length, a rule, a section refused after it", ok(E.weigh(c, "B", 3)).length("B") === 3 && ok(E.rule(P.islands, "b", "times", [0, 1])).count() === 30 && ok(E.forbid(P.islands, "a", "b")).count() === 18 && same(E.forbid(ok(E.forbid(P.islands, "a", "b")), "a", "b"), P.islands.form));
  const o1 = ok(E.turn(c, c.tree)), o2 = F.make(E.turn(W, W.tree)), isles = P.mixed.tree.kids[1], o3 = ok(E.end(P.mixed, isles, { after: 2 })), o4 = ok(E.turn(P.mixed, isles));
  is("an order opened; one fixed, without its end, that its own rules refuse, and it is told; one inside another", o1.count() === 6 && !o2.form.end && /no way/.test(o2.problems[0]) && o3.count() === 9 && o4.count() === 1);
  const bare = make("{:order [:a #{:b :c}] :sections {:a {} :b {} :c {}}}"), b2 = ok(E.end(bare, bare.tree.kids[1], { after: 3 }));
  is("an end given to a set with none: written beside it", b2.count() === 8 && /\{:order #\{:b :c\} :end \{:after 3\}\}/.test(F.write(b2.form)));
  const [f6, name] = E.add(c), g1 = ok(E.remove(c, "A"));
  is(`a section added, :${name}, and one taken away: those related to it keep what they sought`, ok(f6).ids.at(-1) === name && same(g1.ids, ["B", "A'"]) && g1.value("B", "tension").v === 0.7 && g1.length("B") === 2);
  is("the last island taken away takes the section that held it", same(["x", "y", "z"].reduce((p, id) => ok(E.remove(p, id)), P.mixed).ids, ["A", "A'"]));
  is("nothing given was changed", same(F.read(await text("closed")), c.form) && same(F.read(await text("mixed")), P.mixed.form));

  // 6 · live, on Study 90's engine
  const attack = [{ event: "onset/attack" }];
  const l = R.live(c, L.closed); l.start(); l.begin(0);
  is("live: A, with its lines, its instruction and what it seeks", l.now === "A" && l.perf.lines()["@drone"].pin === 12 && l.perf.shows().all === "long notes, ppp" && Math.abs(l.perf.lines()["@drone"].sent[1] - 0.34) < 1e-9);
  l.step(attack, 3); is("an attack too early does not count", l.now === "A" && l.perf.log.at(-1).kind === "early");
  l.step(attack, 8); is("one in its window goes on to B: the plan says where", l.now === "B" && l.perf.lines()["@drone"].pin === 7);
  l.at(31); is("nothing heard in B: not yet", l.now === "B"); l.at(32); is("at its most, 24 s, it goes on anyway", l.now === "A'");
  l.at(44); is("and ends", l.ended && l.perf.lines()["@drone"].mute && same(l.visits.map((x) => [x.id, x.t]), [["A", 0], ["B", 8], ["A'", 32], ["end", 44]]));
  is("the form it was played on is one Study 90 finds nothing wrong with", !problems90(l.perf.form).length);

  const s = R.live(P.islands, L.islands); s.start(); s.begin(0); s.step(attack, 1); s.at(100);
  is("islands: nothing moves by itself", s.now === null && s.choices().length === 4);
  for (const id of ["c", "a", "d"]) s.go(id, 101);
  is("taken by hand, in any order", same(s.path, ["c", "a", "d"]) && same(s.choices().map((x) => x.id), ["b"]) && !s.canEnd());
  s.go("a", 102); is(`one the order has no place for is taken too, with its warning (${s.visits.at(-1).against})`, s.now === "a" && s.visits.at(-1).against);

  const m = R.live(P.mixed, L.mixed), quiet = [{ event: "onset/silence", seconds: 4 }]; m.start(); m.go("A", 0); m.at(15);
  is("mixed: after A's 15 s, three can come, and time does not choose", m.now === "A" && m.choices().length === 3);
  m.go("y", 16); m.step(quiet, 21); is("a silence cannot say which of two: they are offered", m.now === "y" && m.perf.open(21).filter((o) => o.offered).length === 2);
  m.go("x", 22); m.go("z", 30); m.step(quiet, 36); is("only one can come: the silence goes on to it", m.now === "A'");

  const plays = (seed) => { const w = R.live(W, { ...L.ways, draws: seed }); w.start(); w.go("d", 0); for (let t = 1; t < 400 && !w.ended; t++) w.at(t); return w; };
  const w1 = plays(7), w2 = plays(7);
  is(`ways: drawn, it goes to its end by itself, by the rules (${w1.path.join(" ")})`, w1.ended && W.legal(w1.path) && W.canEnd(w1.path));
  is("the same seed, the same way; another, another", same(w1.path, w2.path) && [1, 2, 3].some((x) => !same(plays(x).path, w1.path)));
  const ref = R.live(W, L.ways); ref.start(); ref.go("a", 0); ref.go("b", 5); is(`a refused one taken by hand stays, with the rule it breaks (${ref.visits[1].against})`, ref.now === "b" && /not :b/.test(ref.visits[1].against));
  const redo = R.again(up, L.closed, l.visits.slice(0, 2), 10);
  is("the plan changed while it is played: the same sections at the same times, and it is heard", redo.now === "B" && redo.visits[1].t === 8 && Math.abs(redo.perf.lines()["@drone"].sent[1] - 0.26) < 1e-9);

  // 7 · on a timeline
  const tl = R.timeline(c, L.closed, c.draw(), { length: 64 });
  is("timeline: 64 steps shared out by weight", same(tl.spans, [{ id: "A", at: 0, length: 16 }, { id: "B", at: 16, length: 32 }, { id: "A'", at: 48, length: 16 }]));
  is("a key where a section pins a line", same(tl.timeline.tracks, { "@drone": [[0, ["s1", 12]], [16, ["s1", 7]], [48, ["s1", 12]]], "@motif": [[16, ["s1", 2]], [48, ["s1", 3]]] }));
  const back = perform90(fromTimeline(tl.timeline)); back.start(); const pins = []; for (let t = 0; t <= 50; t++) { back.at(t); if ([0, 20, 50].includes(t)) pins.push(back.lines()["@drone"].pin); }
  is("Study 90 plays that timeline: the same versions", same(pins, [12, 7, 12]));
  is(`what a timeline cannot hold is told (${tl.lost.map((x) => x.what).join(" ")})`, [":send", ":mute", ":unmute", ":show", ":on"].every((x) => tl.lost.some((y) => y.what === x && y.why && y.in.length)));

  // 8 · the drawing
  const d = layout(P.mixed, 900), at = Object.fromEntries(d.sections.map((x) => [x.id, x]));
  is("drawn: as wide as they weigh, as tall as they are tense, none over another", at.A.w > at["A'"].w && at.A.h > at.x.h && d.sections.every((x, i, a) => !i || a[i - 1].x + a[i - 1].w < x.x) && at["A'"].x + at["A'"].w <= 900);
  is("an open order has its ground, a fixed one its line", d.grounds.length === 1 && d.joins.length === 2 && d.arcs.length === 3);
  return { results, notes };
}

export function report({ results, notes }) {
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  const bad = results.filter((r) => !r[1]).length; console.log(`${results.length - bad} / ${results.length}`); return bad ? 1 : 0;
}
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("102-form-plan/tests/kernel.mjs")) process.exit(report(await run()));
