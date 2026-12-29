// SPDX-License-Identifier: MPL-2.0
// @kairotic/cac · inner.mjs, in Node: the alto and the tenor between a melody and a bass given, as alternatives with
// their why (discussion #323; the box, cac inner, in tests/cac.mjs).
//   node tests/inner.mjs
import * as R from "../packages/rules/assets/rules.mjs";
import I from "../packages/cac/assets/inner.mjs";

let failed = 0;
const is = (label, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "✓" : "✗"} ${label}${ok ? "" : " — " + detail}`); };
const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = (p) => STEP[p[0]] + (p.includes("#") ? 1 : 0) - (p.slice(1).includes("b") ? 1 : 0) + 12 * (Number(p.at(-1)) + 1);
const line = (s) => s.split(" ").map((x, i) => { const [p, fig] = x.split(":"); return p === "-" ? null : { midi: midi(p), name: p, units: 1, strong: [i % 2 === 0], ...(fig ? { fig } : {}) }; });
const run = (soprano, bass, key, more = {}) => I.inner(R, { soprano: line(soprano), bass: line(bass), key, ...more });
const distinct = (o) => new Set(o.alternatives.map((a) => a.id)).size === o.alternatives.length;

for (const [name, s, b, key, style] of [
  ["C major", "c5 d5 e5 f5 e5 d5 c5", "c3 b2 c3 a2 g2 g2 c3", "C"],
  ["A minor", "a4 b4 c5 d5 c5 b4 a4", "a2 g#2 a2 f2 e2 e2 a2", "a minor"],
  ["C major, chorale-4", "c5 d5 e5 f5 e5 d5 c5", "c3 b2 c3 a2 g2 g2 c3", "C", "chorale-4"],
]) {
  const o = run(s, b, key, { style });
  is(`${name}: six alternatives, no two alike, the cheapest first, counted (${o.count})`,
     o.alternatives.length === 6 && distinct(o) && o.alternatives.every((a, i) => !i || a.cost >= o.alternatives[i - 1].cost) && Number(o.count) > 6, o.alternatives.map((a) => a.id).join("\n"));
  // what cac judge does with what the box writes: the chords made as figures, the voices over the bass, the same style
  const judged = o.alternatives.map((a) => { const made = o.ob.chords(a.R); return R.fromNotes({ notes: line(b).map((n, i) => ({ ...n, fig: made[i] })), key, voices: 4, style: style || "bach-4" }).judge(a.R); });
  is("... every one by the rules for cac judge, in the same style", judged.every((j) => j === null) && o.alternatives.every((a) => !a.warning), JSON.stringify(judged));
  is("... each with its why and its claims, each a cost or odds",
     o.alternatives.every((a) => a.why && a.claims.length && a.claims.every((c) => c.why && ("cost" in c) !== ("odds" in c))) && /recommends/.test(o.alternatives[0].why), JSON.stringify(o.alternatives[0].claims));
  const again = run(s, b, key, { style });
  is("... the same seed, the same alternatives", again.alternatives.map((a) => a.id).join() === o.alternatives.map((a) => a.id).join());
  const x = I.any(o, 7);
  is("... any: another valid one, by the rules", x && !x.warning && o.verdict(x.R) === null, x && x.warning);
}
{
  const o = run("e5 d5 d5 c5", "c3:5/3 f3:6/5 g3:5/3 c3:5/3", "C");
  is(`the bass's figures obeyed: the 6/5 made, among ${o.count} ways`, o.alternatives.length > 2 && o.alternatives.every((a) => o.ob.chords(a.R)[1] === "6/5/3"), o.alternatives.map((a) => o.ob.chords(a.R).join(" ")).join("\n"));
  const no = run("e5 d5 c5 b4 c5", "c3:5/3 f3:6/5 g3:6/4 g3:7 c3:5/3", "C");
  is("figures that leave no way: none, the note, the reason, and that there is one without them",
     !no.alternatives.length && no.count === "0" && no.dead.note === 2 && /7th of the chord goes down/.test(no.dead.reasons[0]) && no.figures === true, JSON.stringify(no.dead));
  const rest = run("e5 - f5 g5 g5 f5 e5 e5", "c3 c3 a2 g2 e3 f3 g3 c3", "C", { style: "chorale-4" });
  is("a melody that rests over the bass: the alto and the tenor go on", rest.alternatives.length === 6 && rest.alternatives.every((a) => a.R.alto.length === 8), rest.alternatives.length);
}
{
  // in minor, ⑥ and ⑦ are those the figures say: Vater unser's first notes, an e flat chord in C minor
  const pcs = (o, v, t) => o.ob.midi(v[t]) % 12, all = (o, t, ok) => o.alternatives.length > 2 && o.alternatives.every((a) => [a.R.alto, a.R.tenor].every((v) => ok(pcs(o, v, t))));
  const written = (o) => o.alternatives.map((a) => `${a.R.alto.map(o.ob.spell).join(" ")} | ${a.R.tenor.map(o.ob.spell).join(" ")}`).join("\n");
  const vu = run("g4 g4 eb4 f4 g4 eb4 d4 c4", "c3:5/3 eb3:5/3 c3:5/3 d3:7 b2:6/5 c3:5/3 b2:5/3 c3:5/3", "C minor");
  is("in minor, III with its own ⑦: no b natural over e flat", all(vu, 1, (p) => [3, 7, 10].includes(p)), written(vu));
  is("... the dominant with its leading tone, and ii with its own ⑥", all(vu, 4, (p) => [11, 2, 5, 7].includes(p)) && all(vu, 6, (p) => p !== 10) && all(vu, 3, (p) => p !== 9), written(vu));
  // the melodic minor: the ⑥ of iv raised in a voice that goes up through it to the raised ⑦, and there alone; the figure says it
  const iv = run("c5 bb4 c5 d5 c5", "c3:5/3 eb3:5/3 f3:5/3 g3:5/3 c3:5/3", "C minor");
  const up = iv.alternatives.map((a) => { const v = [a.R.alto, a.R.tenor].find((x) => pcs(iv, x, 2) === 9); return { v, fig: iv.ob.chords(a.R)[2] }; });
  is("... iv: f a♭ c, or f a♮ c with the a♮ going up to b♮, its figure saying so", up.some((x) => x.v) && up.some((x) => !x.v) && up.every(({ v, fig }) => (v ? pcs(iv, v, 3) === 11 && iv.ob.midi(v[3]) - iv.ob.midi(v[2]) === 2 && fig === "5/♮3" : fig === "5/3")), written(iv));
  const sung = run("g4 b4 c5 c5", "c3:5/3 eb3:5/3 c3:5/3 c3:5/3", "C minor", { style: "chorale-4" });
  is("... what the melody sings is not taken from it", sung.unknown.length === 0 && !/scale|not a note/.test((sung.dead?.reasons || []).join()), JSON.stringify(sung.dead));
}
console.log(failed ? `${failed} failed` : "inner: all passed");
process.exit(failed ? 1 : 0);
