// SPDX-License-Identifier: MPL-2.0
// Study 90 · form: the tests of form.mjs, and of the :window Study 83's plan gained for it. In the browser
// (tests/kernel.html) and in Node:
//   node -e 'import("./studies/90-form/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import * as P from "../../83-plan/kairotic/plan.mjs";
import * as F from "../kairotic/form.mjs";
import * as H from "../kairotic/hearing.mjs";

const J = (x) => JSON.stringify(x);
export const FORMS = ["study-one", "play", "until-silence", "more-less-same", "islands"];
const attack = { event: "onset/attack", from: "@mic" };

export async function run() {
  const results = [], notes = [];
  const is = (what, ok) => results.push([what, !!ok]);
  const forms = {};
  for (const n of FORMS) forms[n] = readEdn(await readText(new URL(`../forms/${n}.edn`, import.meta.url)));
  const one = forms["study-one"];

  for (const n of FORMS) is(`${n}.edn: no problems (${F.problems(forms[n]).join("; ")})`, F.problems(forms[n]).length === 0);
  for (const n of FORMS) for (const t of forms[n].tests || []) { const r = P.runTest(forms[n], t); is(`${n}'s own test :${t.id}: ${r.paths.join(" ∥ ")}`, r.ok); }

  // the four cases of the proposal, through the performance, with what it does to the lines
  {
    const f = F.performance(one), s = f.start();
    is(`at the start: the drone pinned to 12 and the motif muted, the instruction for everybody (${J(s.actions.map((a) => [a.verb, a.line, ...a.args]))})`,
       J(s.actions.map((a) => [a.verb, a.line, ...a.args])) === J([["pin", "@drone", 12], ["unmute", "@drone"], ["mute", "@motif"]]) &&
       f.lines()["@drone"].pin === 12 && f.lines()["@motif"].mute && J(f.shows()) === J({ all: "long notes, ppp" }));
    const early = f.step(attack, 10);
    is(`an attack at 10 s is too early: kept as early, still in :A (${early.early.map((e) => e.opens).join()})`,
       f.paths.join() === "A" && early.early.length === 1 && early.early[0].opens === 30 && f.log.at(-1).kind === "early" && f.log.at(-1).why.includes("30"));
    const fl = f.flows(30)[0];
    is(`the filter's curve at 30 s, halfway through its 60: 0.4 into @drone's inlet 1 (${fl && fl.value})`, fl && Math.abs(fl.value - 0.4) < 1e-9 && J(fl.at) === J(["@drone", 1]));
    const r = f.step(attack, 41);
    is(`an attack at 41 s: into :B, both regions entered, with the transition's why (${f.paths.join(" ∥ ")})`,
       J(f.paths) === J(["B/violin/fragments", "B/piano/wait"]) && r.steps[0].why.includes("violin decides") && f.log.at(-1).kind === "event");
    is(`…the violin's instruction added, the one for everybody gone with :A (${J(f.shows())})`, J(f.shows()) === J({ violin: "fragments" }));
    is("…the filter's curve stopped with :A", f.flows(42).length === 0);
    f.at(48.9);
    is("the piano still waits at 48.9 s", f.paths.includes("B/piano/wait"));
    const p = f.at(49);
    is(`at 49 s, 8 s after B: the motif comes in, version 3, unmuted (${J(p.actions.map((a) => [a.verb, a.line, ...a.args]))})`,
       f.paths.includes("B/piano/plays") && f.lines()["@motif"].pin === 3 && !f.lines()["@motif"].mute && f.log.at(-1).kind === "max");
  }
  {
    const f = F.performance(one); f.start();
    f.at(59.9);
    is("no attack: still in :A at 59.9 s", f.paths.join() === "A");
    const r = f.at(60);
    is(`no attack: at 60 s it goes anyway, said in the log (${f.log.at(-1).why})`, f.paths[0] === "B/violin/fragments" && f.log.at(-1).kind === "max" && f.log.at(-1).why.includes("60 s") && r.entered.includes("B"));
    f.at(68);
    is("the piano enters 8 s after, on its own (68 s)", f.paths.includes("B/piano/plays"));
  }
  // by hand: the musician decides — a way out taken before its window opens, a state entered out of time
  {
    const f = F.performance(one); f.start();
    f.go("A", "attack", 5);
    is("by hand at 5 s, before the window: into :B (the musician decides)", f.paths[0] === "B/violin/fragments" && f.log.at(-1).kind === "go");
    f.jump("A", 6);
    is("jump back to :A: its enter actions again, its flow from its start", f.paths.join() === "A" && f.lines()["@motif"].mute && f.flows(6)[0].value === 0.2);
    f.jump("B/piano/plays", 7);
    is(`jump into a region's state: the other region at its initial (${f.paths.join(" ∥ ")})`, J(f.paths) === J(["B/violin/fragments", "B/piano/plays"]) && f.lines()["@motif"].pin === 3);
    const m2 = f.machine.fork(1);
    is("fork: the run again up to its first input (the go into :B)", m2.paths[0] === "B/violin/fragments");
  }
  // the ways out as a view draws them
  {
    const f = F.performance(one); f.start();
    const o = f.open(10)[0];
    is(`the way out of :A at 10 s: to :B, closed until 30, taken anyway at 60, in words (${o.words})`,
       o.to === "B" && !o.open && o.opens === 30 && o.closes === 60 && o.words === ":attack · onset/attack · from = @mic · 30–60 s");
    is("…open at 30 s", f.open(30)[0].open);
  }
  // an open window (max nil): it waits as long as it takes
  {
    const f = F.performance(forms.play); f.start(); f.step({ event: "onset/attack" }, 5);
    f.at(16.9);
    is("an open window, [2 nil], beside a fixed one of 12 s: nothing closes it, still in :motif at 16.9 s", f.paths.join() === "motif" && f.open(16.9).find((o) => o.id === "again").closes === null);
    f.step({ event: "onset/attack" }, 16.95);
    is("…and an attack 11.95 s after the window opened takes it", f.paths.join() === "both" && f.lines()["@drone"].pin === 7);
  }
  // problems: the window's and the actions'
  {
    const bad = { initial: "a", states: { a: { enter: [["pin", "drone", 1], ["jump", "@x"]], show: "now", on: [{ window: [5, null], to: "a" }, { when: { event: "x/y" }, window: [9, 3], to: "a" }] } } };
    const pr = F.problems(bad).join(" | ");
    is(`problems said: a line without @, an unknown verb, :show not a map, an open span nothing takes, min over max (${pr})`,
       pr.includes('names a line, "@name"') && pr.includes("its verb one of") && pr.includes(":show is a map") && pr.includes("needs a max") && pr.includes("min ≤ max"));
  }
  // a timeline is a form without kairos
  {
    const tl = { length: 64, tracks: { "@bass": [[0, ["n", 3]], [32, ["n", 7]]], "@drone": [[16, ["n", 2]]] } };
    const form = F.fromTimeline(tl, { seconds: 0.5 });
    is(`a timeline as a form: no problems (${F.problems(form).join("; ")})`, F.problems(form).length === 0);
    const f = F.performance(form); f.start();
    const pins = (t) => { f.at(t); const L = f.lines(); return [L["@bass"] && L["@bass"].pin, L["@drone"] ? L["@drone"].pin : null]; };
    const seen = [pins(0), pins(8), pins(16)];
    is(`its pins in time, a step 0.5 s: step 0 → bass 3, step 16 → drone 2, step 32 → bass 7 (${J(seen)})`, J(seen) === J([[3, null], [3, 2], [7, 2]]));
    f.at(32);
    is("at its length every track is at its end", f.paths.every((p) => p.endsWith("/end")));
  }
  // hearing: a silence is told only after a sound, once per whole second, and forgotten when the form moves
  {
    const h = H.hearing(), tell = (lv, t) => h.step(lv, t).map((e) => e.seconds);
    const before = [tell(0, 0), tell(0, 3)].flat();
    tell(0.5, 4); const after = [tell(0, 4.5), tell(0, 5.4), tell(0, 5.5), tell(0, 6.2), tell(0, 9.6)].flat();
    is(`no silence before a sound; after one, a silence each whole second, one event at a jump (${J(before)} ${J(after)})`,
       J(before) === "[]" && J(after) === J([1, 5]));
    h.reset(); const reset = [tell(0, 12), tell(0, 20)].flat();
    tell(0.3, 21); tell(0, 21.5); const again = tell(0, 25.5);
    is(`reset: quiet tells nothing until a sound again, then counts from its end (${J(reset)} ${J(again)})`, J(reset) === "[]" && J(again) === J([4]));
    const tp = H.tapped(0.5); tp.tap(3);
    is("a tap sounds half a second", tp.level(3.2) === 1 && tp.level(3.6) === 0 && tp.level(2) === 0);
  }
  // Until somebody is silent: run on a hearing, the form moving it on
  {
    const form = forms["until-silence"], f = F.performance(form), h = H.hearing(), tp = H.tapped(0.5);
    f.start();
    const at = (t) => { const evs = h.step(tp.level(t), t); const before = f.paths.join(); if (evs.length) f.step(evs, t); f.at(t); if (f.paths.join() !== before) h.reset(); };
    for (let t = 0; t <= 6; t += 0.1) at(Math.round(t * 10) / 10);
    is(`six seconds of quiet with nobody playing: still :one (${f.paths.join()})`, f.paths.join() === "one");
    tp.tap(6.5); for (let t = 6.6; t <= 11.2; t += 0.1) at(Math.round(t * 10) / 10);
    is(`a sound at 6.5 s, then quiet: four seconds after it ends, :two (${f.paths.join()}, ${f.log.at(-1).why})`,
       f.paths.join() === "two" && /four seconds/.test(f.log.at(-1).why) && Math.abs(f.log.at(-1).t - 11) < 0.15);
    const entered = f.log.at(-1).t;
    for (let t = 11.3; t <= 16; t += 0.1) at(Math.round(t * 10) / 10);
    is(`in :two the quiet that went on counts for nothing until somebody plays (${f.paths.join()}, entered at ${entered})`, f.paths.join() === "two");
    tp.tap(16.2); for (let t = 16.3; t <= 21; t += 0.1) at(Math.round(t * 10) / 10);
    is(`a sound in :two, four seconds of quiet: :three (${f.paths.join()})`, f.paths.join() === "three");
    is(`the instructions say what to play (${J(f.shows())})`, f.shows().all === "only what is left: almost nothing, then nothing");
  }
  // More, less, same: values that say how a line changes, each change kept with its why
  {
    is(`relative values: + − × = against what was, from 0 with nothing before (${J([F.resolve(["+", 0.1], 0.3), F.resolve(["-", 2], 12), F.resolve(["*", 2], 0.25), F.resolve(["="], 7), F.resolve(["+", 1], null), F.resolve(0.5, 9)])})`,
       J([F.resolve(["+", 0.1], 0.3), F.resolve(["-", 2], 12), F.resolve(["*", 2], 0.25), F.resolve(["="], 7), F.resolve(["+", 1], null), F.resolve(0.5, 9)]) === J([0.4, 10, 0.5, 7, 1, 0.5]));
    const f = F.performance(forms["more-less-same"]); f.start();
    const drone = () => { const L = f.lines()["@drone"]; return [L.pin, Math.round(L.sent[1] * 100) / 100]; };
    const seen = [drone()];
    f.at(6); seen.push(drone());
    f.step(attack, 13); seen.push(drone());
    f.at(25); seen.push(drone());
    f.step(attack, 31); seen.push(drone());
    is(`the drone through begin, +, =, −, + (version, filter): ${J(seen)}`, J(seen) === J([[12, 0.3], [14, 0.45], [14, 0.45], [11, 0.35], [13, 0.5]]));
    const ch = f.log.filter((r) => r.kind === "change");
    is(`each change in the log with its sign and where (${ch[0] && [ch[0].event, ch[0].from, ch[0].to, ch[0].why].join(" | ")})`,
       ch.length === 8 && ch[0].event === "@drone inlet 1" && ch[0].from === "0.3" && ch[0].to === "0.45" && ch[0].why === "+ 0.15 in :more" &&
       ch.some((r) => r.event === "@drone version" && r.why.startsWith("− 3 in :less")));
    const bad = { initial: "a", states: { a: { enter: [["pin", "@x", ["+", 0.5]], ["send", "@x", 0, ["+"]]] } } };
    const pr = F.problems(bad).join(" | ");
    is(`a pin moved by half a point, and a change without its number, said (${pr})`, pr.includes(":pin") && pr.includes("a change is"));
  }
  // Islands: any order, by hand; leaving one fixes how the next begins
  {
    const f = F.performance(forms.islands); f.start();
    const ways = (t) => f.open(t).map((o) => o.to).join(" ");
    is(`islands: from the shore, four ways out, all by hand (${ways(0)} · ${f.open(0)[0].words})`, ways(0) === "a b c d" && f.open(0).every((o) => o.words.endsWith("by hand")));
    f.at(30);
    is("nothing moves it but a hand: still on the shore at 30 s", f.paths.join() === "shore");
    f.go("shore", "to-b", 31);
    is(`to :b: the motif in version 2, the dynamic it began with (${f.shows().all})`, f.paths.join() === "b" && f.lines()["@motif"].pin === 2 && f.shows().all === "answer each note of the motif, mp");
    f.go("b", "to-a", 40);
    const ch = f.log.filter((r) => r.kind === "change").at(-1);
    is(`leaving :b fixes the next one's dynamic: :a ${f.shows().all} (${[ch.event, ch.from, ch.to, ch.why].join(" | ")})`,
       f.shows().all === "long notes under the motif, ff" && ch.event === ":dynamic" && ch.from === "mp" && ch.to === "ff" && ch.why === "leaving :b" && f.vars().dynamic === "ff");
    f.go("a", "to-d", 50); f.go("d", "end", 60);
    is(`the order chosen, b a d, then the end (${f.log.filter((r) => r.kind === "go").map((r) => r.to).join(" ")})`, f.log.filter((r) => r.kind === "go").map((r) => r.to).join(" ") === "b a d end");
    const bad = { initial: "a", states: { a: { enter: [["set", "@x", 1]], on: [{ by: "foot", to: "a" }] } } };
    const pr = F.problems(bad).join(" | ");
    is(`a value set on a line, and :by not :hand, said (${pr})`, pr.includes("[:set :name value]") && pr.includes(":by is :hand"));
  }
  notes.push(`forms: ${FORMS.join(", ")}`);
  return { results, notes };
}

export function report({ results, notes }) {
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  const bad = results.filter((r) => !r[1]).length;
  console.log(`${results.length - bad} / ${results.length} passed`);
  return bad ? 1 : 0;
}
