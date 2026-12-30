// SPDX-License-Identifier: MPL-2.0
// Study 103 · workshop: the tests of the work read and written (score.mjs), of the exercises made (workshop.mjs) and of the
// notebook. In the browser (tests/kernel.html) and in Node:
//   node -e 'import("./studies/103-workshop/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import * as P from "../../83-plan/kairotic/plan.mjs";
import * as L from "../../_shared/live.mjs";
import * as N from "../../98-notebook/kairotic/notebook.mjs";
import * as X from "../../98-notebook/kairotic/practice.mjs";
import * as E from "../../81-exercises/kairotic/exercise.mjs";
import { perform } from "../../81-exercises/kairotic/rubric.mjs";
import * as S from "../kairotic/score.mjs";
import * as W from "../kairotic/workshop.mjs";
import * as Z from "../kairotic/silences.mjs";

const J = (x) => JSON.stringify(x);

export async function run() {
  const results = [], notes = [], is = (what, ok) => results.push([what, !!ok]);
  const at = (f) => readText(new URL(f, import.meta.url));
  const work = S.readMei(await at("../works/op5-2-allegro.mei")), recipes = readEdn(await at("../recipes.edn")), nb = readEdn(await at("../notebooks/op5-2.edn"));
  const others = {}; for (const n of ["op5-2-adagio", "op5-2-rondo"]) others[n] = S.readMei(await at(`../works/${n}.mei`));
  const texts = N.readWork(await at("../notebooks/op5-2.work.edn")), heard = (score, staff) => S.sounding(score).filter((n) => !n.grace && (staff === undefined || n.staff === staff));
  const tune = (score, staff = 0) => heard(score, staff).map((n) => [n.on, n.dur, n.midi]);

  // ── the work ──
  const all = heard(work);
  is(`the bars read: 0 to 39, three staves, ${all.length} notes`, work.staves.length === 3 && new Set(all.map((n) => n.bar)).size === 40 && J([...new Set(all.map((n) => n.bar))].slice(-1)) === "[39]");
  is("every bar is full or empty, in every staff", work.staves.every((s) => s.bars.every((b, i) => i === 0 || !b.length || Math.abs(Math.max(...b.map((e) => e.t + e.dur)) - 3) < 1e-6)));
  { const again = S.readMei(S.writeMei(work)); is("written as MEI and read again, it sounds the same", J(heard(again).map((n) => [n.staff, n.on, n.dur, n.midi])) === J(all.map((n) => [n.staff, n.on, n.dur, n.midi]))); }
  is("bars 26 to 34 taken out begin at 0 and keep their names", (() => { const b = S.bars(work, 26, 34), h = heard(b); return b.first === 26 && h[0].on === 0 && h[0].id === "m26-1-0" && h.every((n) => all.some((o) => o.id === n.id)); })());

  // ── the recipes ──
  is(`the recipes: no problems (${W.problems(recipes, work, others).join("; ")})`, W.problems(recipes, work, others).length === 0);
  { const bad = structuredClone(recipes); bad.ladder.bars = [26, 90]; is(`said: bars the work has not (${W.problems(bad, work, others).join("; ").slice(0, 90)})`, W.problems(bad, work, others).length > 0); }

  // ── the ladder ──
  const page = S.bars(work, 26, 34), levels = recipes.ladder.levels.map((_, k) => W.level(work, recipes.ladder, k));
  { const until = (s) => J(heard(s).filter((n) => n.on < 24).map((n) => [n.on, n.dur, n.midi, n.staff])); is("the last level is the page as it is, but for the bar that closes it", until(levels[3]) === until(page) && heard(levels[3], 0).at(-1).name === "G3"); }
  is(`the frame climbs B♭ C D E♭ and falls to G (${heard(levels[0], 0).map((n) => n.name).join(" ")})`, heard(levels[0], 0).map((n) => n.name).join(" ") === "Bb3 Bb3 C4 C4 D4 D4 Eb4 D4 G3");
  is(`each level has more notes than the one below (${levels.map((l) => heard(l).length).join(" < ")})`, levels.every((l, i) => !i || heard(l).length > heard(levels[i - 1]).length));
  { const ids = new Set(all.map((n) => n.id)), srcs = levels.slice(0, 3).flatMap((l) => l.staves.flatMap((s) => s.bars.flat())).filter((e) => e.notes?.length);
    is("every note of a level says which of the page it is", srcs.length && srcs.every((e) => e.src?.length && e.src.every((x) => ids.has(x)))); }

  // ── the leap ──
  const cello = tune(S.bars(work, 28, 34)).filter(([on]) => on <= 18), home = W.leapStudy(recipes.leap, { key: 0, leap: 5, instrument: "cello" });
  is(`with a fifth, in G minor, the study is what the cello plays in bars 28 to 34 (${cello.length} notes)`, J(tune(home)) === J(cello) && home.first === 28);
  { const f = W.find(work, recipes.leap); is(`the figure is in the page at ${f.map((x) => `${x.bar}/${x.part}`).join(" ")}`, J(f.map((x) => [x.bar, x.part])) === "[[28,0],[30,0],[32,0],[36,1],[38,1]]"); }
  { const grid = [4, 5, 6, 7, 8].flatMap((leap) => W.KEYS.flatMap((_, key) => ["cello", "piano"].map((instrument) => ({ leap, key, instrument, s: W.leapStudy(recipes.leap, { key, leap, instrument }) }))));
    const full = (s) => s.staves[0].bars.every((b) => Math.abs(b.reduce((t, e) => t + e.dur, 0) - 3) < 1e-6), low = Math.min(...grid.filter((g) => g.instrument === "cello").flatMap((g) => heard(g.s).map((n) => n.midi))), high = Math.max(...grid.filter((g) => g.instrument === "cello").flatMap((g) => heard(g.s).map((n) => n.midi)));
    is(`all its studies (${grid.length}): bars of three, and the cello's within its strings (${low} to ${high})`, grid.every((g) => full(g.s)) && low >= 36 && high <= 76);
    is("no two the same", new Set(grid.map((g) => J(tune(g.s)))).size === grid.length);
    is("each leap is as wide as it says", grid.every((g) => W.find({ ...g.s, staves: [g.s.staves[0]] }, { bars: [28, 34], find: { ...recipes.leap.find, parts: [0] } }).every((f) => f.leap === g.leap))); }

  // ── the phrase ──
  const R = W.roles(work, recipes.phrase), w = (id, set) => W.weight(R[id], set), flat = { lean: 0, leap: 0, grow: 0 };
  is("with nothing decided no note leans over its resolution, nor a bar over the last", w("m28-1-0", flat) === w("m28-1-1", flat));
  const [sigh, question, climb] = recipes.phrase.readings.map((r) => r.set);
  is("the sigh: what leans over what it leans on; the question: the leap over both; the climb: each bar over the last", w("m28-1-0", sigh) > w("m28-1-1", sigh) + 0.2 && w("m28-1-2", question) > w("m28-1-0", question) && w("m32-1-2", climb) > w("m30-1-2", climb) && w("m30-1-2", climb) > w("m28-1-2", climb));
  is("a weight is always between 0 and 1", Object.keys(R).every((id) => [0, 1].every((a) => [0, 1].every((b) => [0, 1].every((c) => { const x = w(id, { lean: a, leap: b, grow: c }); return x > 0 && x <= 1; })))));
  is("what is beside it can be read", heard(W.scoreOf(recipes.phrase.beside)).length > 4);

  // ── the silences ──
  { const adagio = others["op5-2-adagio"], full = (w, last) => w.staves.every((s) => s.bars.every((b, i) => !b.length || Math.abs(Math.max(...b.map((e) => e.t + e.dur)) - (i === s.bars.length - 1 ? last : w.meter[0])) < 1e-6));
    is("the bars of the Adagio and the Rondo are full or empty, but for the Adagio's last, which the Allegro's upbeat completes", full(adagio, 3) && full(others["op5-2-rondo"], 2));
    const s = W.silences(adagio, recipes.silences), ones = s.silences.map(() => 1);
    is(`seven gestures, and a silence after each (${s.silences.map((x) => x.written).join(" ")})`, s.gestures.length === 7 && J(s.silences.map((x) => x.written)) === "[2.375,2.375,0.5,0.5,2.875,0.5,3.5]");
    is("who breaks each: the piano four times, the cello, both, and the cello at the Allegro", J(s.silences.map((x) => x.by.join("+"))) === J(["piano", "piano", "piano", "piano", "cello", "cello+piano", "cello"]) && J(s.silences.map((x) => !!x.fermata)) === J([0, 0, 0, 0, 0, 0, 1].map(Boolean)));
    const as = Z.spaced(s, ones), long = Z.spaced(s, [2, ...ones.slice(1)]), t = (x) => J(x.notes.map((n) => [n.on, n.midi]).sort());
    is("as written, it is the page; the first silence twice as long moves all that follows, and nothing before", t(as) === t({ notes: heard(adagio) }) && as.end === 24 - 1 && long.end === as.end + 2.375 && long.notes[0].on === 0 && long.notes.at(-1).on === as.notes.at(-1).on + 2.375);
    const h = Z.heard(s, [1, 1.5, 1, 1, 0.9, 1, 4]); is("what the lengths say: which are written alike, which is furthest; the fermata does not count", J(h.alike) === J([0, 1, 1.1875]) && J(h.furthest) === J([1, 1.5]));
    const none = structuredClone(recipes); none.silences.work = "op9"; is(`said: a work that is not here (${W.problems(none, work, others).join("; ")})`, W.problems(none, work, others).length === 1); }

  // ── the door ──
  { const d = W.door(others["op5-2-rondo"], recipes.door), key = (f) => f.join();
    is(`the figure is read from bar 162 (${d.start.join(" ")}), and what the work does with it`, key(d.start) === "70,63,68,72" && d.written.length === 7 && d.open(d.written[3]) && !d.open(d.written[4]) && d.open(d.written[6]));
    // (every way walked one by one, against the count)
    const walk = (f, n) => { if (!n) return d.open(f) ? 1 : 0; let c = walk(f, n - 1); for (let v = 0; v < 4; v++) for (const by of [-1, 1]) { const g = d.move(f, v, by); if (g) c += walk(g, n - 1); } return c; };
    const two = [3, 4, 5].map((n) => [d.ways(d.start, n), walk(d.start, n)]); is(`the ways counted are the ways walked (${two.map((x) => x[0]).join(" ")}; in seven, ${d.ways(d.start, 7)})`, two.every(([a, b]) => a === b) && d.ways(d.start, 7) === 44247);
    is("the least is three steps, one less than Beethoven's four: with two there is no way", d.far(d.start) === 3 && d.ways(d.start, 2) === 0 && d.ways(d.start, 3) > 0);
    is("in bar 165 he moves two notes at once", d.written[4].filter((m, i) => m !== d.written[3][i]).length === 2);
    is("no note leaves the range", d.move([74, 63, 68, 72], 0, 1) === null && d.move([70, 62, 68, 72], 1, -1) === null && key(d.walk([[2, 1], [0, 0]]).at(-1)) === "70,63,69,72");
    const short = structuredClone(recipes); short.door.steps = 2; is(`said: a door too far (${W.problems(short, work, others).join("; ")})`, W.problems(short, work, others).length === 1); }

  // ── the player heard ──
  { const instruments = readEdn(await at("../../81-exercises/instruments.edn")), ex = W.exerciseOf("leap", recipes.leap, { work: "op5-2-allegro", tempo: 72, play: ["cello0"] });
    is(`an exercise of Study 81, its notes from a work (${E.problems(ex, instruments).join("; ")})`, E.problems(ex, instruments).length === 0);
    is("said there: a work without its bars", /:bars is/.test(E.problems({ ...ex, material: { source: "work", work: "x" } }, instruments).join()));
    const evs = W.expected(ex, home, ["cello0"]), good = X.told(ex, evs, perform(evs, {}, { tempo: 72 }), 72, 3), half = X.told(ex, evs, perform(evs, {}, { tempo: 72 }).slice(0, 8), 72, 3);
    is(`played as written, all of it is heard (${good.heard} of ${good.of}); half of it, less (${half.heard})`, good.heard === evs.length && good.total > 0.95 && half.total < 0.75);
    const two = W.expected(W.exerciseOf("ladder", recipes.ladder, { work: "op5-2-allegro", tempo: 60, play: ["piano1", "piano2"] }), levels[2], [null, "piano1", "piano2"]); is("the pianist is asked for both hands and not for the cello", two.length > 0 && heard(levels[2]).filter((n) => n.staff > 0).every((n) => two.some((e) => e.midi === n.midi))); }

  // ── the notebook ──
  is(`the notebook: no problems (${N.problems(nb, texts).join("; ")})`, N.problems(nb, texts).length === 0);
  for (const t of nb.tests) { const r = P.runTest(nb, t); is(`its own test :${t.id}: ${r.paths.join()} · offers ${r.offers.join(" ") || "nothing"}`, r.ok); }
  for (const [id, p] of Object.entries(nb.states)) is(`page :${id}: the same holes in English and Spanish, and a recipe for its line`, J(...["en", "es"].map((l) => N.paragraphs(p, l).flatMap((x) => L.pieces(x).filter((y) => y.src).map((y) => y.src)).sort()).slice(0, 1)) === J(N.paragraphs(p, "es").flatMap((x) => L.pieces(x).filter((y) => y.src).map((y) => y.src)).sort()) && p.lines.every((l) => recipes[l.slice(1)]));
  return { results, notes };
}

export function report({ results, notes }) {
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  const bad = results.filter((r) => !r[1]).length;
  console.log(`${results.length - bad} / ${results.length} passed`);
  return bad ? 1 : 0;
}
