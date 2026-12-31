// SPDX-License-Identifier: MPL-2.0
// @kairotic/cac · rests.mjs, in Node: voices that rest, judged by the rules of the kernels on what sounds (discussion #323;
// the box, cac judge, in tests/cac.mjs).
//   node tests/rests.mjs
import * as R from "../packages/rules/assets/rules.mjs";
import S from "../packages/cac/assets/rests.mjs";
import C from "../packages/cac/assets/continuo.mjs";

let failed = 0;
const is = (label, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "✓" : "✗"} ${label}${ok ? "" : " — " + detail}`); };
const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = (p) => STEP[p[0]] + (p.includes("#") ? 1 : 0) - (p.slice(1).includes("b") ? 1 : 0) + 12 * (Number(p.at(-1)) + 1);
const line = (s) => s.split(" ").map((x, i) => { const [p, fig] = x.split(":"); return { midi: midi(p), name: p, units: 1, strong: [i % 2 === 0], ...(fig ? { fig } : {}) }; });
const rng = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const listOf = (ob, x) => (ob.voices === 2 ? { top: x.top } : x);
const codes = (ob, voices) => Object.fromEntries(ob.names.map((n, i) => [n, voices[i].split(" ").map((p) => (p === "-" ? null : ob.code(p)))]));

// with no silence, the kernel's own verdict and chords: valid realizations, and the same with notes changed at random
let seen = 0, broken = 0;
const differ = [];
for (const [bass, key] of [["c3 b2 c3 a2 g2 g2 c3", "C"], ["a2 g#2 a2 f2 e2 e2 a2", "a minor"], ["c3 b2:6/5 c3 f2:6 g2:6/4 g2:7 c3", "C"], ["d3 c#3 d3 g2 a2 a2 d3", "d minor"]])
  for (const [voices, style] of [[2, "partimento-1"], [3, "partimento-2"], [3, "modal-2"], [3, "continuo-2"], [4, "chorale-4"], [4, "bach-4"], [4, null]]) {
    const ob = R.fromNotes({ notes: line(bass), key, voices, ...(style ? { style } : {}) }), r = rng(voices * 7 + bass.length);
    for (let i = 0; i < 12; i++) {
      let x = null;
      try { x = ob.search({ temp: 2, r, ms: 400 }); } catch (e) { if (!e.tooLong) throw e; }
      if (!x) break;
      const y = Object.fromEntries(Object.entries(listOf(ob, x)).map(([n, U]) => [n, [...U]]));
      for (let k = 0; k < i % 4; k++) { const n = ob.names[Math.floor(r() * ob.names.length)], t = Math.floor(r() * y[n].length), from = ob.names[Math.floor(r() * ob.names.length)]; y[n][t] = y[from][Math.floor(r() * y[from].length)]; }
      const own = ob.judge(y), here = S.judge(R, ob, y);
      seen++; if (own) broken++;
      if (own !== here.why || JSON.stringify(ob.chords(y)) !== JSON.stringify(here.chords)) differ.push(`${style} ${bass}: ${own} · ${here.why} · ${ob.chords(y)} · ${here.chords}`);
    }
  }
is(`no silence: the kernel's verdict and chords (${seen} realizations, ${broken} of them with a fault)`, seen > 150 && broken > 50 && !differ.length, `${seen} ${broken} ${differ.slice(0, 5).join("\n")}`);

// any note of a valid realization silent: read to the end, whatever the style
let threw = "", some = 0;
for (const [voices, style] of [[2, "partimento-1"], [3, "partimento-2"], [3, "modal-2"], [4, "chorale-4"], [4, "bach-4"]]) {
  const ob = R.fromNotes({ notes: line("c3 b2 c3 a2 g2 g2 c3"), key: "C", voices, style }), r = rng(5);
  for (let i = 0; i < 40; i++) {
    const x = ob.search({ temp: 1, r, ms: 1000 }), y = Object.fromEntries(Object.entries(listOf(ob, x)).map(([n, U]) => [n, U.map((c) => (r() < 0.3 ? null : c))]));
    try { const j = S.judge(R, ob, y); some++; if (j.why !== null && !/^unit \d+: /.test(j.why)) threw = j.why; } catch (e) { threw = `${style}: ${e.stack}`; }
  }
}
is("silences anywhere, in two, three and four voices: judged to the end", some === 200 && !threw, threw);

const four = (bass, voices, style = "chorale-4", key = "C") => { const ob = R.fromNotes({ notes: line(bass), key, voices: 4, style }), x = codes(ob, voices); return { ob, x, ...S.judge(R, ob, x) }; };
// (c: a chorale's cadence by the rules, and the same with the alto silent in its second unit)
const whole = four("c3 f2 g2 c3", ["e4 f4 d4 e4", "c4 c4 b3 c4", "g3 a3 g3 g3"], "bach-4");
const rest = four("c3 f2 g2 c3", ["e4 f4 d4 e4", "c4 - b3 c4", "g3 a3 g3 g3"], "bach-4");
is("a voice that rests: the others read, and where it rests said", whole.why === rest.why && JSON.stringify(rest.silent) === '{"alto":[1]}', `${whole.why} · ${rest.why} · ${JSON.stringify(rest.silent)}`);
is("... the chord there is what sounds", rest.chords[1] === "(5)/3" && rest.chords[0] === whole.chords[0], JSON.stringify(rest.chords));
// parallel octaves between the soprano and the bass are found while the alto rests, and none across the soprano's own silence
const bad = four("c3 d3 e3 c3", ["c5 d5 e5 e5", "g4 - g4 g4", "e4 f4 c4 c4"]);
is("parallels with the bass while another voice rests", /^unit 2: .*parallel octaves/.test(bad.why || ""), bad.why);
const apart = four("c3 d3 e3 c3", ["c5 - e5 e5", "g4 f4 g4 g4", "e4 a3 c4 c4"]);
is("... and none across a silence", !/parallel octaves/.test(apart.why || "") , apart.why);
// two upper voices in 5ths while the third rests
const fifths = four("c3 f2 g2 c3", ["g4 a4 g4 g4", "c4 d4 d4 c4", "g3 - b3 g3"]);
is("parallels between two voices while the third rests", /^unit 2: parallel 5ths between the soprano and the alto/.test(fifths.why || ""), fifths.why);
// a voice that comes in later does not begin the piece; one that ends with it ends it
const two = R.fromNotes({ notes: line("c3 c3 b2 c3"), key: "C", voices: 2, style: "partimento-1" });
is("two voices, the upper one entering late", S.judge(R, two, codes(two, ["- e4 d4 e4"])).why === null, S.judge(R, two, codes(two, ["- e4 d4 e4"])).why);
is("... its end still judged", /ends on an octave or a 3rd/.test(S.judge(R, two, codes(two, ["- e4 g4 g4"])).why || ""), S.judge(R, two, codes(two, ["- e4 g4 g4"])).why);

// a melody given, four voices: its parallels with the bass are said, with or without a silence, and nothing else is asked of it
const given = (bass, voices, style = "chorale-4") => {
  const ob = R.fromNotes({ notes: line(bass), key: "C", voices: 4, style, soprano: line(voices[0]) }), x = codes(ob, voices);
  return { kernel: ob.judge(x), under: S.under(R, ob, x, style), judged: S.judge(R, ob, x, { given: true }).why };
};
const clear = given("c3 f2 g2 c3", ["e4 f4 d4 e4", "c4 c4 b3 c4", "g3 a3 g3 g3"], "bach-4");
is("a melody without parallels with the bass: the kernel's verdict", clear.under === clear.kernel && clear.judged === clear.kernel, JSON.stringify(clear));
const oct = given("c3 d3 e3 c3", ["c5 d5 e5 e5", "g4 f4 g4 g4", "e4 a3 c4 c4"]);
is("parallel octaves between the melody and the bass", /^unit 2: parallel octaves \(the soprano and the bass\)$/.test(oct.under) && oct.under === oct.judged, JSON.stringify(oct));
const fifth = given("c3 d3 e3 c3", ["g4 a4 b4 g4", "e4 f4 g4 e4", "c4 d4 g3 c4"]);
is("... and parallel 5ths, said before what comes later", /^unit 2: parallel 5ths \(the soprano and the bass\)$/.test(fifth.under), JSON.stringify(fifth));
const leap = given("c3 f2 g2 c3", ["e4 c5 b4 c5", "c4 a4 g4 g4", "g3 f4 d4 e4"]);
is("... its leaps, its beginning and its end stay its own", !/soprano and the bass/.test(leap.under || ""), JSON.stringify(leap));

// a continuo whose right hand rests
const vs = (s) => s.split(" ").map((p) => (p === "-" ? null : { midi: midi(p), name: p }));
const cont = (top, middle) => C.judge(R, { soprano: null, top: vs(top), middle: vs(middle), bass: line("c3 b2 c3 c3"), key: "C", style: "continuo-2" });
const full = cont("e4 g4 e4 e4", "g3 g3 g3 g3"), hand = cont("e4 - e4 e4", "g3 g3 g3 g3");
is("a continuo's right hand that rests: judged on what sounds", full.ok === hand.ok && hand.why === full.why && JSON.stringify(hand.silent) === '{"right hand 1":[1]}', JSON.stringify([full, hand]));
const far = cont("e4 f##4 e4 e4", "g3 g3 g3 g3").why;
is("... a note that is none of the key is said, with its unit", /^unit 2: /.test(far), far);

if (failed) { console.error(`${failed} failed`); process.exit(1); }
