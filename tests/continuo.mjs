// SPDX-License-Identifier: MPL-2.0
// @kairotic/cac · continuo.mjs, in Node: a figured bass filled by a keyboard's right hand under a free melody, what it
// warns of, and how it is judged (discussion #323; the boxes, cac partimento, inner and judge, in tests/cac.mjs).
//   node tests/continuo.mjs
import * as R from "../packages/rules/assets/rules.mjs";
import C from "../packages/cac/assets/continuo.mjs";
import I from "../packages/cac/assets/inner.mjs";

let failed = 0;
const is = (label, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "✓" : "✗"} ${label}${ok ? "" : " — " + detail}`); };
const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = (p) => STEP[p[0]] + (p.includes("#") ? 1 : 0) - (p.slice(1).includes("b") ? 1 : 0) + 12 * (Number(p.at(-1)) + 1);
const line = (s) => s.split(" ").map((x, i) => { const [p, fig] = x.split(":"); return p === "-" ? null : { midi: midi(p), name: p, units: 1, struck: true, strong: [i % 2 === 0], ...(fig ? { fig } : {}) }; });
const mean = (v) => v.reduce((a, x) => a + x.midi, 0) / v.length;
const hands = (ob, x) => ["top", "middle"].map((k) => x.R[k].map((c) => ({ midi: ob.midi(c), name: ob.spell(c) })));

// the first phrase of Ah, vous dirai-je over a bass of Study 94's: no alto and tenor fit
const AH = { soprano: line("c5 c5 g5 g5 a5 a5 g5 g5"), bass: line("a3:5/3 a3:6/3 g3:6/3 e3:6/3 d3:5/3 f3:6/5 g3:5/3 g3:5/3"), key: "C major" };
{
  is("where bach-4 finds no alto and tenor", I.inner(R, AH).count === "0");
  const o = C.continuo(R, AH), x = o.draw({ seed: 3 }), [top, middle] = hands(o.ob, x);
  is(`... there is a continuo (${o.count} under the melody's lowest note), the right hand never above it`, Number(o.count) > 1 && top.every((n) => n.midi < 72) && !x.facts.length, top.map((n) => n.name).join(" "));
  const j = C.judge(R, { ...AH, top, middle, style: "continuo-2" });
  is("... by its style's rules when it is judged, with the same warnings, each with its unit, its rule and its why",
     j.ok && j.style === "continuo-2" && JSON.stringify(j.warnings) === JSON.stringify(x.warnings) && x.warnings.length > 0 && x.warnings.every((w) => w.rule && w.why && w.unit >= 0), JSON.stringify([j, x.warnings]));
  is("... the same seed, the same one", JSON.stringify(o.draw({ seed: 3 })) === JSON.stringify(x));
  const no = C.judge(R, { ...AH, top: top.map((n, t) => (t === 6 ? { midi: 69, name: "a4" } : n)), middle, style: "continuo-2" });
  is("... a note outside the chord asked breaks a rule: no warning", !no.ok && /chord|figures/.test(no.why), no.why);
  const bare = C.continuo(R, { bass: AH.bass, key: "C major" }).draw({ seed: 3 });
  is("without a melody: the right hand alone, nothing said against one", bare && bare.warnings.every((w) => w.rule === "dissonance") && !bare.facts.length);
  let err = ""; try { C.continuo(R, { ...AH, voices: 4 }); } catch (e) { err = e.message; }
  is("... asked for four parts, it says it writes three", /writes 3 parts, not 4/.test(err), err);
}
{
  // a low melody over a high bass: the right hand goes above it, which is said and is no warning
  const low = { soprano: line("c4 d4 e4 d4 c4"), bass: line("c4:5/3 b3:6/3 c4:5/3 g3:5/3 c4:5/3"), key: "C major" };
  const o = C.continuo(R, low), x = o.draw({}), [top] = hands(o.ob, x);
  is("a melody below the right hand: said as a fact, not as a warning", mean(top) > mean(low.soprano) && x.facts.length > 0 && x.facts.every((f) => f.rule === "above-melody") && x.warnings.every((w) => w.rule !== "above-melody"), JSON.stringify(x.facts));
}
{
  // what the melody does, case by case: against(soprano, under, units, key)
  const K = { tonic: "C", mode: "major" }, units = (n) => Array.from({ length: n }, (_, t) => ({ strong: t % 2 === 0 }));
  const say = (s, ...under) => { const m = line(s); return C.against(m, under.map((u) => line(u).map((x) => x.midi)), units(m.length), K).warnings.map((w) => `${w.unit} ${w.rule}`).join(); };
  is("the leading tone doubled below", say("b4 c5", "d4 e4", "b3 c4", "g3 c3") === "0 leading-tone-doubled,1 parallels", say("b4 c5", "d4 e4", "b3 c4", "g3 c3"));
  is("fifths in a row with the bass", say("g4 a4", "e4 c4", "c4 f4", "c3 d3").includes("1 parallels"));
  is("a note outside the chord, and none where the melody rests", say("f4 -", "e4 e4", "c4 c4", "c3 c3") === "0 outside-chord");
  const held = line("b4 b4"); held[1].struck = false;
  is("what a held note goes on doing is said once", C.against(held, [[62, 62], [59, 59], [43, 43]], units(2), K).warnings.length === 1);
}
{
  // dissonance: what continuo-2 warns of is what the same style refuses with the rule back in its place
  R.defineStyle({ style: "test-strict", version: "0.1.0", extends: ["partimento-2", "1.0.0"], voice: { extends: "partimento-1", rules: [["edges", false], ["hold", false], ["from-bass", { spacing: 24 }]] } });
  let same = 0, some = 0, n = 0;
  for (const [s, b, key] of [["c5 b4 a4 g4 f4 e4 d4 c4", "c3:5/3 g3:4/2 f3:6/3 e3:6/3 d3:7 g3:7 g3:4/2 c3:5/3", "C"], ["a4 b4 c5 d5 c5 b4 a4", "a2:5/3 g#2:6/5 a2:5/3 f2:7 e2:6/4 e2:7 a2:5/3", "a minor"]])
    for (let seed = 1; seed <= 12; seed++) {
      const spec = { soprano: line(s), bass: line(b), key }, o = C.continuo(R, spec), x = o.draw({ seed, any: true });
      if (!x) continue;
      const strict = R.fromNotes({ notes: spec.bass, key, style: "test-strict" }).judge(x.R), w = x.warnings.filter((y) => y.rule === "dissonance");
      n++; if (w.length) some++; if ((strict === null) === (w.length === 0)) same++;
    }
  is(`dissonances warned of exactly where the strict style refuses (${some} of ${n})`, n > 12 && some > 0 && same === n, `${same} of ${n}`);
}
{
  is("a style that extends it leaves the melody free too; another does not", C.isFree(R, { extends: "continuo-2" }) && !C.isFree(R, "partimento-2") && !C.isFree(R, null));
}
{
  // in minor, ⑥ and ⑦ are those the figures say: an e flat chord in C minor has its b flat, and f minor its a flat, or an a natural on its way up
  const at = (midi, fig, i) => ({ midi, fig, units: 1, strong: [i % 2 === 0] });
  const bass = [[48, "5/3"], [51, "5/3"], [48, "5/3"], [53, "5/3"], [55, "5/3"], [48, "5/3"]].map(([m, f], i) => at(m, f, i));
  const o = C.continuo(R, { bass, key: "C minor" }), pc = (c) => ((o.ob.midi(c) % 12) + 12) % 12;
  let flat = true, up = 0, wrong = 0, said = true;
  for (let s = 1; s < 100; s++) {
    const { R: r } = o.draw({ seed: s, any: true }), raised = ["top", "middle"].filter((v) => pc(r[v][3]) === 9);
    if (["top", "middle"].some((v) => pc(r[v][1]) === 11)) flat = false;
    for (const v of raised) if (pc(r[v][4]) === 11) up++; else wrong++;
    if (/♮3/.test(o.ob.chords(r)[3]) !== (raised.length > 0)) said = false;
  }
  is("in minor, the right hand plays the figures' ⑦, and their ⑥, raised only on its way up to the raised ⑦, the figure saying so", flat && up > 0 && !wrong && said, `${flat} ${up} ${wrong} ${said}`);
}
console.log(failed ? `${failed} failed` : "continuo: all passed");
process.exit(failed ? 1 : 0);
