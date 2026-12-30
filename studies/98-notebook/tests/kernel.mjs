// SPDX-License-Identifier: MPL-2.0
// Study 98 · notebook: the tests of the model (notebook.mjs), of what a page runs (runs.mjs) and of the one reader of
// holes (_shared/live.mjs). In the browser (tests/kernel.html) and in Node:
//   node -e 'import("./studies/98-notebook/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import * as P from "../../83-plan/kairotic/plan.mjs";
import * as L from "../../_shared/live.mjs";
import * as N from "../kairotic/notebook.mjs";
import * as R from "../kairotic/runs.mjs";
import * as X from "../kairotic/practice.mjs";
import * as B from "../kairotic/beating.mjs";
import * as E from "../../81-exercises/kairotic/exercise.mjs";
import { perform } from "../../81-exercises/kairotic/rubric.mjs";

const J = (x) => JSON.stringify(x);

export async function run() {
  const results = [], notes = [];
  const is = (what, ok) => results.push([what, !!ok]);
  const at = (f) => readText(new URL(f, import.meta.url));
  const src = await at("../notebooks/one-line.edn"), nb = readEdn(src), workSrc = await at("../notebooks/one-line.work.edn"), texts = N.readWork(workSrc);

  // ── the one reader of holes ──
  {
    const file = "{:phases [{:tempo 50} {:tempo 60}]}";
    is("a hole in one file, as Study 81 writes it", L.locate(file, ["phases", 1, "tempo"]).text === "60" && L.writeAt(file, ["phases", 1, "tempo"], "72").text === "{:phases [{:tempo 50} {:tempo 72}]}");
    const boxes = { b2: "metro 500", b3: "expr (* $1 0.5 2)" };
    const hole = L.pieces("Every {[:b2 0]} ms, half: {[:b3 1]}.").filter((p) => typeof p !== "string");
    is(`a hole in a box, as the app's topics write it: its n-th number (${hole.map((h) => N.valueAt(boxes, h))})`, J(hole.map((h) => N.valueAt(boxes, h))) === "[500,2]" && L.writeAt(boxes, ["b2", 0], "250").text === "metro 250");
    const p = L.pieces("{@line} at {[@line :tempo]}, from {[@answer 0]}; {not a hole} {@} {x}");
    is(`a hole in a line, and a line named (${p.filter((x) => x.src).map((x) => x.src)})`, J(p.filter((x) => x.src).map((x) => x.src)) === J(["{@line}", "{[@line :tempo]}", "{[@answer 0]}"]) && p[0].ref === true && !p[2].ref);
    is("…their values: the name, the tempo, the first number of the code", J(p.filter((x) => x.src).map((x) => N.valueAt(texts, x))) === J(["@line", 96, 7]));
    is("…a number written in a string or a comment is not one of a text's numbers", J(L.numbers('(f 1 "2" [3 -4.5]) ; 6').map((x) => x.text)) === J(["1", "3", "-4.5"]));
    is("…a hole that names nothing has no value", N.valueAt(texts, { path: ["@line", "nothing"] }) === undefined && N.valueAt(texts, { path: ["@nobody", 0] }) === undefined);
  }

  // ── the notebook as it is written ──
  is(`one-line: no problems (${N.problems(nb, texts).join("; ")})`, N.problems(nb, texts).length === 0);
  for (const t of nb.tests) { const r = P.runTest(nb, t); is(`one-line's own test :${t.id}: ${r.paths.join()} · offers ${r.offers.join(" ") || "nothing"}`, r.ok); }
  for (const [id, page] of Object.entries(nb.states)) is(`page :${id}: the same paragraphs and holes in English and Spanish`, N.paragraphs(page, "en").length === N.paragraphs(page, "es").length &&
    J(["en", "es"].map((l) => N.paragraphs(page, l).flatMap((p) => L.pieces(p).filter((x) => x.src).map((x) => x.src)).sort()).map(J).filter((x, i, a) => a.indexOf(x) === i).length) === "1");
  is("a page reachable from every page by what is offered", (() => {
    const reach = (a) => { const s = new Set([a]); for (const x of s) for (const t of nb.states[x].on) s.add(t.to); return s.size; };
    return Object.keys(nb.states).every((x) => reach(x) === Object.keys(nb.states).length);
  })());
  {
    const bad = (f, t = texts) => { const x = structuredClone(nb); f(x); return N.problems(x, t).join(" | "); };
    const cases = [
      ["a hole that names nothing", bad((x) => { x.states.line.text = "at {[@line :speed]}"; }), "{[@line :speed]} names nothing"],
      ["a line that is not there", bad((x) => { x.states.line.lines = ["@lines"]; }), "names @lines"],
      ["a run unknown", bad((x) => { x.states.play.run = ["dance"]; }), ":run :dance"],
      ["a page left by itself", bad((x) => { delete x.states.line.on[0].by; }), "a page is left :by :hand"],
      ["an offer with no why", bad((x) => { delete x.states.line.on[0].why; }), "with no :why"],
      ["a :do that sets nothing", bad((x) => { x.states.listen.on[0].do = { set: ["@exercise", "pace", 1] }; }), ":do is"],
      ["a line that reads itself, through another", bad(() => {}, { ...texts, "@answer": "(map inc @own)" }), "@answer reads itself"],
      ["a key unknown to the plan", bad((x) => { x.states.line.colour = "red"; }), "unknown key :colour"],
    ];
    for (const [what, got, want] of cases) is(`said: ${what} (${got.slice(0, 110)})`, got.includes(want));
  }

  // ── a notebook over a patch: its lines are maps of boxes ──
  {
    const second = readEdn(await at("../exercises/second-voice.edn")), instruments = readEdn(await at("../../81-exercises/instruments.edn"));
    const canon = N.withExercises(readEdn(await at("../notebooks/canon.edn")), { "second-voice": second }), patch = N.readPatches(await at("../notebooks/canon.work.edn"));
    is(`a patch read: each line, its boxes (${Object.keys(patch).join(" ")})`, patch["@answer"].b2 === "mt canon 2 7" && Object.keys(patch["@main"]).length === 8);
    is(`canon: no problems (${N.problems(canon, patch).join("; ")})`, N.problems(canon, patch).length === 0);
    for (const t of canon.tests) { const r = P.runTest(canon, t); is(`canon's own test :${t.id}: ${r.paths.join()} · offers ${r.offers.join(" ")}`, r.ok); }
    is("a hole in a box of a line: its n-th number", N.valueAt(patch, { path: ["@answer", "b2", 1] }) === 7 && N.valueAt(patch, { path: ["@answer", "b9", 0] }) === undefined && N.valueAt(patch, { path: ["@answer"] }) === undefined);
    const wr = L.writeAt(patch, ["@answer", "b2", 1], "4");
    is(`…written anew, in its box (${wr.of} ${wr.text})`, J(wr) === J({ of: ["@answer", "b2"], text: "mt canon 2 4" }));
    is(`what @main reads, by its boxes' @names (${N.reads(patch, "@main")})`, N.reads(patch, "@main").sort().join() === "@answer,@melody,@sound");
    const bad = (f, g = () => {}) => { const x = structuredClone(canon), y = structuredClone(patch); f(x); g(y); return N.problems(x, y).join(" | "); };
    is("said: a :hear that is no box of @main", bad((x) => { x.states.melody.hear = "b99"; }).includes(":hear :b99 is not a box of @main"));
    is("said: a box that uses a line the work has not, or its own", bad(() => {}, (y) => { y["@answer"].b1 = "grove @tune"; }).includes("@answer reads @tune") && bad(() => {}, (y) => { y["@melody"].b9 = "grove @answer"; }).includes("@melody reads itself"));
    // ── an exercise of Study 81 on a page, its notes those of a line of the work ──
    is(`the exercise: no problems (${E.problems(second, instruments).join("; ")})`, E.problems(second, instruments).length === 0);
    is("…of a line it says which, and what is played", /:material :line/.test(E.problems({ ...second, material: { source: "line" } }, instruments).join()) && /:answer :play/.test(E.problems({ ...second, answer: {} }, instruments).join()));
    is(`…its premises say its numbers (${E.premisesText(second).slice(-60)})`, J(E.premisesProblems(second)) === J({ problems: [], loose: [] }));
    const voices = { dux: [0, 1, 2, 3].map((i) => ({ onset: i, dur: 1, midi: 60 + i })), comes: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ onset: 2 + i, dur: 1, midi: 67 + (i % 5) })) };
    const phase = second.phases[1], evs = X.expected(second, voices, phase), playing = (rec, tempo = 60) => perform(evs, rec, { tempo });
    const end = (ns) => ns[ns.length - 1].t, clean = X.told(second, evs, playing({}), 60), slow = playing({ stops: 3, beats: 3 }), poor = X.told(second, evs, playing({}).slice(0, 2), 60);
    is(`expected: the second voice only, from its second beat, in any octave (${evs.map((e) => e.beat)})`, evs.length === 8 && evs[0].beat === 2 && evs.every((e) => e.voice === "comes" && e.pc && e.structural));
    is(`played well: all of it, no stop (${J(clean)})`, clean.heard === 8 && clean.stops === 0 && clean.total > 0.97 && !clean.barsMissed.length);
    is("…an octave higher, the same", X.told(second, evs, playing({}).map((n) => ({ ...n, midi: n.midi + 12 })), 60).total === clean.total);
    is(`with stops, it says in which bars (${X.told(second, evs, slow, 60).barsStopped})`, X.told(second, evs, slow, 60).stops > 0 && X.told(second, evs, slow, 60).barsStopped.length > 0);
    is("over at the last note, or after a silence; not before", X.over(evs, playing({}), 60, end(playing({}))) && !X.over(evs, playing({}).slice(0, 5), 60, 5) && X.over(evs, playing({}).slice(0, 5), 60, 12) && !X.over(evs, [], 60, 99));
    is("a line without that voice says so", (() => { try { X.expected(second, { voice: [] }, phase); } catch (e) { return /no voice "comes"/.test(e.message); } })());
    const go = (first) => { const B = N.openNotebook(canon, { texts: () => patch, set() {} }); B.jump("practice", 1); const a = [B.phase, B.time(20), B.left(21)]; B.time(32); const b = B.phase; B.event(first, "practice", 60); return { B, a, b, c: B.phase }; };
    const well = go(clean), badly = go(poor);
    is(`its phases go by inside the page: ${well.a} → ${well.b} → ${well.c}`, J(well.a) === J(["read", false, 10]) && well.b === "play" && well.c === "done" && well.B.page === "practice");
    is(`…done, two ways on are offered (${well.B.offers(61).map((o) => o.to)})`, well.B.offers(61).map((o) => o.to).join() === "patch,melody");
    is(`…badly played (${poor.total}), once more slower and nothing offered yet`, badly.c === "again" && badly.B.offers(61).length === 0 && canon.states.practice.states.again.tempo === 45);
    const B3 = N.openNotebook(canon, { texts: () => patch, set() {} }, { inputs: well.B.plan.inputs });
    is("…and the walk run again from its inputs ends in the same place", B3.phase === "done" && B3.offers(61).length === 2);
    const kb = X.keyboard(evs.map((e) => e.midi));
    is("a keyboard that holds its notes", evs.every((e) => kb.includes(`data-midi="${e.midi}"`)) && kb.includes(">A</text>"));

    is("the same paragraphs in both languages", Object.values(canon.states).every((x) => N.paragraphs(x, "en").length === N.paragraphs(x, "es").length));
  }

  // ── a lesson over one line of a patch: its pages show some of its boxes ──
  {
    const prelude = readEdn(await at("../notebooks/prelude.edn")), patch = N.readPatches(await at("../notebooks/prelude.work.edn"));
    is(`prelude: no problems (${N.problems(prelude, patch).join("; ")})`, N.problems(prelude, patch).length === 0);
    for (const t of prelude.tests) { const r = P.runTest(prelude, t); is(`prelude's own test :${t.id}: ${r.paths.join()} · offers ${r.offers.join(" ")}`, r.ok); }
    const level = ["@main", "figuration", 0];
    is("a number of the text stays within the notebook's :limits; one without them is as it comes", N.within(prelude, level, "9") === "5" && N.within(prelude, level, "3") === "3" && N.within(prelude, ["@sound", "b4", 0], "9.5") === "9.5");
    const bad = (f) => { const x = structuredClone(prelude); f(x); return N.problems(x, patch).join(" | "); };
    is("said: a box to show that the line has not", bad((x) => { x.states.bass.boxes.push("tenor"); }).includes(":boxes names :tenor, which is not a box of @main"));
    is("said: a limit of nothing, and a number already outside its own", bad((x) => { x.limits[0][0][1] = "figures"; }).includes("names nothing of the work") && bad((x) => { x.limits[0][2] = 1; }).includes("2 is not between 0 and 1"));
    is("its paragraphs, the same in both languages", Object.values(prelude.states).every((x) => N.paragraphs(x, "en").length === N.paragraphs(x, "es").length));
  }

  // ── a chorale two ways: by layers, a phrase at a time, and at once ──
  {
    const chorale = readEdn(await at("../notebooks/chorale.edn")), patch = N.readPatches(await at("../notebooks/chorale.work.edn"));
    is(`chorale: no problems (${N.problems(chorale, patch).join("; ")})`, N.problems(chorale, patch).length === 0);
    for (const t of chorale.tests) { const r = P.runTest(chorale, t); is(`chorale's own test :${t.id}: ${r.paths.join()} · offers ${r.offers.join(" ")}`, r.ok); }
    is("the number of the phrase, one of six", N.within(chorale, ["@main", "phrase", 0], "9") === "6" && N.within(chorale, ["@main", "phrase", 0], "0") === "1");
    is("its paragraphs, the same in both languages", Object.values(chorale.states).every((x) => N.paragraphs(x, "en").length === N.paragraphs(x, "es").length));
  }

  // ── two tones that beat: what its text says is what is calculated ──
  {
    const beating = readEdn(await at("../notebooks/beating.edn")), patch = N.readPatches(await at("../notebooks/beating.work.edn")), near = (a, b, by) => Math.abs(a - b) <= by;
    is(`beating: no problems (${N.problems(beating, patch).join("; ")})`, N.problems(beating, patch).length === 0);
    for (const t of beating.tests) { const r = P.runTest(beating, t); is(`beating's own test :${t.id}: ${r.paths.join()} · offers ${r.offers.join(" ") || "nothing"}`, r.ok); }
    is("its paragraphs and holes, the same in both languages", Object.values(beating.states).every((x) => N.paragraphs(x, "en").length === N.paragraphs(x, "es").length &&
      J(N.paragraphs(x, "en").flatMap((p) => L.pieces(p).filter((h) => h.src).map((h) => h.src)).sort()) === J(N.paragraphs(x, "es").flatMap((p) => L.pieces(p).filter((h) => h.src).map((h) => h.src)).sort())));
    is("every value a page asks for or sets is within its limits", Object.values(beating.states).every((x) => (x.sets || []).every((v) => +N.within(beating, v.at, String(v.to)) === v.to)) && N.within(beating, ["@main", "apart", 0], "0.09") === "0.09" && N.within(beating, ["@main", "rise", 0], "960") === "960");
    is("220 and 1.02 times 220: 4.4 beats a second", near(B.beats(220, 1.02), 4.4, 1e-9));
    is("a piano's fifth: 2 cents short, three beats in four seconds; its third: 14 wide, almost nine a second", near(B.cents(1.5) - 700, 1.955, 0.01) && near(B.beats(220, 2 ** (7 / 12), [3, 2]), 0.75, 0.02) && near(400 - B.cents(1.25), 13.69, 0.01) && near(B.beats(220, 2 ** (4 / 12), [5, 4]), 8.73, 0.01));
    const six = { partials: 6, stretch: 1 }, vs = B.valleys(B.curve(220, six)), wide = B.valleys(B.curve(220, { partials: 6, stretch: 1.05 }));
    is(`six partials: the valleys are the simple ratios (${vs.map((c) => B.named(c))})`, J(vs.map((c) => B.named(c))) === J(["1/1", "6/5", "5/4", "4/3", "3/2", "5/3", "2/1"]));
    is("…one: a hill and no valley but the unison", J(B.valleys(B.curve(220, { partials: 1 }))) === "[0]");
    is(`stretched 1.05: the last rest is 1260 cents, and the octave is rougher than it (${wide})`, wide.at(-1) === 1260 && !wide.includes(1200) && B.roughness(220, 2, { partials: 6, stretch: 1.05 }) > 5 * B.roughness(220, B.ratio(1260), { partials: 6, stretch: 1.05 }));
    is("a major third is rougher at 82.5 Hz than at 220, and there than at 440", B.roughness(82.5, 1.25, {}) > B.roughness(220, 1.25, {}) && B.roughness(220, 1.25, {}) > B.roughness(440, 1.25, {}));
    is("the valleys as a scale, and the nearest keys", B.scale(vs) === "[0 3.16 3.86 4.98 7.02 8.84 12]" && B.scale(vs, { piano: true }) === "[0 3 4 5 7 9 12]");
    const slow = { rise: 960, apart: 0.09 };
    is("seven tones, 960 s and 0.09 Hz: at the far end a pulse every eleven seconds", near(B.distance(960, slow), 0.09, 1e-9) && near(1 / B.distance(960, slow), 11.1, 0.1) && B.distance(1920, slow) === 0);
    is("…all seven meet at the start, and whenever two neighbours have gained a whole turn", B.swell(0, { rise: 30, apart: 2 }) === 1 && (() => { let t = 0; while (B.turns(t, { rise: 30, apart: 2 }) < 1) t += 0.001; return B.swell(t, { rise: 30, apart: 2 }) > 0.99 && B.swell(t / 2, { rise: 30, apart: 2 }) < 0.3; })());
    is("the figures: as many valleys to press, the second tone below the first at its distance, no number that is not one", (() => {
      const draw = (r) => B.drawRoughness({ freq: 220, r, partials: 6, stretch: 1 }, { label: "", valley: "" }), here = (s) => /<circle class="here" cx="([\d.]+)"/.exec(s)[1], seven = B.drawSeven({ rise: 960, apart: 2 }, 5, { label: "" });
      return draw(1.5).split("data-valley").length - 1 === vs.length && near(+here(draw(1 / 1.01)), +here(draw(1.01)), 0.01) && !/NaN|undefined/.test(draw(1.5) + seven);
    })());
    is("a place of the curve and its cents, there and back", near(B.centsAt(B.xOf(702)), 702, 1e-9) && B.centsAt(-50) === 0 && B.centsAt(5000) === B.TOP);
    const bad = (f) => { const x = structuredClone(beating); f(x.states); return N.problems(x, patch).join(" | "); };
    is("said: a figure, a tuning or a button that names no number", bad((s) => { s.rests.figure.ratio = ["@main", "ratios", 0]; }).includes(":figure :ratio names no number") && bad((s) => { s.rests.figure.kind = "pie"; }).includes(":figure :pie is not one of")
      && bad((s) => { s.tune.tune.at = ["@main", "nobody", 0]; }).includes(":tune :at names no number") && bad((s) => { s.low.sets[0].to = "a third"; }).includes(":sets [@main ratio 0] needs"));
  }

  // ── the work and its history ──
  {
    const W = N.openWork(texts);
    is("a line's text is as it is written in the file", W.text("@answer") === "(map (fn [n] (- 7 n)) @line)");
    W.set(["@line", "notes", 0], "4", { gesture: 1 }); W.set(["@line", "notes", 0], "5", { gesture: 1 }); W.set(["@line", "notes", 0], "6", { gesture: 1 });
    is(`a drag is one point of the history (${W.lines["@line"].points.length}), the rest of the text as it was`, W.lines["@line"].points.length === 2 && W.text("@line") === '{:notes [6 2 1 0 5 4 3 2] :from "E4" :tempo 96}');
    W.pin("@line", 0);
    is("held at the author's point, the reader's kept", W.text("@line") === texts["@line"] && W.lines["@line"].points.length === 2);
    W.set(["@line", "tempo"], "80", { gesture: 2 }); W.set(["@line", "tempo"], "70", { gesture: 2 });
    const l = W.lines["@line"];
    is("a change on it starts from it: a point more, let go, nothing lost", l.points.length === 3 && l.pin === null && l.points[2].from === 0 && W.text("@line").includes(":notes [3 2") && l.points[1].text.includes("[6 2"));
    W.set(["@answer", 0], "9");
    is("a number of a line's code", W.text("@answer") === "(map (fn [n] (- 9 n)) @line)");
    W.set(["@timbre", "partials"], "400");
    is(`a value stays within its limits (${W.text("@timbre")})`, W.text("@timbre").includes(":partials 32"));
    is("writing what is already there is not a point", !W.set(["@timbre", "partials"], "32") && W.lines["@timbre"].points.length === 2);
    is(`what @own reads (${N.reads(W.texts(), "@own")})`, N.reads(W.texts(), "@own").sort().join() === "@answer,@line");
  }

  // ── a notebook read ──
  {
    const W = N.openWork(texts), B = N.openNotebook(nb, W), to = (t) => B.offers(t).map((o) => o.to).join();
    B.event({ event: "value/changed", of: "@line" }, "line", 3);
    is(`a note moved: :code is offered, and the reader is where they were (${B.page} · ${to(3)})`, B.page === "line" && to(3) === "code");
    B.event({ event: "sound/end", of: "@line" }, "line", 9);
    is("the line heard: :listen is offered beside it", to(9) === "code,listen");
    B.go("line", 1, 10);
    is("taken: the page is :listen, and nothing is offered yet", B.page === "listen" && to(10) === "" && B.pages.join() === "line,listen");
    B.event({ event: "answer/given", right: false }, "listen", 20);
    const wrong = to(20);
    B.event({ event: "answer/given", right: true }, "listen", 30);
    is(`a wrong answer offers one thing (${wrong}), a right one another (${to(30)})`, wrong === "listen,code" && to(30) === "listen,play");
    const o = B.offers(30)[0];
    is(`an offer says what it would change (${o.set.path.join(" ")}: ${o.set.was} → ${o.set.value}), and has changed nothing`, o.set.was === 3 && o.set.value === 2 && W.text("@exercise").includes(":step 3"));
    B.go(o.state, o.tr, 31);
    const pt = W.lines["@exercise"].points[1];
    is(`taken, it is written in the line's history, with its why (${pt.why.en})`, W.text("@exercise") === "{:step 2 :tempo 60}" && pt.by === "notebook" && pt.why.en.startsWith("you found it"));
    B.event({ event: "answer/given", right: true }, "listen", 40); B.go("listen", "smaller", 41);
    B.event({ event: "answer/given", right: true }, "listen", 50);
    is(`at the smallest step the smaller one is no longer offered (${to(50)})`, W.text("@exercise").includes(":step 1") && to(50) === "play");
    B.jump("timbre", 60);
    is("any page, offered or not, by the reader's own hand", B.page === "timbre" && B.pages.includes("timbre"));
    B.event({ event: "value/changed", of: "@line" }, "line", 70);
    is(`a note moved on an earlier page: the reader is back on it (${B.page} · ${to(70)})`, B.page === "line" && to(70) === "code");
    is(`the walk says every step, what was offered and why (${B.walk.length})`, B.walk[0].offers[0].why.en.startsWith("you have changed it") && B.walk[2].to === "listen" && B.walk[2].why.es.startsWith("ya la has") && B.walk.at(-1).offers[0].to === "code");
    is("…and none of it is in the work", !J(W.lines).includes("answer/given") && Object.keys(W.lines).length === 5);
    // the walk run again, on the notebook edited
    const points = J(W.lines), B2 = N.openNotebook(nb, W, { inputs: B.plan.inputs });
    is("the walk run again from its inputs: the same page, offers and steps, the work untouched", B2.page === B.page && J(B2.offers(70)) === J(B.offers(70)) && J(B2.walk) === J(B.walk) && J(W.lines) === points);
    const nb2 = structuredClone(nb); delete nb2.states.timbre; nb2.states.line.on = nb2.states.line.on.slice(1); for (const s of Object.values(nb2.states)) s.on = s.on.filter((t) => t.to !== "timbre");
    is("…a page taken out while it is read: the walk goes on without it", N.problems(nb2, texts).length === 0 && !N.openNotebook(nb2, W, { inputs: B.plan.inputs }).pages.includes("timbre"));
  }
  {
    // an exercise of Study 81 inside a page: states in a state; the reader leaves it midway, or its end offers a way on
    const x = structuredClone(nb);
    x.states.play = { title: "Transpose", text: "", ...P.fromExercise(readEdn(await at("../../81-exercises/exercises/transpose-second.edn"))) };
    for (const k of Object.keys(x.states.play)) if (!["title", "text", "initial", "states"].includes(k)) delete x.states.play[k];
    x.states.play.on = [{ when: { event: "plan/done" }, by: "hand", to: "code", why: "done" }];
    const pr = N.problems(x, texts), B = N.openNotebook(x, N.openWork(texts));
    B.jump("play", 1);
    is(`Study 81's exercise as a page's own states (${pr.join("; ") || "no problems"}): inside it the page is still :play (${B.plan.paths})`, pr.length === 0 && B.page === "play" && B.plan.paths[0].startsWith("play/"));
    is("…left midway by the reader", B.jump("line", 2) && B.page === "line");
  }

  // ── a box that holds code: its values, what a page can write in it, and a topic of the help as a page ──
  {
    const src = await at("../notebooks/patterns.work.edn"), T = N.readPatches(src), code = (t) => t["@main"].pattern.code;
    const val = (...path) => L.locate(T, ["@main", "pattern", ...path])?.text;
    is(`a value of a box's code, a number of its text, all its code (${val("degree", 2)} · ${val(0)})`, val("degree", 2) === "4" && val(0) === "1" && val() === code(T) && val("amp") === undefined);
    is("written in its code", L.writeAt(T, ["@main", "pattern", "dur"], "1").text.includes(":dur 1}") && J(L.writeAt(T, ["@main", "pattern", "dur"], "1").of) === J(["@main", "pattern", "code"]));
    is("a tag is part of its value, and no step of a path", L.spanAt("{:a #pat/x [1 2] :b 3}", ["a"]).text === "#pat/x [1 2]" && L.spanAt("{:a #pat/x [1 2] :b 3}", ["a", 1]).text === "2" && L.spanAt("{:a #pat/x [1 2] :b 3}", ["b"]).text === "3");
    is("a key put in a map, and taken out as it was", ["{}", "{:a 1}", "{:a [1 2]\n :b 3}"].every((s) => { const more = L.addKey(s, "z", "#t [4]"); return L.spanAt(more, ["z"]).text === "#t [4]" && L.dropKey(more, "z") === s; }) && L.dropKey("{:a 1 :b 2}", "a") === "{:b 2}");
    is("code in pieces, its numbers with their paths", J(L.codePieces("{:a [1 \"2\"] :b 3}").filter((x) => x.path).map((x) => x.path)) === J([["a", 0], ["b"]]) && L.codePieces("{:a [1 2]}").map((x) => x.text ?? x).join("") === "{:a [1 2]}");
    const nbp = readEdn(await at("../notebooks/patterns.edn")), { lengths, chance, harmony } = nbp.states;
    let t = structuredClone(T), was = {};
    const press = (page, k) => { const w = N.put(page, t, k, was); t["@main"].pattern.code = w.text; was = w.was; return code(t); }, on = (page) => N.puts(page, t).map((x) => +x.on).join("");
    press(lengths, 0);
    is(`what is written goes round what the reader has (${L.spanAt(code(t), ["dur"]).text})`, L.spanAt(code(t), ["dur"]).text === "[0.5 0.25 0.25]" && on(lengths) === "10");
    t["@main"].pattern.code = code(t).replace("0.25 0.25", "0.3 0.1");
    is("…its numbers dragged, it is still that", on(lengths) === "10" && press(lengths, 0) === code(T));
    press(chance, 0); press(chance, 1);
    is(`one takes the other's place, round the same notes (${on(chance)})`, L.spanAt(code(t), ["degree"]).text === "#pat/choose [0 2 4 7]" && on(chance) === "0100");
    press(chance, 1); press(chance, 3);
    is("…and one that replaces gives back what was there", code(t).includes(":dur #pat/euclid [3 8]") && press(chance, 3) === code(T));
    press(harmony, 0); press(harmony, 1);
    is("a key more, and none left when it is taken out", on(harmony) === "11" && code(t).includes(":scale :dorian}") && (press(harmony, 0), press(harmony, 1)) === code(T));
    t["@main"].pattern.code = "{:degree #pat/walk [0 1 -4 9] :dur [1 2]}";
    is("where it does not fit (three lengths round a vector, a shuffle round a walk) it cannot be pressed", !N.puts(lengths, t)[0].can && !N.puts(chance, t)[0].can && N.put(chance, t, 0) === null && N.puts(chance, t)[2].can);
    is("a limit holds for any number inside what it names, and a whole number stays one", N.within(nbp, ["@main", "pattern", "dur", 1], "0.00") === "0.05" && N.within(nbp, ["@main", "pattern", "dur", 0], "0") === "1" && N.within(nbp, ["@main", "pattern", "dur", 0], "0.50") === "0.50");
    const { topics } = readEdn(await at("../../../docs/tutorials/catalog.edn").catch(() => at("../../../kairotic/tutorials.edn"))), lent = N.withTopics(nbp, topics), x = lent.nb.states.tresillo;
    is(`a topic of the help as a page: its title, its text, its patch as a line (${Object.keys(lent.lines)})`, x.title.es === "Cinco sobre ocho" && x.lines.join() === "@tresillo" && x.text.es[0].includes("{[@tresillo :b4 0]}") && !JSON.stringify(x.text).includes("**") && N.boxes(lent.lines["@tresillo"]).b4 === "euclid 3 8" && x.on.length === 2);
    const all = { ...T, ...Object.fromEntries(Object.entries(lent.lines).map(([n, s]) => [n, N.boxes(s)])) }, pr = N.problems(lent.nb, all);
    is(`the notebook of patterns, with its topics: ${pr.join("; ") || "no problems"}`, pr.length === 0);
    for (const x of lent.nb.tests) { const r = P.runTest(lent.nb, x); is(`its own test :${x.id}: offers ${r.offers.join(" ")}`, r.ok); }
    for (const [id, page] of Object.entries(lent.nb.states)) is(`page :${id}: the same holes in English and Spanish`, J(...[["en", "es"].map((l) => N.paragraphs(page, l).flatMap((p) => L.pieces(p).filter((x) => x.src).map((x) => x.src)).sort().join())].map((x) => x[0] === x[1])) === "true");
    let told = ""; try { N.withTopics({ states: { a: { topic: "none" } } }, topics); } catch (e) { told = e.message; }
    is(`a topic there is not (${told})`, told.includes('no topic "none"'));
    is("a :put on a box with no code is a problem", N.problems({ ...lent.nb, states: { sounds: { ...lent.nb.states.lengths, on: [], puts: [{ at: ["@main", "player", "bpm"], as: "1", say: "x" }] } } }, all).some((p) => p.includes("is not a key of the code of a box")));
  }

  // ── what a page runs ──
  {
    const ns = [3, 2, 1, 0, 5, 4, 3, 2];
    is(`notes on the white keys (${ns.map((n) => R.midi(n)).join(" ")}; ${R.midi(-3, "E4")} ${R.midi(0, "C5")})`, ns.map((n) => R.midi(n)).join() === "69,67,65,64,72,71,69,67" && R.midi(-3, "E4") === 59 && R.midi(0, "C5") === 72);
    is("their names in both languages", R.nameOf(3, "E4", "en") === "A" && R.nameOf(3, "E4", "es") === "la");
    const all = Array.from({ length: 200 }, (_, s) => [1, 2, 3, 5].map((step) => ({ step, ...R.moved(ns, step, s) }))).flat();
    is("a copy, 800 drawn: one note moved, by the step asked", all.every((m) => Math.abs(m.now - m.was) === m.step && m.notes.filter((n, i) => n !== ns[i]).length === 1 && ns[m.i] === m.was));
    is("…every note is drawn, and the same seed gives the same copy", new Set(all.map((m) => m.i)).size === 8 && J(R.moved(ns, 3, 7)) === J(R.moved(ns, 3, 7)));
    const play = (gaps, oct = 0, notes = ns) => { let t = 0; return notes.map((n, i) => ({ t: (t += i ? gaps[i] ?? 1 : 0), midi: R.midi(n) + oct, dur: 0.5 })); };
    const well = R.told(ns, "E4", play([]), 60), low = R.told(ns, "E4", play([], -24), 60), stopped = R.told(ns, "E4", play({ 4: 3.5 }), 60), slip = R.told(ns, "E4", play([], 0, [3, 2, 1, 0, 6, 4, 3, 2]), 60);
    is(`played well: ${well.heard} of ${well.of}, ${well.stops} stops`, well.heard === 8 && well.stops === 0 && well.wrong === 0);
    is("…two octaves lower, as well", low.heard === 8 && low.stops === 0);
    is(`a stop before the fifth note is told where (${stopped.stopped})`, stopped.stops === 1 && J(stopped.stopped) === "[4]");
    is(`a wrong note is told, and is not a stop (${slip.heard} of 8, ${slip.wrong} wrong, ${slip.stops} stops)`, slip.heard === 7 && slip.wrong === 1 && slip.stops === 0);
    is("no mark in what the reader is told", !("total" in well) && !("pulse" in well));
    const pl = play([]);
    is("over at the line's last note, or four beats after the last one played", R.over(ns, "E4", pl, 60, 7) && !R.over(ns, "E4", pl.slice(0, 5), 60, 5) && R.over(ns, "E4", pl.slice(0, 5), 60, 8.5) && !R.over(ns, "E4", [], 60, 99));
    const w = R.wave({ partials: 1, fall: 1 }), saw = R.wave({ partials: 30, fall: 1 });
    is("one partial is a sine; thirty, falling by 1, a saw", Math.abs(w[30] - 1) < 1e-9 && Math.abs(w[15] - Math.SQRT1_2) < 1e-6 && saw[6] > 0.75 && saw[114] < -0.75 && Math.abs(saw[60]) < 0.1);
  }
  notes.push(`one-line: ${Object.keys(nb.states).length} pages over ${Object.keys(texts).length} lines`);
  return { results, notes };
}

export function report({ results, notes }) {
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  const bad = results.filter((r) => !r[1]).length;
  console.log(`${results.length - bad} / ${results.length} passed`);
  return bad ? 1 : 0;
}
