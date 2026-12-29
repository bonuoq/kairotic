// SPDX-License-Identifier: MPL-2.0
// @kairotic/cac · bass.mjs, in Node: how a phrase may end and the figured basses that lead there, from a melody
// (discussion #323; the boxes, cac cadence and cac bass, in tests/cac.mjs). Needs squint-cljs, as the engine's studies do:
//   npm install --no-save squint-cljs@0.16.220
//   node tests/bass.mjs
import * as R from "../packages/rules/assets/rules.mjs";
import I from "../packages/cac/assets/inner.mjs";
import K, { TYPES, SOURCES } from "../packages/cac/assets/bass.mjs";
import F from "../packages/cac/assets/figures.mjs";
import aside from "../packages/cac/assets/aside.mjs";

let failed = 0;
const is = (label, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "✓" : "✗"} ${label}${ok ? "" : " — " + detail}`); };
const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = (p) => STEP[p[0]] + (p.includes("#") ? 1 : 0) - (p.slice(1).includes("b") ? 1 : 0) + 12 * (Number(p.at(-1)) + 1);
const phrase = (s, key, more = {}) => { const melody = s.split(" ").map((name) => ({ midi: midi(name), name })); return { melody, strong: melody.map((_, i) => i % 2 === 0), key, ...more }; };
const hand = (s) => s.split(" ").map((x) => { const [name, fig] = x.split(":"); return name === "-" ? null : { midi: midi(name), name, ...(fig ? { fig } : {}) }; });

const twinkle = phrase("c5 c5 g5 g5 a5 a5 g5 g5", "C major"), answer = phrase("f5 f5 e5 e5 d5 d5 c5 c5", "C major");
{
  const o = K.cadences(twinkle);
  is("a phrase that ends on its 5th: a half cadence recommended, one row a type, the cheapest first",
     o.rows[0].type === "half" && new Set(o.rows.map((r) => r.type)).size === o.rows.length && o.rows.every((r, i) => !i || r.cost >= o.rows[i - 1].cost), JSON.stringify(o.rows.map((r) => [r.type, r.cost])));
  is("... each with its three basses, named, figured and under the melody",
     o.rows.every((r) => r.midis.every((m, i) => m === midi(r.names[i]) && m < twinkle.melody[r.at + i].midi) && r.figs.length === 3 && r.claims.length && r.claims.every((c) => c.why)), JSON.stringify(o.rows[0]));
  is("... and what does not fit, with the note that prevents it", o.out.length === 1 && o.out[0].type === "deceptive" && /last note, G, is not in vi/.test(o.out[0].why), JSON.stringify(o.out));
  const half = K.cadences(twinkle, { type: "half" });
  is("one type asked for: its ways, none of another", half.rows.length > 3 && half.rows.every((r) => r.type === "half"), String(half.rows.length));
  is("... in another key", K.cadences(twinkle, { type: "authentic", key: "G major" }).rows[0]?.key === "G major");
  const no = K.cadences(twinkle, { type: "deceptive" });
  is("... one that does not fit is said, and not changed for another", !no.rows.length && /last note, G/.test(no.why), no.why);
  is("... nor one there is not", /no cadence is called open/.test(K.cadences(twinkle, { type: "open" }).why));
}
{
  const open = "g5 g5 f5 f5 e5 e5 d5 d5";
  is("a fragment may end open; a whole piece may not", K.cadences(phrase(open, "C major")).rows[0].type === "half" && !K.cadences(phrase(open, "C major", { passage: false })).rows.some((r) => r.type === "half"));
  const d = K.cadences(phrase("d5 f5 e5 d5 c5 d5 a4 b4 c5 b4 a4 g4 a4 f4 e4 d4", "d dorian"));
  is("a church mode read as the minor or the major with its 3rd, and said so", d.key === "D minor" && d.mode === "dorian", JSON.stringify([d.key, d.mode]));
}

// a line as cac inner reads it from a tree, and whether what it writes sounds the chords the figures ask
const above = (spec, r) => I.inner(R, { soprano: spec.melody, key: spec.key, want: 1,
  bass: F.asRead(r.midis.map((m, t) => ({ midi: m, name: r.names[t], units: 1, fig: r.figs[t], strong: [spec.strong[t]], ...(r.keys[t] ? { key: r.keys[t] } : {}) })), spec.key) });
{
  const plan = K.plan(answer);
  is("a melody alone: the cadence recommended, and an origin at a time", plan.cadence.type === "authentic" && plan.steps.map((s) => s.source).join() === SOURCES.join(), JSON.stringify(plan));
  const seen = [], rows = [];
  for (const s of plan.steps) { const o = K.bass(answer, { ...s.want, not: seen }, s.source); for (const r of o.rows) { rows.push(r); seen.push(r.id); } }
  is(`basses from several origins, none twice (${rows.map((r) => r.label).join(", ")})`, new Set(rows.map((r) => r.source)).size >= 3 && new Set(seen).size === seen.length);
  const c = plan.cadence;
  is("... every one ends with the cadence", rows.every((r) => [1, 2].every((i) => (r.midis[c.at + i] - c.midis[i]) % 12 === 0)), rows.map((r) => r.names.join(" ")).join("\n"));
  is("... as notes a tree writes", rows.every((r) => r.midis.every((m, i) => m === midi(r.names[i]) && m < answer.melody[i].midi)));
  is("... each admits what it says: an alto and a tenor, by cac inner", rows.some((r) => r.chorale) && rows.every((r) => r.chorale === above(answer, r).alternatives.some((a) => !a.warning)));
}
{
  // written by hand: the bass's last notes, where they are; what the box proposed: its degrees, in any octave
  const mine = K.bass(answer, { notes: hand("- - - - - f3:6/5 g3 c3") });
  is("a cadence written by hand: its notes kept as they are, in their octave, and its figures", mine.rows.length && mine.rows.every((r) => r.names.slice(-3).join(" ") === "f3 g3 c3" && r.figs[5] === "6/5"), JSON.stringify(mine));
  const low = K.bass(answer, { notes: hand("- - - - - - g2 c3") });
  is("... two notes are enough", low.rows.length && low.rows.every((r) => r.names.slice(-2).join(" ") === "g2 c3"), JSON.stringify(low));
  is("... one that is no cadence is said", /no cadence is known that ends D–E/.test(K.bass(answer, { notes: hand("- - - - - - d3 e3") }).why || ""), JSON.stringify(K.bass(answer, { notes: hand("- - - - - - d3 e3") })));
  is("... and one that stops short of the melody's end", /does not reach the end/.test(K.plan(answer, { notes: hand("- - - - g2 c3 - -") }).why));
  const c = K.cadences(answer, { type: "plagal" }).rows[0], notes = answer.melody.map((_, t) => (t >= c.at ? { midi: c.midis[Math.min(t - c.at, 2)], name: c.names[Math.min(t - c.at, 2)] } : null));
  is("the one the box proposed, by its id and its notes", K.plan(answer, { id: c.id, notes }).cadence.id === c.id);
  is("... its notes changed: read as written by hand", K.plan(answer, { id: c.id, notes: hand("- - - - - f3 g3 c3") }).cadence.type === "authentic");
  const any = K.plan(answer, { any: true });
  is("any: a bass inside each type of cadence", any.steps.length === K.cadences(answer).rows.length && K.bass(answer, any.steps[1].want).cadence.type === K.cadences(answer).rows[1].type);
}
{
  // in minor the dominant's figure needs no accidental: its leading tone is the key's
  const a = phrase("e5 e5 c5 d5 e5 f5 e5 d5 c5 b4 a4 a4", "A minor"), r = K.bass(a).rows.find((x) => x.chorale);
  const x = above(a, r), pcs = (t) => new Set([r.midis[t], a.melody[t].midi, x.ob.midi(x.alternatives[0].R.alto[t]), x.ob.midi(x.alternatives[0].R.tenor[t])].map((m) => m % 12));
  const at = r.names.findIndex((n, t) => n.startsWith("e") && r.figs[t] === "5/3" && t > 8);
  is("... the dominant with its leading tone", at > 0 && pcs(at).has(8), r.names.join(" "));
}
{
  // a key is what the engine heard; what a chord has from outside it, its figures say
  const n = (name, fig, key) => ({ midi: midi(name), name, fig, ...(key ? { key } : {}) }), read = (x, key) => { const [y] = F.asRead([x], key); return [y.fig, y.key || null]; };
  const chord = (x, key) => (F.chordIn(x, key)?.pcs || []).join();
  const cases = [["d3", "7/♮5", "C minor", "2,5,9,0"], ["b2", "♯5/3", "A minor", "11,2,6"], ["f3", "5/♮3", "C minor", "5,9,0"], ["f#3", "6/5", "C major", "2,6,9,0"], ["g3", "5/3", "C minor", "7,11,2"], ["b2", "6/5", "C minor", "7,11,2,5"], ["e3", "6/3", "C minor", "0,4,7"], ["d3", "#", "C major", "2,6,9"], ["d3", "3♯", "C major", "2,6,9"]];
  is("a figure's accidentals read against the key signature", cases.every(([p, f, k, pcs]) => chord(n(p, f), k) === pcs), JSON.stringify(cases.map(([p, f, k]) => [p, f, chord(n(p, f), k)])));
  is("... and written so", [["d3", { root: 2, kind: "m7" }, "7", "C minor", "7/♮5"], ["b2", { root: 11, kind: "m" }, "5/3", "A minor", "♯5/3"], ["g3", { root: 7, kind: "" }, "5/3", "C minor", "5/3"], ["a2", { root: 2, kind: "7" }, "6/4/3", "C major", "♯6/4/3"]].every(([p, c, f, k, out]) => F.figureIn(c, f, n(p), k) === out));
  is("the rules' tables given its numbers, and a key that has its chord", JSON.stringify(read(n("f#3", "6/5"), "C major")) === '["6/5","G major"]' && read(n("d3", "7/♮5"), "C minor")[0] === "7" && read(n("d3", "7/♮5"), "C minor")[1] !== null, JSON.stringify(read(n("d3", "7/♮5"), "C minor")));
  const C6 = F.asWritten([n("eb3", "5/3"), n("g3", "5/3"), n("f3", "5/3"), n("b2", "7"), n("eb3", "5/3"), n("eb3"), n("eb3", "5/3", "Eb major")], "C minor", [[], [], [], [], [71]]);
  is("⑥ and ⑦ in minor, a chord each: ⑦ natural, raised, ⑥ natural but in a voice that goes up, both; none where the melody sings the other, without a figure or in major",
     JSON.stringify(C6) === JSON.stringify([[[6, 0, true]], [[6, 1, true]], [[5, 1, "rising"]], [[5, 0, true], [6, 1, true]], null, null, null]), JSON.stringify(C6));
  is("... what is of its key left as it is", [n("d3", "7", "C major"), n("g3", "5/3"), n("c3", "5/4"), { midi: 48, name: "c3" }].every((x) => F.asRead([x], "C minor")[0] === x));
  // what sounds is the engine's chord, whatever way it is written
  const lines = [phrase("g4 g4 eb4 f4 g4 eb4 d4 c4", "C minor"), phrase("c5 c5 bb4 ab4 g4 f4 g4 g4", "C minor"), phrase("c5 d5 e5 e5 d5 d5 c5 b4 c5 a4 g4 g4", "C major")];
  let marked = 0, wrong = [];
  for (const a of lines) for (const r of ["bridge", "skeleton"].flatMap((source) => K.bass(a, null, source).rows)) {
    if (!r.chorale) continue;
    const { ob, alternatives: [x] } = above(a, r);
    r.figs.forEach((f, t) => { if (!/[♯♭♮]/.test(f)) return; marked++;
      const c = F.chordIn(n(r.names[t], f), r.keys[t] || a.key), up = [x.R.alto[t], x.R.tenor[t]].map((v) => ob.midi(v) % 12); if (!c || !up.every((p) => c.pcs.includes(p))) wrong.push([r.names[t], f, up]); });
  }
  is(`basses with accidentals in their figures (${marked}): the alto and the tenor sound them`, marked > 0 && !wrong.length, JSON.stringify(wrong));
}
is("asked aside, without a Worker, the same answer here", (await aside.ask("b1", "cadences", [twinkle, null])).rows[0].id === K.cadences(twinkle).rows[0].id);
is("every type has a name", Object.keys(TYPES).length === 6);

console.log(failed ? `✗ ${failed} failed` : "✓ all passed");
process.exit(failed ? 1 : 0);
