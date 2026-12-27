// SPDX-License-Identifier: MPL-2.0
// Study 83 · plan: the tests of plan.mjs, and of the two plans — Study 80's duet and Study 81's transposing exercise —
// run as plans. In the browser (tests/kernel.html) and in Node:
//   node -e 'import("./studies/83-plan/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import * as P from "../kairotic/plan.mjs";
import * as A from "../../80-answer/kairotic/answer.mjs";
import * as Ear from "../../78-listen/kairotic/ear.mjs";
import * as S from "../../78-listen/tests/streams.mjs";
import * as X from "../../81-exercises/kairotic/exercise.mjs";
import * as R from "../../81-exercises/kairotic/rubric.mjs";

const here = (p) => new URL(p, import.meta.url);
const J = (x) => JSON.stringify(x);
export const PLANS = ["duet", "transpose-second", "sight-lesson", "ensemble"];

/** Runs the duet plan on some notes, as Study 80's answerer does: the ear's events, a moment at a time. → the steps
 *  in which a transition was taken. */
export function duet(plan, notes, listen) {
  const L = Ear.listener(listen), M = P.machine(plan), out = [];
  const moment = (evs) => { if (evs.length) { const r = M.step(evs, evs[0].t); if (r.taken) out.push(r); } };
  for (const n of [...notes].sort((a, b) => a.t - b.t || a.midi - b.midi)) moment(L.note(n));
  moment(L.at(Infinity));
  return out;
}

/** Runs an exercise's plan with a made performance for each play state (by the state's name, a recipe of Study 81's;
 *  :as-written plays the notes as written where the state transposes). → the states it went through. */
export function exercise(plan, ex, mat, recipes, instruments) {
  const M = P.machine(plan), path = [M.state], judged = [];
  for (let guard = 0; guard < 20 && !plan.states[M.state].final; guard++) {
    const st = plan.states[M.state];
    if (st.phase === "read") { M.at(st.seconds); }
    else {
      const o = { tempo: st.tempo, quartersPerBar: mat.quartersPerBar, pickup: mat.pickup };
      const rec = recipes[M.state] || {}, evs = X.expected(ex, mat, st);
      const played = R.perform(rec["as-written"] ? X.expected(ex, mat) : evs, rec, { ...o, seed: 3 });
      const j = R.judge(evs, played, { ...o, rubric: ex.rubric });
      judged.push(j.total);
      M.step([{ event: "rubric/judged", total: j.total, pulse: j.pulse, structural: j.structural, surface: j.surface }], 0);
    }
    path.push(M.state);
  }
  return { path, judged };
}

export async function run() {
  const results = [], notes = [];
  const is = (what, ok) => results.push([what, !!ok]);
  const plans = {};
  for (const f of PLANS) plans[f] = readEdn(await readText(here(`../plans/${f}.edn`)));
  const listen = readEdn(await readText(here("../../78-listen/listen.edn")));
  const strategies = readEdn(await readText(here("../../80-answer/strategies.edn")));
  const instruments = readEdn(await readText(here("../../81-exercises/instruments.edn")));
  const levels = readEdn(await readText(here("../../81-exercises/levels.edn")));
  const corpus = JSON.parse(await readText(here("../../_shared/chorales/phrases.json")));
  const ex = X.withLevel(readEdn(await readText(here("../../81-exercises/exercises/transpose-second.edn"))), levels);

  // ── a plan read and checked ──
  for (const f of PLANS) is(`${f}.edn: no problems`, P.problems(plans[f]).length === 0);
  for (const f of PLANS) for (const t of plans[f].tests || []) {
    const r = P.runTest(plans[f], t);
    is(`${f}.edn, its test :${r.id}: ends in ${r.paths.join(" + ")}${t.actions !== undefined ? `, ${r.actions} action(s)` : ""}`, r.ok);
  }
  const tp = plans["transpose-second"];
  const broken = { ...tp, initial: "nowhere", mood: 1, states: { ...tp.states,
    read: { ...tp.states.read, on: [{ when: { event: "after", seconds: 1 }, to: "play" }, { when: { event: "time/after" } }, { when: { event: "x/y" }, to: "elsewhere", colour: "red" }] } } };
  const ps = P.problems(broken);
  is("problems said: an unknown key, :initial not a state, an event without a namespace, a transition that does nothing, a :to not a state, an unknown key in a transition",
     ["unknown key :mood", ":initial :nowhere", "the event :after has no namespace", "neither :to nor :do", ":to :elsewhere", "unknown key :colour"].every((s) => ps.some((p) => p.includes(s))));

  // ── 1. events namespaced, 2. transitions in a vector: Study 80's file as a plan ──
  is("Study 78's ear says :ear/phrase-end and :ear/key-change", Ear.hear(S.YO_IN.notes, listen).map((e) => e.event).filter((v, i, a) => a.indexOf(v) === i).sort().join() === "ear/key-change,ear/phrase-end");
  is("strategies.edn made into a plan is duet.edn (fromStrategies)", J(P.canon(P.fromStrategies(strategies))) === J(P.canon(plans.duet)));
  is("…one state, never left: every transition without :to, with a :do", plans.duet.states.duet.on.every((t) => t.to === undefined && t.do && t.do.engine));

  // ── 3. which of those that hold: the state's :choose — Study 80's chooser, to the letter ──
  for (const st of S.STREAMS) {
    const ours = duet(plans.duet, st.notes, listen), theirs = A.duet(st.notes, listen, strategies);
    is(`${st.name}: the plan answers as Study 80 does, strategy for strategy and when (${ours.map((r) => r.taken).join(" ")})`,
       J(ours.map((r) => [r.taken, r.actions[0] && r.actions[0].engine, r.actions[0] && r.actions[0].t])) === J(theirs.map((a) => [a.strategy, a.engine, a.t])));
  }
  const first = { "plan/id": "x", initial: "s", states: { s: { on: [{ id: "a", when: { event: "x/e" }, do: { engine: "a" } }, { id: "b", when: { event: "x/e" }, do: { engine: "b" } }] } } };
  const m1 = P.machine(first);
  is("without :choose, the first that holds (statecharts), every time", [1, 2, 3].every(() => m1.step([{ event: "x/e" }]).taken === "a"));
  const chosen = P.machine({ ...first, states: { s: { ...first.states.s, choose: { seed: 3 } } } });
  const seq = Array.from({ length: 8 }, () => chosen.step([{ event: "x/e" }]).taken);
  is(`with :choose, Study 80's draw, never the same twice in a row (${seq.join("")})`, seq.every((x, i) => i === 0 || x !== seq[i - 1]));
  const pri = P.machine({ ...first, states: { s: { choose: {}, on: [first.states.s.on[0], { ...first.states.s.on[1], priority: 1, repeat: true }] } } });
  is("…the highest :priority wins", Array.from({ length: 5 }, () => pri.step([{ event: "x/e" }]).taken).every((x) => x === "b"));
  const oth = P.machine({ ...first, states: { s: { choose: { otherwise: "silence" }, on: first.states.s.on } } });
  is("…nothing holds: :otherwise", oth.step([{ event: "x/other" }]).actions[0].engine === "silence");

  // ── 4. a moment, one step ──
  const two = { "plan/id": "x", initial: "s", states: { s: { choose: { seed: 1, repeat: true }, on: [
    { id: "ground", when: { event: "ear/key-change" }, do: { engine: "ison" }, weight: 5 },
    { id: "echo", when: { event: "ear/phrase-end" }, do: { engine: "echo" }, weight: 1 }] } } };
  const together = P.machine(two).step([{ event: "ear/phrase-end", t: 4 }, { event: "ear/key-change", t: 4 }], 4);
  const apart = P.machine(two), a1 = apart.step([{ event: "ear/phrase-end" }]), a2 = apart.step([{ event: "ear/key-change" }]);
  is(`a phrase's end and the key change it told, at one moment: one step, one answer (${together.taken}, of ${together.candidates.join(" ")})`, together.actions.length === 1 && together.candidates.length === 2);
  is("…one at a time they would give two", a1.actions.length === 1 && a2.actions.length === 1);

  // ── time: a state's :time/after ──
  const tm = P.machine(tp, { t: 0 });
  is("a read state waits its seconds: nothing at 29 s, the next state at 30 s, once", tm.at(29).to === null && tm.at(30).to === "play" && tm.state === "play" && tm.at(60).to === null);

  // ── Study 81's exercise as a plan ──
  const lin = P.fromExercise(ex);
  is("the exercise made into a plan (fromExercise): a state a phase, in order, with its data, then :done", J(Object.keys(lin.states)) === J(["read", "play", "play-2", "again", "done"]) &&
     lin.states["play-2"].transpose === "M2" && lin.states["play-2"].show === "substitute" && lin.states.read.flows.read.seconds === 30 && lin.states.read.on[0].when.event === "flow/end" && P.problems(lin).length === 0);
  is("…and it is the hand-written plan, branch and all: the exercise names its branch (:id :again) and goes to it (:on)", J(P.canon(tp.states)) === J(P.canon(lin.states)) && J(P.canon(tp.views)) === J(P.canon(ex.views)) && tp.initial === lin.initial);
  const plain = { ...ex, phases: ex.phases.filter((p) => p.id !== "again").map(({ on, ...p }) => p) };
  const pl = P.fromExercise(plain);
  is("…without :id and :on, the linear plan it always was (a phase, the next, :done)", J(Object.keys(pl.states)) === J(["read", "play", "play-2", "done"]) && pl.states["play-2"].on.length === 2 && pl.states["play-2"].on[0].to === "done" && pl.states["play-2"].on[1].when.event === "user/again" && pl.states["play-2"].on[1].to === "play-2");
  const twice = { ...ex, phases: [ex.phases[0], { ...ex.phases[1], id: "first", on: [{ when: { event: "rubric/judged", total: [">=", 0.9] }, to: "done" }] }, ...ex.phases.slice(2)] };
  const tw = P.fromExercise(twice);
  is("…a branch may leave early (:to :done), and the way on is still there after it", J(tw.states.first.on.map((t) => t.to)) === J(["done", "play", "first"]) && tw.states.again.on[0].to === "done");
  is("the exercise checks its :on as the plan it runs as: a :to that is no phase is said", X.problems({ ...ex, phases: [ex.phases[0], { ...ex.phases[1], on: [{ when: { event: "rubric/judged" }, to: "nowhere" }] }] }, instruments).some((p) => p.includes("as a plan") && p.includes(":to :nowhere")));
  const mat = X.material(ex, 4, corpus, instruments);
  const ok = exercise(tp, ex, mat, {}, instruments);
  is(`played well: read → play → play-2 → done (${ok.path.join(" → ")}; totals ${ok.judged.join(", ")})`, J(ok.path) === J(["read", "play", "play-2", "done"]));
  const bad = exercise(tp, ex, mat, { "play-2": { "as-written": true } }, instruments);
  is(`the transposition played as written: judged low, and once more, slower (${bad.path.join(" → ")}; totals ${bad.judged.join(", ")})`, J(bad.path) === J(["read", "play", "play-2", "again", "done"]) && bad.judged[1] < 0.6 && tp.states.again.tempo < tp.states["play-2"].tempo);
  notes.push(`duet on ${S.STREAMS.length} streams of Study 78 · transposing exercise: ${ok.path.join("→")} / ${bad.path.join("→")}`);
  // ── a gesture on the instrument (Study 81): :user/again takes a phase from its start, unjudged ──
  {
    const m = P.machine(lin, { t: 0 }); m.at(30); m.step([{ event: "rubric/judged", total: 0.9 }], 40);
    const r = m.step([{ event: "user/again" }], 45);
    is(`:user/again in the transposition: the same phase again (${r.to}), and the plan goes on from there as before`, r.to === "play-2" && m.state === "play-2" && m.step([{ event: "rubric/judged", total: 0.9 }], 60).to === "done");
    const m2 = P.machine(lin, { t: 0 }); m2.at(10);
    is("…while reading: the reading from its start, its flow again (30 s from then)", m2.step([{ event: "user/again" }], 10).to === "read" && m2.at(39).to === null && m2.at(40).to === "play");
  }
  // ── ranks, paths, regions, a run forked (dsim's model, #614) ──
  {
    const two = { initial: "a", states: { a: { on: [{ when: { event: "x/one" }, to: "b" }] }, b: { on: [{ when: { event: "x/two" }, to: "c" }] }, c: { final: true } } };
    let m = P.machine(two); m.step([{ event: "x/two", rank: 1 }, { event: "x/one", rank: 0 }], 1);
    is(`ranks: a moment taken rank by rank — x/one (rank 0) leaves a, then x/two (rank 1) meets b (${m.paths})`, m.state === "c");
    m = P.machine(two); m.step([{ event: "x/two" }, { event: "x/one" }], 1);
    is(`…without ranks, one rank: tested together, one transition (${m.paths})`, m.state === "b");
    is("byRank: numbers and vectors, level by level, none is 0", JSON.stringify(P.byRank([{ e: 1, rank: [1, 2] }, { e: 2 }, { e: 3, rank: [1] }, { e: 4, rank: -1 }]).map((g) => g.map((x) => x.e))) === "[[4],[2],[3],[1]]");

    const lesson = { initial: "lesson", states: {
      lesson: { initial: "read", states: {
                  read: { on: [{ when: { event: "time/after", seconds: 2 }, to: "play" }] },
                  play: { on: [{ when: { event: "rubric/judged", total: ["<", 0.6] }, to: "read" }, { when: { event: "rubric/judged" }, to: "end" }, { id: "inner", when: { event: "user/quit" }, to: "play" }] },
                  end: { final: true } },
                on: [{ when: { event: "plan/done" }, to: "next" }, { id: "outer", when: { event: "user/quit" }, to: "bye" }] },
      next: { final: true }, bye: { final: true } } };
    is("a compound state checks", P.problems(lesson).length === 0);
    m = P.machine(lesson);
    is(`paths: a compound state is entered at its :initial (${m.paths})`, m.paths.join() === "lesson/read" && m.state === "read");
    let r = m.at(2);
    is(`…its states' clocks: after 2 s, lesson/play (${m.paths})`, m.paths.join() === "lesson/play" && r.to === "play" && r.toPath === "lesson/play");
    r = m.step([{ event: "rubric/judged", total: 0.9 }], 5);
    is(`…its leaf :final: :plan/done, and the transition of the state that holds it takes it on (${m.paths}; ${r.steps.map((s) => s.from.join("/") + "→" + s.to.join("/")).join(", ")})`, m.paths.join() === "next" && m.done && r.steps.length === 2);
    m = P.machine(lesson); m.at(2); r = m.step([{ event: "user/quit" }], 3);
    is(`…the inner transition first (statecharts): :inner, not :outer (${r.taken})`, r.taken === "inner" && m.paths.join() === "lesson/play");
    m = P.machine(lesson); r = m.step([{ event: "user/quit" }], 1);
    is(`…and the outer one from any state inside: lesson/read → bye (${m.paths})`, r.taken === "outer" && m.paths.join() === "bye" && m.done);

    const ensemble = { initial: "ensemble", states: {
      ensemble: { regions: {
                    strings: { initial: "wait", states: { wait: { on: [{ when: { event: "cue/strings" }, to: "play" }] }, play: { on: [{ when: { event: "cue/stop" }, to: "end" }] }, end: { final: true } } },
                    winds: { initial: "wait", states: { wait: { on: [{ when: { event: "cue/winds" }, to: "play" }] }, play: { on: [{ when: { event: "cue/stop" }, to: "end" }] }, end: { final: true } } } },
                  on: [{ when: { event: "plan/done" }, to: "after" }] },
      after: { final: true } } };
    is("a parallel state checks; a region without its :initial does not", P.problems(ensemble).length === 0 &&
       P.problems({ ...ensemble, states: { ...ensemble.states, ensemble: { regions: { x: { initial: "no", states: { a: {} } } } } } }).some((p) => p.includes("region :x")));
    m = P.machine(ensemble);
    is(`regions: a parallel state is entered in each region (${m.paths})`, m.paths.join() === "ensemble/strings/wait,ensemble/winds/wait");
    m.step([{ event: "cue/strings" }], 1);
    is(`…each region on its own: the strings play, the winds wait (${m.paths})`, m.paths.join() === "ensemble/winds/wait,ensemble/strings/play");
    m.step([{ event: "cue/winds" }], 2);
    r = m.step([{ event: "cue/stop" }], 3);
    is(`…one event, a transition in each region; both :final, the parallel state done (${m.paths})`, m.paths.join() === "after" && r.steps.length === 3);

    const pathTo = { initial: "a", states: { a: { on: [{ when: { event: "x/y" }, to: ["b", "deep"] }] }, b: { initial: "top", states: { top: {}, deep: {} } } } };
    m = P.machine(pathTo); m.step([{ event: "x/y" }], 1);
    is(`a :to written as a path goes past the :initial (${m.paths})`, m.paths.join() === "b/deep");
    is("a :to that resolves to nothing is said, in a nested state too", P.problems({ initial: "a", states: { a: { initial: "x", states: { x: { on: [{ when: { event: "x/y" }, to: "nowhere" }] } } } } }).some((p) => p.includes("state :a/x") && p.includes(":to :nowhere")));

    m = P.machine(tp); m.at(30); m.step([{ event: "rubric/judged", total: 0.8 }], 60);
    m.step([{ event: "rubric/judged", total: 0.4 }], 90);
    const k = m.inputs.length - 1, branch = m.fork(k);
    branch.step([{ event: "rubric/judged", total: 0.9 }], 90);
    is(`fork: the run again up to the step that decided, then another verdict — ${m.state} there, ${branch.state} here`, m.state === "again" && branch.state === "done" && branch.inputs.length === k + 1);
    is("…the same inputs, the same run (the seed's draws too)", JSON.stringify(m.fork().log) === JSON.stringify(m.log));
  }

  // ── flows: what is alive in a state (dsim's flows, #614) ──
  {
    let m = P.machine(tp, { t: 0 }), f = m.flows(12)[0];
    is(`the reading a finite flow: entered with the state, 30 → 0 s (at 12 s: p ${f.p.toFixed(2)}, ${f.value} s left)`, f.name === "read" && f.state === "read" && Math.abs(f.p - 0.4) < 1e-9 && f.value === 18);
    let r = m.at(29.9);
    is("…not over before its time", m.state === "read" && !r.steps.length);
    r = m.at(30);
    is(`…over at 30 s: :flow/end, and the way on (${r.steps.map((s) => s.taken === null ? s.from.join("/") + "→" + s.to.join("/") : s.taken)})`, m.state === "play" && m.flows(30).length === 0);
    m = P.machine(tp, { t: 0 }); r = m.end("read", 7);
    is("…stopped early, end(\"read\"): the reading is over at 7 s", m.state === "play" && r.event.flow === "read" && r.event.ended === true);
    is("…and a fork replays the end too", m.fork().state === "play");
    const ramp = { initial: "a", states: { a: { flows: { tempo: { seconds: 4, from: 60, to: 80, every: 1 }, drone: {} },
                                                on: [{ id: "tick", when: { event: "flow/sample", flow: "tempo" }, do: { engine: "tempo" } },
                                                     { when: { event: "flow/end", flow: "drone" }, to: "b" }] }, b: { final: true } } };
    is("a flow checks; a bad one is said", P.problems(ramp).length === 0 && P.problems({ initial: "a", states: { a: { flows: { x: { seconds: 0, step: 1 } } } } }).length === 2);
    m = P.machine(ramp, { t: 0 });
    const ticks = [1, 2, 2.5, 3, 4, 5].map((t) => m.at(t).actions.length).join("");
    is(`a ramp (:from 60 :to 80, :every 1 s): a :flow/sample each second, then over (${ticks})`, ticks === "110110" && m.flows(4).find((x) => x.name === "tempo").value === 80);
    is("an infinite flow (no :seconds): its seconds, until it is ended", m.flows(9).find((x) => x.name === "drone").p === null && m.flows(9).find((x) => x.name === "drone").value === 9 && m.state === "a");
    m.end("drone", 9);
    is("…ended: the state left, its flows gone", m.state === "b" && m.flows(10).length === 0);
  }

  // ── :replay: the same phase again, a few times at most (dsim's wq-replay with a predicate, #614) ──
  {
    const rx = { ...ex, phases: [ex.phases[0], { ...ex.phases[1], replay: { while: { total: ["<", 0.6] }, max: 2 } }, ...ex.phases.slice(2)] };
    is("an exercise with :replay checks; on a read phase it is said", X.problems(rx, instruments).length === 0 &&
       X.problems({ ...ex, phases: [{ ...ex.phases[0], replay: { max: 1 } }, ...ex.phases.slice(1)] }, instruments).some((p) => p.includes(":replay")));
    const pl = P.fromExercise(rx), tr = pl.states.play.on[0];
    is("…made a transition to its own phase with :max, before the way on", tr.id === "replay" && tr.to === "play" && tr.max === 2 && tr.when.total[1] === 0.6 && pl.states.play.on[1].to === "play-2");
    const path = (totals) => { const m = P.machine(pl, { t: 0 }); m.at(30); for (const t of totals) m.step([{ event: "rubric/judged", total: t }], 40); return m.log.filter((e) => e.event === "plan/enter").map((e) => e.state).join(" "); };
    is(`badly three times: played twice more, then on (${path([0.3, 0.3, 0.3])})`, path([0.3, 0.3, 0.3]) === "read play play play play-2");
    is(`well at the second: on at once (${path([0.3, 0.9])})`, path([0.3, 0.9]) === "read play play play-2");
    is("a :max that is not a whole number over 0 is said", P.problems({ initial: "a", states: { a: { on: [{ when: { event: "x/y" }, to: "a", max: 0 }] } } }).some((p) => p.includes(":max")));
  }

  // ── by hand, with a :when: offered, never taken by itself (Study 98) ──
  {
    const pages = { initial: "a", states: {
      a: { on: [{ id: "on", when: { event: "x/heard" }, by: "hand", to: "b", why: "you heard it" }, { id: "help", when: { event: "x/said", right: false }, by: "hand", to: "b" },
                { id: "more", when: { event: "x/said", right: true }, by: "hand", to: "a" }, { id: "any", by: "hand", to: "b" }] },
      b: { choose: { seed: 1 }, on: [{ id: "back", when: { event: "x/heard" }, by: "hand", to: "a" }, { id: "own", when: { event: "x/left" }, to: "a" }] } } };
    const m = P.machine(pages), off = (t) => m.open(t).filter((o) => o.offered).map((o) => o.id).join();
    is("by hand with a :when: no problems, and nothing offered yet", P.problems(pages).length === 0 && off(0) === "");
    const r = m.step([{ event: "x/heard" }], 1);
    is(`…its event offers it, and nothing moves (${m.paths} · ${off(1)} · ${r.offered[0].why})`, m.paths.join() === "a" && r.taken === null && off(1) === "on" && r.offered.length === 1 && r.offered[0].why === "you heard it");
    m.step([{ event: "x/said", right: false }], 2);
    is(`…another kind of event adds to it (${off(2)})`, off(2) === "on,help");
    m.step([{ event: "x/said", right: true }], 3);
    is(`…the same kind says it anew (${off(3)})`, off(3) === "on,more");
    is("…a copy of the run offers the same", m.fork().open(3).filter((o) => o.offered).map((o) => o.id).join() === "on,more");
    m.step([{ event: "user/go", state: "a", tr: "on" }], 4);
    is(`…taken by hand, and the offers gone with the state (${m.paths} · ${off(4)})`, m.paths.join() === "b" && off(4) === "");
    m.step([{ event: "x/heard" }], 5);
    is("…a state with a chooser offers too, and does not choose it", m.paths.join() === "b" && off(5) === "back");
    m.step([{ event: "user/go", state: "b", tr: "back" }], 6);
    is("…and is left by hand", m.paths.join() === "a");
    const w = P.machine({ initial: "a", states: { a: { on: [{ window: [2, 4], when: { event: "x/heard" }, by: "hand", to: "b" }] }, b: {} } }), o = (t) => w.open(t).some((x) => x.offered);
    w.step([{ event: "x/heard" }], 1); const early = o(1); w.at(2.5); w.step([{ event: "x/heard" }], 3); const inside = o(3); w.at(9);
    is("…with a window: offered inside it only, and its max does not take it", !early && inside && w.paths.join() === "a");
  }

  // ── a nested plan drawn: its leaves in a row, frames around what holds them ──
  {
    const lesson = { initial: "lesson", states: {
      lesson: { initial: "read", states: { read: { on: [{ when: { event: "time/after", seconds: 2 }, to: "play" }] }, play: { on: [{ when: { event: "rubric/judged" }, to: "end" }] }, end: { final: true } },
                on: [{ when: { event: "plan/done" }, to: "next" }, { when: { event: "user/quit" }, to: "bye" }] },
      next: { final: true }, bye: { final: true } } };
    const L = P.layout(lesson);
    is(`nested: the leaves in a row by their paths (${L.nodes.map((n) => n.id)})`, L.nodes.map((n) => n.id).join() === "lesson/read,lesson/play,lesson/end,next,bye" && L.nodes[0].name === "read");
    const f = L.frames[0];
    is("…the compound state a frame around its three states, its name above", L.frames.length === 1 && f.id === "lesson" && f.x < L.nodes[0].x && f.x + f.w > L.nodes[2].x + L.w && f.y < L.nodes[0].y);
    is(`…its own transitions arrows from the frame (${L.edges.map((e) => `${e.from}>${e.to}:${e.kind}`).join(" ")})`, L.edges.some((e) => e.from === "lesson" && e.to === "next" && e.kind === "next") && L.edges.some((e) => e.from === "lesson" && e.to === "bye" && e.kind === "over"));
    const E = P.layout({ initial: "ens", states: { ens: { regions: { a: { initial: "x", states: { x: {} } }, b: { initial: "y", states: { y: {} } } } } } });
    is("regions: a frame for the parallel state and one for each region, inside it", E.frames.map((g) => `${g.id}:${g.kind}`).join() === "ens:parallel,ens/a:region,ens/b:region" && E.frames[0].x < E.frames[1].x && E.frames[0].y < E.frames[1].y);
  }

  // ── the plan drawn: a lens of it ──
  {
    const L = P.layout(tp), ids = L.nodes.map((n) => n.id).join();
    is(`drawn in the order the plan reaches its states (${ids})`, ids === "read,play,play-2,again,done" && L.nodes[0].initial && L.nodes[4].final && L.nodes.every((n, i) => i === 0 || n.x > L.nodes[i - 1].x));
    const ar = L.edges.map((e) => `${e.from}>${e.to}:${e.kind}`).join(" ");
    is(`the way on is "next", the branch "next" to :again, and :again over to :done (${ar})`, ar === "read>play:next play>play-2:next play-2>again:next play-2>done:over again>done:next");
    is("the arrows say their :when in words", L.edges[0].label === ":read over" && L.edges.find((e) => e.id === "again").label === "rubric/judged · total < 0.6");
    const D = P.layout(P.fromStrategies(strategies));
    is(`the duet: one state, its seven strategies loops with what they do (${D.loops.duet.map((l) => l.does).join(" ")})`, D.nodes.length === 1 && D.edges.length === 0 && D.loops.duet.length === 7 && D.loops.duet.every((l) => l.does) && D.height > D.loops.duet.length * 16);
    const back = P.layout({ initial: "a", states: { a: { on: [{ when: { event: "x/y" }, to: "b" }] }, b: { on: [{ when: { event: "x/z" }, to: "a" }] } } });
    is("a transition back is drawn below", back.edges[1].kind === "back" && back.height > back.nodes[0].y + back.h);
    is("whenWords: between, in, none, any, nested", P.whenWords({ event: "ear/phrase-end", density: ["between", 1, 3], close: ["in", "open", "held"], match: null, shape: "any", "key-recent": { scale: "in" } }) ===
       "ear/phrase-end · density 1–3 · close ∈ open held · match none · shape any · key-recent {scale = in}");
  }

  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  console.log(results.map(([w, ok]) => (ok ? "  ok   " : "  FAIL ") + w).join("\n"));
  console.log(notes.map((s) => "  · " + s).join("\n"));
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}
