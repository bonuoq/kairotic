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
export const PLANS = ["duet", "transpose-second"];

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
     lin.states["play-2"].transpose === "M2" && lin.states["play-2"].show === "substitute" && lin.states.read.on[0].when.seconds === 30 && P.problems(lin).length === 0);
  is("…and it is the hand-written plan, branch and all: the exercise names its branch (:id :again) and goes to it (:on)", J(P.canon(tp.states)) === J(P.canon(lin.states)) && J(P.canon(tp.views)) === J(P.canon(ex.views)) && tp.initial === lin.initial);
  const plain = { ...ex, phases: ex.phases.filter((p) => p.id !== "again").map(({ on, ...p }) => p) };
  const pl = P.fromExercise(plain);
  is("…without :id and :on, the linear plan it always was (a phase, the next, :done)", J(Object.keys(pl.states)) === J(["read", "play", "play-2", "done"]) && pl.states["play-2"].on.length === 1 && pl.states["play-2"].on[0].to === "done");
  const twice = { ...ex, phases: [ex.phases[0], { ...ex.phases[1], id: "first", on: [{ when: { event: "rubric/judged", total: [">=", 0.9] }, to: "done" }] }, ...ex.phases.slice(2)] };
  const tw = P.fromExercise(twice);
  is("…a branch may leave early (:to :done), and the way on is still there after it", J(tw.states.first.on.map((t) => t.to)) === J(["done", "play"]) && tw.states.again.on[0].to === "done");
  is("the exercise checks its :on as the plan it runs as: a :to that is no phase is said", X.problems({ ...ex, phases: [ex.phases[0], { ...ex.phases[1], on: [{ when: { event: "rubric/judged" }, to: "nowhere" }] }] }, instruments).some((p) => p.includes("as a plan") && p.includes(":to :nowhere")));
  const mat = X.material(ex, 4, corpus, instruments);
  const ok = exercise(tp, ex, mat, {}, instruments);
  is(`played well: read → play → play-2 → done (${ok.path.join(" → ")}; totals ${ok.judged.join(", ")})`, J(ok.path) === J(["read", "play", "play-2", "done"]));
  const bad = exercise(tp, ex, mat, { "play-2": { "as-written": true } }, instruments);
  is(`the transposition played as written: judged low, and once more, slower (${bad.path.join(" → ")}; totals ${bad.judged.join(", ")})`, J(bad.path) === J(["read", "play", "play-2", "again", "done"]) && bad.judged[1] < 0.6 && tp.states.again.tempo < tp.states["play-2"].tempo);
  notes.push(`duet on ${S.STREAMS.length} streams of Study 78 · transposing exercise: ${ok.path.join("→")} / ${bad.path.join("→")}`);
  // ── the plan drawn: a lens of it ──
  {
    const L = P.layout(tp), ids = L.nodes.map((n) => n.id).join();
    is(`drawn in the order the plan reaches its states (${ids})`, ids === "read,play,play-2,again,done" && L.nodes[0].initial && L.nodes[4].final && L.nodes.every((n, i) => i === 0 || n.x > L.nodes[i - 1].x));
    const ar = L.edges.map((e) => `${e.from}>${e.to}:${e.kind}`).join(" ");
    is(`the way on is "next", the branch "next" to :again, and :again over to :done (${ar})`, ar === "read>play:next play>play-2:next play-2>again:next play-2>done:over again>done:next");
    is("the arrows say their :when in words", L.edges[0].label === "after 30 s" && L.edges.find((e) => e.id === "again").label === "rubric/judged · total < 0.6");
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
