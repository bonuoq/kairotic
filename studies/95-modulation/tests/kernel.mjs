// SPDX-License-Identifier: MPL-2.0
// Study 95 · modulation: the engine's tests, on the compiled engine. In a page (kernel.html) and in Node:
//   node -e 'import("./studies/95-modulation/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import * as K from "../../91-topoi/kairotic/contract.mjs";
import * as W from "../kairotic/ways.mjs";
import * as S from "../kairotic/sound.mjs";
import { loadExamples, loadEnharmonies } from "../kairotic/load.mjs";

const chordOf = (r) => W.chord_of(W.read_name(r[0]), r[1]);
const ids = (places) => places.map((p) => W.place_id(p));

// every way within the limits, walked one by one with nothing but the habits' own counts: the slow way to the same number
function walked(H, from, to, M, R) {
  const goal = W.read_name(to), G = goal.mode === "major" ? "I" : "i", start = W.read_name(from);
  let n = 0;
  const said = (k, d) => `${k.mode} ${d}`, keyAt = (f, mode) => W.nodes.find((x) => x.tonic && x.mode === mode && W.read_name(x.key).tonic === f)?.key;
  const step = (key, deg, state, fresh, d, r) => {
    if (d === M || (fresh && !H.left[state])) return;
    for (const to2 of Object.keys(H.step[state] || {})) {
      if (key.name === goal.name && to2 === G && ["V", "vii"].includes(deg)) n++;
      at(key, to2, said(key, to2), d + 1, r);
    }
  };
  const at = (key, deg, state, d, r) => {
    step(key, deg, state, true, d, r);
    if (r === R) return;
    for (const what of Object.keys(H.again[state] || {})) {
      const [mode, deg2] = what.split(" "), root = W.chord_parts(chordOf([key.name, deg]))[0];
      const k2 = keyAt(root - W.readings[mode][deg2][0], mode);
      if (k2) step(W.read_name(k2), deg2, what, false, d, r + 1);
    }
  };
  at(start, start.mode === "major" ? "I" : "i", `start ${start.mode}`, 1, 0);
  return n;
}

// the same through an enharmony: the chromatic chords by their table, the keys by their sound, every reading of a chord
// tried in every key and written nearest to the end
function walkedEnharmonic(H, from, to, M, R) {
  const goal = W.read_name(to), G = goal.mode === "major" ? "I" : "i", start = W.read_name(from), said = (k, d) => `${k.mode} ${d}`;
  const pc = (f) => (((f * 7) % 12) + 12) % 12, sound = (k, d) => S.tones(W.chord_of(k, d)).map(pc).sort((a, b) => a - b).join();
  const all = [...new Set(W.nodes.map((x) => x.key))].map(W.read_name);
  const again = (k, d) => {
    const out = new Map();
    for (const [, a, b] of W.enharmonies) if (a === d) for (const k2 of all) {
      if (!W.chromatic[k2.mode][b] || pc(k2.tonic) === pc(k.tonic) || sound(k2, b) !== sound(k, d)) continue;
      if (a === "vii7" && pc(W.chord_parts(W.chord_of(k2, b))[0]) === pc(W.chord_parts(W.chord_of(k, d))[0])) continue;
      const id = [b, k2.mode, pc(k2.tonic)].join(), had = out.get(id), far = (q) => Math.abs(q.tonic - goal.tonic) + Math.abs(q.tonic) / 1000;
      if (!had || far(k2) < far(had[0])) out.set(id, [k2, b]);
    }
    return [...out.values()];
  };
  const ends = (k, deg, to2, e) => (e && k.name === goal.name && to2 === G && W.nodes[W.node_of([k.name, deg])].dominant ? 1 : 0);
  let n = 0;
  const step = (k, deg, state, fresh, d, r, e) => {
    if (d === M) return;
    const after = W.chromatic[k.mode][deg]?.[4];
    const goes = after || (fresh && !H.left[state] ? [] : Object.keys(H.step[state] || {}));
    for (const to2 of goes) { n += ends(k, deg, to2, e); at(k, to2, said(k, to2), d + 1, r, e); }
    if (after) return;
    for (const [c, row] of Object.entries(W.chromatic[k.mode])) {
      const like = row[3] === "tonic" ? (/^i$/i.test(deg) ? "V" : null) : row[3];
      if (like && goes.includes(like) && r < R && d + 1 <= M) for (const [k2, b] of again(k, c)) step(k2, b, said(k2, b), false, d + 1, r + 1, true);
    }
  };
  const at = (k, deg, state, d, r, e) => {
    step(k, deg, state, true, d, r, e);
    if (r === R) return;
    for (const what of Object.keys(H.again[state] || {})) {
      const [mode, deg2] = what.split(" ");
      for (const k2 of all) if (k2.mode === mode && W.chord_of(k2, deg2) === W.chord_of(k, deg) && k2.name !== k.name) step(k2, deg2, what, false, d, r + 1, e);
    }
  };
  at(start, start.mode === "major" ? "I" : "i", `start ${start.mode}`, 1, 0, false);
  return n;
}

export async function run() {
  const results = [], notes = [], is = (what, ok) => results.push([what, !!ok]);
  const examples = await loadExamples(), H = W.habits(examples);

  // the data
  is(`${examples.length} modulations from Reger's 100 numbers`, examples.length === 120 && new Set(examples.map(W.number_of)).size === 100);
  is("a chord read twice is one written triad in both keys, and the keys link up to the last",
     examples.every((e) => { let key = e.from; for (const c of e.chords) { if (c.in[0] !== key || !chordOf(c.in) || (c.as && chordOf(c.as) !== chordOf(c.in))) return false; key = (c.as || c.in)[0]; } return key === e.to && /^i$/i.test((e.chords.at(-1).as || e.chords.at(-1).in)[1]); }));
  is("nothing is enharmonic: C# and Db major are two chords", chordOf(["C#", "I"]) === "7M" && chordOf(["Db", "I"]) === "-5M");
  is("G is the V of C, the N of F# and the VI of b", chordOf(["C", "V"]) === "1M" && chordOf(["F#", "N"]) === "1M" && chordOf(["bm", "VI"]) === "1M");

  // the count, against a walk of every way
  for (const [a, b, M, R] of [["C", "F#", 5, 3], ["C", "G", 5, 2], ["am", "Eb", 5, 2], ["C", "B#", 5, 4], ["f#m", "D", 4, 3]]) {
    const n = W.world(H, { from: a, to: b, chords: M, again: R }).count, m = walked(H, a, b, M, R);
    is(`${a} to ${b}, ${M} chords, ${R} read twice: ${n} ways, as many as walking them all`, n === m && n > 0);
  }

  // the order
  const w = W.world(H, { from: "C", to: "F#" }), ws = W.best(w, 8);
  is("C to F#: Reger's own way, C V = F# N, comes first", ids(ws[0].places).join() === "C I,C V = F# N,F# V,F# I");
  is("…the ways cheapest first, each sounding another", ws.length === 8 && ws.every((x, i) => !i || x.cost >= ws[i - 1].cost - 1e-9) && new Set(ws.map((x) => W.sounding(x.places))).size === 8);
  is("…every one uses only what Reger does", ws.every((x) => W.heard_QMARK_(H, x.places)));
  const small = W.world(H, { from: "C", to: "G", chords: 4, again: 2 }), all = W.best(small, 1e6);
  is(`every way is met, no other: ${small.count}`, all.reduce((n, x) => n + x.readings, 0) === small.count);
  is("with what Reger never does there are more ways, and his stays first", (() => { const v = W.world(H, { from: "C", to: "F#", chords: 4, again: 2, beyond: true }); return v.count > W.world(H, { from: "C", to: "F#", chords: 4, again: 2 }).count && ids(W.best(v, 1)[0].places)[1] === "C V = F# N"; })());
  is("Reger's own ways are found again on another first key", (() => { const o = W.own_ways(examples, "D", "G#"); return o.length === 1 && o[0].id === "6" && ids(o[0].places)[1] === "D V = G# N"; })());

  // what is fixed, and the contract of Study 91
  const pins = { 1: "C ii" }, p = W.world(H, { from: "C", to: "F#", pins }), tr = W.trace(H, p, W.best(p, 1)[0].places, pins);
  is("a chord fixed: every way passes through it, and they are fewer", W.best(p, 8).every((x) => W.place_id(x.places[1]) === "C ii") && p.count > 0 && p.count < w.count && tr[1].by === "musician");
  const t0 = W.trace(H, w, ws[0].places);
  is("the ways each first chord leaves add up to all of them", t0[0].alternatives.reduce((n, a) => n + a.futures, 0) === w.count);
  is("…and those of chord 2, to those of the first as it is read", t0[1].alternatives.reduce((n, a) => n + a.futures, 0) === t0[0].alternatives.find((a) => a.id === t0[0].chosen).futures);
  const odd = { 1: "C IV" }, o = W.world(H, { from: "C", to: "F#", pins: odd }), ot = W.trace(H, o, W.best(o, 1)[0].places, odd);
  is("a chord Reger never puts there stays, with its warning", ot[1].chosen === "C IV" && /never/.test(ot[1].warning) && ot.at(-1).chosen === "F# I");
  const none = { 1: "F# I" }, z = W.world(H, { from: "C", to: "F#", pins: none }), zt = W.trace(H, z, [], none);
  is("nothing passes through it: it stays, the rest is empty, and it says so", z.count === 0 && zt[1].chosen === "F# I" && /no way/.test(zt[1].warning) && zt[0].chosen === null);
  const off = W.world(H, { from: "C", to: "F#", off: ["major-V=major-N"] });
  is("a mould switched off is in no way", W.best(off, 8).every((x) => !ids(x.places).some((s) => /^(\S+) V = [A-G][#b]* N$/.test(s) && !/^[a-g]/.test(s))));
  for (const [a, b] of [["C", "F#"], ["am", "Eb"]]) {
    const sys = W.system(examples, a, b);
    is(`${a} to ${b}: the moulds and the trace are as the contract asks`, !K.problems(sys.topoi).length && !K.traceProblems(sys.run({})).length);
    for (const q of K.promises(sys)) if (q.kept !== null) is(`${a} to ${b}: ${q.says}`, q.kept);
  }

  // through an enharmony
  const IJ = await loadEnharmonies(), pc = (f) => (((f * 7) % 12) + 12) % 12, sound = (r) => S.tones(chordOf(r)).map(pc).sort((x, y) => x - y).join();
  is(`${IJ.length} enharmonies of IJzerman's chapter: each chord read again sounds the same, and the keys link up`,
     IJ.length === 20 && IJ.every((e) => { let key = e.from; for (const c of e.chords) { if (c.in[0] !== key || !chordOf(c.in) || (c.as && sound(c.as) !== sound(c.in))) return false; key = (c.as || c.in)[0]; } return key === e.to; }));
  for (const [a, b, M, R] of [["C", "F#", 4, 2], ["am", "Ab", 5, 2], ["C", "Db", 4, 3], ["f#m", "D", 4, 2]]) {
    const n = W.world(H, { from: a, to: b, chords: M, again: R, enharmonic: true }).count, m = walkedEnharmonic(H, a, b, M, R);
    is(`${a} to ${b} through an enharmony, ${M} chords, ${R} read twice: ${n} ways, as many as walking them all`, n === m && n > 0);
  }
  const e0 = W.world(H, { from: "C", to: "B", enharmonic: true }), es = W.best(e0, 8);
  is("C to B: the 7th that is an augmented 6th comes first", ids(es[0].places).join() === "C I,C V7 = B Ger,B V,B I");
  is("…and every way has an enharmony", es.length === 8 && es.every((x) => x.places.some((p) => p.as && sound(p.in) === sound(p.as) && /V7|vii7|Ger|\+/.test(p.in[1]))));
  is("the last key is written as it was asked", ["Ab", "G#"].every((to) => ids(W.best(W.world(H, { from: "am", to, chords: 6, enharmonic: true }), 1)[0].places)[1] === `am V7 = ${to} Ger`));
  is("a mould of enharmony switched off is in no way", W.best(W.world(H, { from: "C", to: "B", enharmonic: true, off: ["major-V7=major-Ger"] }), 8).every((x) => !ids(x.places).some((s) => /^[A-G][#b]* V7 = [A-G][#b]* Ger$/.test(s))));
  const found = IJ.map((e) => { const o = W.own_ways(IJ, e.from, e.to).find((x) => x.id === e.id), s = W.sounding(o.places); return W.best(W.world(H, { from: e.from, to: e.to, chords: 6, enharmonic: true }), 8).findIndex((x) => W.sounding(x.places) === s) + 1; });
  is(`of the chapter's ${IJ.length}, ${found.filter(Boolean).length} are among the first 8 ways, ${found.filter((k) => k === 1).length} the first`, found.filter(Boolean).length >= 19);
  const esys = W.system(examples, "am", "Ab", { enharmonic: true, chords: 5, again: 3 });
  is("through an enharmony: the moulds and the trace are as the contract asks", !K.problems(esys.topoi).length && !K.traceProblems(esys.run({})).length);
  for (const q of K.promises(esys)) if (q.kept !== null) is(`through an enharmony: ${q.says}`, q.kept);
  const eBH = S.bass_habits(examples), written = (p) => { const son = S.sonorities(p, S.bass_trace(eBH, p)); return [son, S.voices(son)]; };
  const ij = IJ.map((e) => written(W.own_ways(IJ, e.from, e.to).find((x) => x.id === e.id).places));
  is("four voices for each of them, the chord written twice on the same keys", ij.every(([son, vs]) => vs && vs.every((v, i) => v.every((n) => n[2] == null || pc(n[1]) === pc(n[2])) && !!son[i].again === (v[0][2] != null))));
  is("…and what the enharmony asks is done: after am V7 = Ab Ger, Fb falls to Eb and D opens to it", (() => { const vs = ij[1][1]; return vs[1][3][2] === -8 && vs[2][3][0] === vs[1][3][0] - 1 && vs[1].some((n, k) => n[2] === 2 && vs[2][k][0] === n[0] + 1); })());

  // the bass and the voices
  const BH = S.bass_habits(examples);
  is("the Neapolitan is always a 6th chord in Reger", BH.figures["major N"].root === 0 && BH.figures["minor N"].root === 0);
  let kept = 0, sung = 0;
  for (const e of examples) {
    const own = W.own_ways(examples, e.from, e.to).find((x) => x.id === e.id), son = S.sonorities(own.places, S.bass_trace(BH, own.places)), vs = S.voices(son);
    if (!vs) continue;
    sung++;
    if (vs.every((v, i) => v[0][0] >= v[1][0] && v[1][0] >= v[2][0] && v[2][0] >= v[3][0] && son[i].tones.every((f) => v.some((n) => n[1] === f)) && son[i].basses.includes(v[3][1]) && (!i || S.move_cost(vs[i - 1], v, son[i - 1].lead, son[i - 1].resolves) < Infinity))) kept++;
  }
  is(`four voices for each of Reger's ways (${sung}), whole chords, the bass as asked, no parallels`, sung === 120 && kept === 120);
  is("a note as MEI writes it: F## is f, x; Cb4 is in octave 4", JSON.stringify(S.written([67, 13])) === '{"pname":"f","oct":4,"accid":"x"}' && JSON.stringify(S.written([59, -7])) === '{"pname":"c","oct":4,"accid":"f"}');
  notes.push(`${W.moulds(H).length} rereadings in Reger; ${w.count} ways from C to F#`);
  return { results, notes };
}

export function report({ results, notes }) {
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  const bad = results.filter((r) => !r[1]).length;
  console.log(`${results.length - bad} / ${results.length} passed`);
  return bad ? 1 : 0;
}
