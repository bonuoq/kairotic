// SPDX-License-Identifier: MPL-2.0
// @kairotic/cac · prelude.mjs, in Node: a chorale prelude from a melody (discussions #342, #323; the box, cac prelude, in tests/cac.mjs; the engine,
// in Study 97's own tests). Needs squint-cljs, as the engine's studies do:
//   npm install --no-save squint-cljs@0.16.220
//   node tests/prelude.mjs
import { chordIn, altered } from "../packages/cac/assets/figures.mjs";
import K, { toStudy, toTree, figureOf } from "../packages/cac/assets/prelude.mjs";

let failed = 0;
const is = (label, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "✓" : "✗"} ${label}${ok ? "" : " — " + detail}`); };
const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const midi = (p) => { const [, l, a, o] = /^([a-g])([#b]*)(-?\d)$/.exec(p); return STEP[l] + [...a].reduce((s, c) => s + (c === "#" ? 1 : -1), 0) + 12 * (Number(o) + 1); };
const notes = (s, u = 1) => { let t = 0; return s.split(" ").flatMap((x) => { const [p, d] = x.split("*"), dur = Number(d || 1) * u, at = t; t += dur; return p === "-" ? [] : [{ t: at, dur, midi: midi(p), name: p }]; }); };
// Vater unser, two phrases, with their eighths (an old melody, of 1539)
const TUNE = "g4 g4 eb4 f4 g4*0.5 f4*0.5 eb4 d4 c4 g4 g4 f4 bb4 g4*0.5 f4*0.5 eb4 f4 g4", spec = { notes: notes(TUNE), key: "C minor", ends: [8], bar: 4 };
const at = (v, t) => v.notes.find((n) => n.t <= t + 1e-6 && n.t + n.dur > t + 1e-6);

const r = await K.prelude(spec), [S, A, T, B] = r.voices;
is("a melody, and under it an alto, a tenor and a bass", same(r.voices.map((v) => v.name), ["soprano", "alto", "tenor", "bass"]));
is("the melody is the one given, with its eighths", same(S.notes.map(({ t, dur, midi, name }) => ({ t, dur, midi, name })), spec.notes));
is("every voice sounds from the melody's first note, and none after its last", r.voices.every((v) => { let e = 0; for (const n of v.notes) { if (n.t < e - 1e-6) return false; e = n.t + n.dur; } return at(v, 0) && at(v, 15) && Math.abs(e - 16) < 1e-6; }));
is("each note's name is its pitch", r.voices.every((v) => v.notes.every((n) => midi(n.name) === n.midi)));
is("on each beat no voice is over another", Array.from({ length: 16 }, (_, q) => r.voices.map((v) => at(v, q)?.midi).filter((m) => m != null)).every((ms) => ms.every((m, i) => !i || m <= ms[i - 1])));
is("what is between the beats says what it is", [A, T, B].every((v) => v.notes.every((n) => Math.abs(n.t - Math.round(n.t)) < 1e-6 || n.figure)) && [A, T, B].some((v) => v.notes.some((n) => /^figure 1$/.test(n.figure || ""))), JSON.stringify(A.notes));
is("the bass has the figures of its chords", B.notes.filter((n) => n.fig).length >= 6 && B.notes.every((n) => !n.fig || Number.isInteger(n.t)));
const drawn = [r, ...(await Promise.all([1, 2, 3, 4].map((planSeed) => K.prelude({ ...spec, planSeed }))))].filter((x) => x.voices), figs = drawn.flatMap((x) => x.voices[3].notes.filter((n) => n.fig).map((n) => ({ n, x })));
is("... read in the key each says, they are the chords the engine has there, whatever they have from outside it", figs.every(({ n, x }) => { const c = chordIn(n, n.local || x.key), t = n.t; return c && c.pcs.includes(n.midi % 12) && [1, 2].filter((v) => { const m = at(x.voices[v], t); return m && m.t === t && !m.figure && c.pcs.includes(m.midi % 12); }).length + [1, 2].filter((v) => at(x.voices[v], t)?.t !== t).length >= 1; }), JSON.stringify(figs.filter(({ n, x }) => !chordIn(n, n.local || x.key)).map(({ n }) => [n.t, n.name, n.fig, n.local])));
is("two phrases, each with its close and the others that Bach has there", r.phrases.length === 2 && r.phrases.every((p) => p.closes.some((c) => c.id === p.close) && Math.abs(p.closes.reduce((s, c) => s + c.share, 0) - 1) < 1e-9));
is("four figures, and there are more to choose from", r.figures.length === 4 && r.offered.length > 10 && r.figures.some((f) => f.on > 0));

const again = await K.prelude(spec), other = await K.prelude({ ...spec, draw: 2 });
const chords = (x) => x.voices[3].notes.filter((n) => n.fig).map((n) => `${n.t} ${n.name} ${n.fig}`);
is("the same again; another drawing over the same chords", same(again.voices, r.voices) && !same(other.voices, r.voices) && same(chords(other), chords(r)) && same(other.phrases, r.phrases));
const to = "cm ii V", turned = await K.prelude({ ...spec, fixed: { 1: to } });
is("a close that is chosen is the one it has, and the first phrase's stands", turned.phrases[1].close === to && turned.phrases[0].close === r.phrases[0].close);
const none = await K.prelude({ ...spec, fixed: { 1: "Eb V7 vi" } });
is("a close that no alto and tenor go with: said, with the closes to choose another", /no alto and tenor/.test(none.why) && none.phrases[1].close === "Eb V7 vi" && !none.voices, none.why);
const free = await K.prelude({ ...spec, lead: "none" });
is("free figuration: no figure leads", !free.figures.length && free.voices.every((v) => v.notes.every((n) => !/^figure/.test(n.figure || ""))) && free.moving.some((m) => m.length));
const own = await K.prelude({ ...spec, figures: ["xxxx 1 -2 1 -2"], lead: "more" });
is("a figure written by hand leads, by itself", same(own.figures.map((f) => f.id), ["xxxx 1 -2 1 -2"]) && own.figures[0].on > 0, JSON.stringify(own.figures));
const unphrased = await K.prelude({ ...spec, order: "none" }), other2 = await K.prelude({ ...spec, order: r.orders[1]?.order });
is("a phrase of four figures that comes again, others there could be, one that is chosen, or none", r.order.length === 4 && r.phrased.length > 0 && r.orders.length > 1 && same(other2.order, r.orders[1].order) && !unphrased.order && !unphrased.phrased.length && !same(unphrased.voices, r.voices), JSON.stringify([r.order, r.orders, r.phrased]));
const three = await K.prelude({ ...spec, per: 3 });
is("the beat in three: every note under the melody on a third of it", three.voices.slice(1).every((v) => v.notes.every((n) => Math.abs(n.t * 3 - Math.round(n.t * 3)) < 1e-6)) && three.voices[1].notes.concat(three.voices[2].notes).some((n) => Math.abs(n.t - Math.round(n.t)) > 0.1));
const still = await K.prelude({ ...spec, kind: "still", late: "none", lead: "none" });
is("nothing moves, where that is asked", still.voices.slice(1).every((v) => v.notes.every((n) => !n.figure || n.figure === "passing")) && still.moving.every((m) => !m.length));
const halves = await K.prelude({ ...spec, notes: notes(TUNE, 2), ends: [16], unit: 2, bar: 8 });
is("a melody written in halves, with their unit, gives the same, twice as long", same(halves.voices.map((v) => v.notes.map((n) => [n.t / 2, n.dur / 2, n.midi])), r.voices.map((v) => v.notes.map((n) => [n.t, n.dur, n.midi]))));
const breath = await K.prelude({ ...spec, ends: [], notes: notes(TUNE.replace("c4 g4 g4 f4 bb4", "c4 -*2 g4 g4 f4 bb4")) });
is("a silence ends a phrase; it stays in the melody, and the voices go on under it", breath.phrases.length === 2 && !at(breath.voices[0], 8.5) && !!at(breath.voices[3], 8.5), breath.why);
const major = await K.prelude({ notes: notes("c5 c5 g4 g4 a4 b4 c5 g4 a4 a4 g4 f4 e4 d4 c4*2"), ends: [8], bar: 4 });
is("with no key, the likeliest one, and the others beside it", major.key === "C major" && major.keys[0].name === "C major" && major.keys.length >= 4 && !major.why, `${major.key} ${major.why}`);

for (const [what, x, why] of [["a note shorter than an eighth", { notes: notes("c5*0.25 d5*0.75 e5 d5 c5") }, /shorter than an eighth/], ["a phrase too short", { ends: [2] }, /three quarters/], ["an end off the beat", { ends: [4.5] }, /off the beat/],
  ["a chord", { notes: [...spec.notes, { t: 0, dur: 1, midi: 60 }] }, /more than one voice/], ["no key", { key: "H minor" }, /no key/]]) { const x2 = await K.prelude({ ...spec, ...x }); is(`${what}: said, and nothing is written`, why.test(x2.why || "") && !x2.voices, x2.why); }
is("keys, from a tree's to the study's and back", same(["C minor", "f# minor", "Eb major", "D", "d dorian"].map(toStudy), ["cm", "f#m", "Eb", "D", "dm"]) && same(["cm", "f#m", "Eb"].map(toTree), ["C minor", "F# minor", "Eb major"]));
is("a bass's figure, by its chord", same([figureOf(48, [0, 4, 7]), figureOf(52, [0, 4, 7]), figureOf(53, [7, 11, 2, 5]), figureOf(50, [0, 4, 7])], ["5/3", "6/3", "4/2", null]));

console.log(failed ? `${failed} failed` : "all ok");
process.exit(failed ? 1 : 0);
