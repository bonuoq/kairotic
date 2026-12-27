// SPDX-License-Identifier: MPL-2.0
// Study 94 · figured bass: the engines' tests, on the compiled engine. In a page (kernel.html) and in Node:
//   node -e 'import("./studies/94-figured-bass/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import * as K from "../../91-topoi/kairotic/contract.mjs";
import * as C from "../kairotic/challenge.mjs";
import * as F from "../kairotic/figuration.mjs";
import * as S from "../kairotic/sharing.mjs";
import * as M from "../kairotic/measure.mjs";
import * as D from "../kairotic/deck.mjs";

export async function run() {
  const results = [], notes = [], is = (what, ok) => results.push([what, !!ok]);
  const melodies = await M.loadMelodies();
  is(`${melodies.length} melodies, none Bach's, each phrase a note a quarter with its strong quarters`,
     melodies.length >= 5 && melodies.every((m) => m.key && m.phrases.every((p) => p.soprano.length >= 3 && p.soprano.length === p.strong.length)));
  is("four engines, each saying where it comes from and whose its figures are", C.ENGINES.length === 4 && C.ENGINES.every((e) => e.from && e.figures && e.why));
  is("…and counterpoint says its figures are the bridge's", C.ENGINES.find((e) => e.id === "counterpoint").figures === "the bridge's");

  const p = melodies[0].phrases[0], k = melodies[0].key;
  const w = C.write(p, k, {});
  for (const e of C.ENGINES) {
    const ls = w[e.id].lines;
    is(`${e.id}: figured basses under the first phrase (${ls.length}), each a note and a figure a quarter, its why said`,
       ls.length > 0 && ls.length <= C.how_many && ls.every((l) => l.bass.length === p.soprano.length && l.figures.length === p.soprano.length && l.why && l.fit && l.ends));
    notes.push(`${e.id}: ${ls.length} basses in ${(w[e.id].ms / 1000).toFixed(1)} s; alto and tenor fit under ${ls.filter((l) => l.fit.fits).length}`);
  }
  is("each engine's basses are each another bass", C.ENGINES.every((e) => new Set(w[e.id].lines.map((l) => l.bass.join())).size === w[e.id].lines.length));
  const RO = new Set(["5/3", "6/3", "6/5", "6/4/3", "4/2"]);
  is("partimento's figures are the Rule of the Octave's, and it starts and ends on a 5/3", w.partimento.lines.every((l) => l.figures.every((f) => RO.has(f)) && l.figures[0] === "5/3" && l.figures.at(-1) === "5/3"));
  is("counterpoint keeps the skeleton's pitch classes on every quarter, the bridge choosing the chords",
     w.counterpoint.lines.every((l) => l.skeleton.every((m, t) => (m % 12) === (l.bass[t] % 12)) && l.chords.length === l.bass.length));
  is("elaboration's basses come from Study 89's sources", w.elaboration.lines.every((l) => l.source && l.why.startsWith("Study 89")));
  // a bass without alto and tenor, redone from where they stop
  {
    const all = Object.fromEntries(C.ENGINES.map((e) => [e.id, w[e.id].lines]));
    const redone = C.ENGINES.flatMap((e) => C.redo(p, k, e.id, all).map((x) => [e.id, x]));
    is("a bass without voices is redone from where they stop: its beginning kept, the rest a bass that worked, alto and tenor fitting",
       redone.length > 0 && redone.every(([id, x]) => { const r = x.redone, o = all[id][r.of], g = r.engine && all[r.engine][r.line];
         return !o.fit.fits && x.fit.fits && r.from > 0 && r.from <= r.stop && r.stop === C.stop_at(p, o) &&
           x.bass.slice(0, r.from).join() === o.bass.slice(0, r.from).join() && (!g || x.bass.slice(r.from).join() === g.bass.slice(r.from).join()) && x.why; }));
    is("…and a bass whose voices fit is not redone", C.redo(p, k, "x", { x: all.bridge.filter((l) => l.fit.fits) }).length === 0);
    notes.push(`redone: ${redone.length} of ${C.ENGINES.reduce((n, e) => n + w[e.id].lines.filter((l) => !l.fit.fits).length, 0)} basses without voices under the first phrase`);
  }
  const mid = melodies.find((m) => m.id === "ah-vous-dirai-je-b");
  const half = C.write(mid.phrases[0], mid.key, { engines: ["elaboration"] }).elaboration.lines;
  is("elaboration writes under a phrase that ends on a half cadence (a passage, not a whole piece)",
     C.passage === true && half.length > 0 && half.some((l) => l.fit.fits));
  const fit = w.elaboration.lines.find((l) => l.fit.fits);
  const inner = fit && C.inner(p, fit);
  is("where alto and tenor fit, bach-4 writes them between the melody and the bass",
     inner && inner.alto.length === p.soprano.length && inner.alto.every((a, t) => a <= p.soprano[t] && a >= inner.tenor[t] && inner.tenor[t] >= fit.bass[t]));
  is("apart: a bass is no distance from itself, and as far as its differing pitch classes", C.apart(fit, fit) === 0 && C.apart({ bass: [48, 50] }, { bass: [48, 52] }) === 0.5);
  is("ends: on ① under a 5/3, on ① inverted, elsewhere",
     C.ends({ bass: [55, 48], figures: ["5/3", "5/3"] }, { tonic: "C", mode: "major" }) === "root" && C.ends({ bass: [55, 48], figures: ["5/3", "6/3"] }, { tonic: "C" }) === "inverted" && C.ends({ bass: [48, 55], figures: ["5/3", "5/3"] }, { tonic: "C" }) === "elsewhere");

  // the continuo: the figured bass filled for a free melody
  is("the continuo's styles are data (continuo.edn), defined in the rules' library", C.continuo_styles.length === 2 && C.continuo_styles.every((s) => s.style.startsWith("continuo")));
  const cs = C.ENGINES.map((e) => [e.id, w[e.id].lines[0] && C.continuo_of(p, w[e.id].lines[0], k)]).filter(([, c]) => c);
  is(`a continuo under the first bass of every engine (${cs.filter(([, c]) => c.upper).length} of ${cs.length}): two voices over the bass, a note a quarter`,
     cs.every(([id, c]) => c.upper && c.upper.length === 2 && c.upper.every((v) => v.length === p.soprano.length) && c.upper[0].every((m, t) => m >= c.upper[1][t] && c.upper[1][t] > w[id].lines[0].bass[t])));
  is("…and what it does against the melody said as warnings, each at its quarter with its why",
     cs.every(([, c]) => c.warnings.every((x) => Number.isInteger(x.t) && x.t >= 0 && x.t < p.soprano.length && x.why && x.rule)));
  const lt = C.melody_warnings({ soprano: [71, 72], strong: [true, true] }, { bass: [55, 48], keys: ["C major", "C major"] }, k, [[67, 64], [59, 55]]);
  is("warnings: the leading tone doubled, a note outside the chord", lt.some((x) => x.rule === "leading-tone-doubled" && x.t === 0) && lt.some((x) => x.rule === "outside-chord" && x.t === 1) === false);
  const par = C.melody_warnings({ soprano: [72, 74], strong: [true, false] }, { bass: [48, 50], keys: ["C major", "C major"] }, k, [[65, 67], [64, 65]]);
  is("…octaves in a row with the bass, fifths with the right hand, and the right hand above the melody", par.some((x) => x.rule === "parallels" && /octaves/.test(x.why) && /bass/.test(x.why)) && par.some((x) => x.rule === "parallels" && /fifths/.test(x.why))
     && C.melody_warnings({ soprano: [60], strong: [true] }, { bass: [48] }, k, [[64], [55]]).some((x) => x.rule === "above-melody"));

  // the figuration of a chosen bass: Study 93's figures on the way from each principal note to the next
  const lines = C.ENGINES.flatMap((e) => w[e.id].lines.slice(0, 3)), withInner = lines.map((l) => [l, C.continuo_of(p, l, k).upper || []]);
  const every = withInner.flatMap(([l, inner]) => F.styles.map((s) => { const o = { style: s.id, inner }; return { l, inner, s, o, ps: F.proposals(p, l, k, o) }; }));
  const pro = every.flatMap((x) => x.ps.map((q) => ({ ...x, q })));
  is(`figuration: ${pro.length} proposed for ${lines.length} basses in ${F.styles.length} styles, one a movement, each another bass, the recommended first`,
     every.every(({ ps }) => ps.length > 1 && new Set(ps.map((q) => JSON.stringify(q.notes.map((n) => [n.t, n.midi])))).size === ps.length && ps.slice(1).every((q) => !q.recommended)) && every.some(({ ps }) => ps[0].recommended));
  is("…every quarter still begins on its principal note, and the last stays whole",
     pro.every(({ l, q }) => l.bass.every((m, t) => { const n = q.notes.find((x) => x.t === t); return n && n.midi === m && !n.added; }) && q.notes.at(-1).d === 1));
  is("…the notes fill the phrase, end to end", pro.every(({ q, l }) => q.notes.every((n, i) => i === 0 ? n.t === 0 : Math.abs(q.notes[i - 1].t + q.notes[i - 1].d - n.t) < 1e-9) && q.notes.reduce((s, n) => s + n.d, 0) === l.bass.length));
  const said = () => JSON.stringify(lines.map((l) => [l.bass, l.figures, l.chords, l.keys])), before = said(); lines.forEach((l) => F.trace(p, l, k, {}));
  is("…and the bass, its figures and its chords are read, not changed", said() === before);
  is("…none proposed breaks a rule, nor goes above the melody or a voice that fills it",
     pro.every(({ q, inner }) => !q.warnings.length && q.notes.every((n) => !n.added || [p.soprano, ...inner].every((v) => n.midi <= v[n.t0]))));
  const fifths = pro.every(({ q, inner, l }) => inner.every((v) => q.notes.every((n, i) => { const b = q.notes[i + 1]; if (!n.added || n.midi === l.bass[n.t0] || !b || b.added || n.midi === b.midi) return true;
    const i0 = (v[n.t0] - n.midi) % 12, i1 = (v[b.t0] - b.midi) % 12; return !(i0 === i1 && (i0 === 0 || i0 === 7) && Math.sign(b.midi - n.midi) === Math.sign(v[b.t0] - v[n.t0])); })));
  is("…nor makes parallel fifths or octaves with them", fifths);
  const cd = { bass: [48, 52, 55, 48], figures: ["5/3", "6/3", "5/3", "5/3"], keys: Array(4).fill("C major") }, up = { soprano: [76, 79, 79, 76], strong: [true, false, true, false] }, ck = { tonic: "C", mode: "major" };
  const o0 = F.options(up, cd, ck, {}), pass = o0[0].find((x) => x.id === "figure/passing/Q");
  is("a 3rd is filled by its passing note; and what each quarter can carry is multiplied, not estimated",
     pass && !pass.refused && pass.midis.join() === "48,50" && String(F.figured(up, cd, ck, {}).ways) === String(o0.reduce((n, os) => n * BigInt(os.filter((x) => !x.refused).length), 1n)));
  is("a skip goes to a note of the chord, or is refused with the rule and why",
     o0[0].filter((x) => x.mould === "figure/skip").every((x) => !!x.refused || [0, 4, 7].includes(x.midis[1] % 12)) && o0.flat().filter((x) => x.refused).every((x) => x.refused.rule && x.refused.why));
  const am = { bass: [52, 56, 57, 57], figures: ["5/♯3", "6/3", "5/3", "5/3"], keys: Array(4).fill("A minor"), chords: [{ root: "E", kind: "", figure: "5/3" }, { root: "E", kind: "", figure: "6/3" }, { root: "A", kind: "m", figure: "5/3" }, { root: "A", kind: "m", figure: "5/3" }] };
  const o1 = F.options({ soprano: [71, 71, 72, 72], strong: [true, false, true, false] }, am, { tonic: "A", mode: "minor" }, {});
  is("in minor, ⑥ and ⑦ raised on the way up", o1[0].find((x) => x.id === "figure/passing/Q").midis.join() === "52,54");
  const bad = o0[0].find((x) => x.refused), fx = F.figured(up, cd, ck, { fixed: { 0: bad.id } });
  is("what the musician fixes stays, against a rule too, with its warning; and the other quarters as they were",
     fx.chosen[0] === bad.id && fx.warnings.length === 1 && fx.warnings[0].t === 0 && fx.chosen.slice(1).join() === F.figured(up, cd, ck, {}).chosen.slice(1).join());
  const same = F.figured(up, cd, ck, { movement: "movement/one-figure", fixed: { 0: "figure/skip+third-up/Q" } });
  is("one figure throughout: the one fixed, wherever it fits", same.chosen.every((id, t) => id.startsWith("figure/skip") || !o0[t].some((x) => x.mould === "figure/skip" && x.cell === "Q" && !x.refused)));
  const fs = F.system(up, cd, ck, {}), promised = K.promises(fs);
  is("…as Study 91's contract: no problems in its trace, and what every system promises (but that fixing a quarter redoes the others, which stand alone)",
     !K.traceProblems(fs.run({})).length && promised.every((x) => x.kept !== false || x.id === "redo"));
  // the figuration shared among the voices: who moves, then what each plays
  const shares = withInner.flatMap(([l, inner]) => F.styles.map((s) => { const o = { style: s.id, inner }; return { l, inner, o, given: [p.soprano, ...inner, l.bass], ps: S.proposals(p, l, k, o) }; }));
  const each = shares.flatMap((x) => x.ps.map((q) => ({ ...x, q }))), pitch = (v, t) => v.notes.findLast((n) => n.t <= t + 1e-9).midi;
  is(`sharing: ${each.length} proposed for ${lines.length} basses in ${F.styles.length} styles, each another music, the recommended first; none breaks a rule`,
     shares.every(({ ps }) => ps.length > 1 && new Set(ps.map((q) => JSON.stringify(q.voices.map((v) => v.chosen)))).size === ps.length && ps.slice(1).every((q) => !q.recommended)) && shares.some(({ ps }) => ps[0].recommended) && each.every(({ q }) => !q.warnings.length));
  is("…every voice begins each quarter on its principal note, and moves where it is said to",
     each.every(({ q, given }) => q.voices.length === given.length && q.voices.every((v, i) => given[i].every((m, t) => pitch(v, t) === m) && v.moving.every((m, t) => m === v.notes.some((n) => n.t0 === t && n.added)) && v.notes.reduce((s, n) => s + n.d, 0) === given[i].length)));
  const wrong = each.flatMap(({ q }) => q.voices.flatMap((a, i) => q.voices.slice(i + 1).flatMap((b) => {
    const ts = [...new Set([...a.notes, ...b.notes].map((n) => n.t))].sort((x, y) => x - y);
    return ts.slice(1).filter((t, j) => { const u = ts[j], [a0, a1, b0, b1] = [pitch(a, u), pitch(a, t), pitch(b, u), pitch(b, t)], c = (a0 - b0 + 120) % 12, d = (a1 - b1 + 120) % 12;
      return ts[j + 1] && (![u, t].every(Number.isInteger)) && c === d && (c === 0 || c === 7) && b0 !== b1 && Math.sign(a1 - a0) === Math.sign(b1 - b0) && !(a0 === pitch(a, Math.floor(u)) && b0 === pitch(b, Math.floor(u)) && Number.isInteger(t)); }); })));
  is("…and no two voices make parallel 5ths or octaves with an added note", wrong.length === 0);
  const cb = { bass: [48, 52, 55, 48], figures: ["5/3", "6/3", "5/3", "5/3"], keys: Array(4).fill("C major") }, cm = { soprano: [76, 72, 74, 72], strong: [true, false, true, false] }, ci = [[67, 67, 67, 64], [60, 60, 59, 55]], co = { inner: ci };
  const s0 = S.shared(cm, cb, ck, co), role = (x, r) => x.voices.find((v) => v.role === r);
  is("…in the chorales' way, a bass with a 3rd to fill moves; a voice that repeats its note holds", role(s0, "bass").moving[0] && role(s0, "bass").moving[1] && !role(s0, "alto").moving[0]);
  const fix = S.shared(cm, cb, ck, { ...co, fixed: { "bass:0": "holds", "alto:0": "moves", "tenor:1": "figure/skip+third-up/Q" } });
  is("…who moves can be fixed, and with what figure; the principal notes stay", !role(fix, "bass").moving[0] && role(fix, "alto").moving[0] && role(fix, "tenor").chosen[1] === "figure/skip+third-up/Q" && pitch(role(fix, "tenor"), 1) === 60);
  const so = S.options(cm, cb, ck, co), badly = so.find((v) => v.role === "tenor").quarters[0].figures.find((x) => x.refused), fb = S.shared(cm, cb, ck, { ...co, fixed: { "tenor:0": badly.id } });
  is("…one that a rule refuses too, with its warning", role(fb, "tenor").chosen[0] === badly.id && fb.warnings.some((x) => x.t === 0 && x.why === badly.refused.why) && fb.warnings.every((x) => x.t === 0));
  const sb2 = S.shared(cm, cb, ck, {}), oo = S.options(cm, cb, ck, {}), plain = (v, t) => v.quarters[t].figures.filter((x) => !x.refused).length;
  is("…with no filling, the melody and the bass share it; the ways are counted: never more than each voice's by itself, multiplied",
     sb2.voices.map((v) => v.role).join() === "soprano,bass" && sb2.ways > 1n && sb2.ways <= [0, 1, 2].reduce((n, t) => n * BigInt(plain(oo[0], t) * plain(oo[1], t)), 1n));
  const ss = S.system(cm, cb, ck, co), kept = K.promises(ss);
  is("…as Study 91's contract: no problems in its trace, and what every system promises (but that fixing a figure redoes the others: only those that no longer go with it change)", !K.traceProblems(ss.run({})).length && kept.every((x) => x.kept !== false || x.id === "redo"));
  is("…a fixed set of voices is a pin of its trace", ss.run({ pins: { 0: "alto+tenor" } })[0].chosen === "alto+tenor");
  // how much moves: levels, each more than the one before; what a voice brings of its own, and its silences
  const at = (x, level, more) => S.shared(p, x.l, k, { style: "style/chorale-bass-1", sharing: "sharing/chorales", inner: x.inner, count: false, level, ...more }), few = withInner.slice(0, 6).map(([l, inner]) => ({ l, inner }));
  const ladder = few.map((x) => S.levels.map((v) => at(x, v.level))), added = (q) => q.voices.reduce((n, v) => n + v.notes.filter((m) => m.added).length, 0);
  is("a level says how much moves: at 0 nothing, and up the levels never less; none breaks a rule",
     ladder.every((qs) => qs[0].moving === 0 && qs.every((q, i) => !q.warnings.length && (!i || q.moving >= qs[i - 1].moving)) && added(qs[5]) > added(qs[4])));
  is("…who moves at one goes on moving at the next, on 95 quarters of 100 or more",
     (() => { const pairs = ladder.flatMap((qs) => qs.slice(1).flatMap((q, i) => q.sets.map((s, t) => (qs[i].sets[t] & s) === qs[i].sets[t]))); return pairs.filter(Boolean).length >= 0.95 * pairs.length; })());
  is("…at 3 some voice moves on every quarter", ladder.every((qs) => qs[3].sets.every((s) => s > 0)));
  const grown = at(few[0], p.soprano.map((_, t) => (t < 4 ? 0 : 5))), fixed0 = at(few[0], 0, { fixed: { "bass:1": "moves" } });
  is("…a level a quarter; and at 0 what is fixed moves, alone", grown.sets.slice(0, 4).every((s) => s === 0) && grown.sets.slice(4).some((s) => s > 0) && fixed0.moving === 1 && role(fixed0, "bass").moving[1]);
  const ow = { inner: ci, level: 3, sharing: "sharing/chorales", own: { "soprano:0": [{ at: 0.5, midi: 74 }] }, silent: ["alto:1"] }, own = S.shared(cm, cb, ck, ow);
  is("…the notes a voice brings inside a quarter are kept, and not said to be added, whatever is fixed there",
     [own, S.shared(cm, cb, ck, { ...ow, fixed: { "soprano:0": "holds" } })].every((q) => role(q, "soprano").chosen[0] === "given" && role(q, "soprano").notes[1].midi === 74 && role(q, "soprano").notes[1].d === 0.5 && !role(q, "soprano").notes[1].added));
  is("…a voice does not move where it rests, nor on the way to a rest", !role(own, "alto").moving[0] && !role(own, "alto").moving[1] && !own.warnings.length);
  const os = S.system(cm, cb, ck, ow).run({});
  is("…and the trace says so, without problems", !K.traceProblems(os).length && os.some((e) => e.chosen === "given" && e.why === "what was given") && os[0].why.includes("level 3"));
  is("…a style recommends one that there is", F.styles.every((s) => S.sharings.some((x) => x.id === S.recommended(s.id))));
  notes.push(`sharing: ${shares[0].ps[0].ways.toLocaleString("en")} ways over the bridge's first bass, filled as a continuo`);
  notes.push(`figuration: ${every[0].ps[0].ways.toLocaleString("en")} ways over the bridge's first bass, filled as a continuo`);

  // each engine as a system of Study 91's contract
  const sys = C.system("partimento", { key: k, phrases: [p] }), tr = sys.run({});
  is("as Study 91's contract: an engine's trace has no problems, its alternatives with their claims", tr.length === 1 && !K.traceProblems(tr).length && tr[0].alternatives.every((a) => a.claims.length));
  const rows = M.written([{ id: "one", key: k, phrases: [p] }], { engines: ["bridge", "partimento"] }), s = M.summary(rows);
  is("the summary counts what each engine answered, and how far apart their first basses are",
     s.engines.bridge.answered === 1 && s.engines.partimento.answered === 1 && s.engines.counterpoint.phrases === 0 && typeof s.apart["bridge|partimento"] === "number");
  // the listening deck, fixed before it is heard
  const decks = await D.loadDecks(), deck = decks[0], ids = C.ENGINES.map((e) => e.id), ts = D.trials(deck, ids);
  is("the deck says its question, its variants, its seed and when it stops", deck.question && deck.variants && deck.seed === 94 && deck.stop && deck.voices === 2);
  is(`its ${ts.length} trials are phrases of the melodies, in its order`, ts.length === 10 && ts.every((t, n) => t.n === n && melodies.find((m) => m.id === t.melody)?.phrases[t.phrase]));
  is("the same seed, the same letters", JSON.stringify(D.trials(deck, ids)) === JSON.stringify(ts));
  is("each engine at each letter two or three times, and never the same order twice running",
     ids.every((id) => [0, 1, 2, 3].every((k) => { const c = ts.filter((t) => t.order[k] === id).length; return c >= 2 && c <= 3; })) && ts.every((t, n) => !n || t.order.join() !== ts[n - 1].order.join()));
  is("an engine with no bass under a phrase is left out of its letters", D.letters(ts[0], (id) => id !== "bridge").every((x) => x.engine !== "bridge" && x.letter === "ABCD"[ts[0].order.indexOf(x.engine)]));
  const some = { 0: { engine: ts[0].order[0] } }, all = Object.fromEntries(ts.map((t) => [String(t.n), { engine: t.order[1] }]));
  is("nothing is counted before the last trial is answered", D.tally(ts, some, ids) == null && !D.done_QMARK_(ts, some));
  is("…then, which trials each engine was chosen in", D.done_QMARK_(ts, all) && Object.values(D.tally(ts, all, ids)).flat().length === 10 && D.tally(ts, all, ids)[ts[0].order[1]].includes(1));
  const two = decks[1], ts2 = D.trials(two, ids);
  is("deck 2: deck 1's trials, in its order, each with its letters reversed", two.of === "deck-1" && ts2.length === ts.length && ts2.every((t, n) => t.melody === ts[n].melody && t.phrase === ts[n].phrase && t.order.join() === [...ts[n].order].reverse().join()));
  is("as EDN: keys as keywords, nothing as nil", M.toEdn({ a: [1, "x", null], b: true }) === '{:a [1 "x" nil] :b true}');
  return { results, notes };
}

export function report({ results, notes }) {
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  const bad = results.filter((r) => !r[1]).length;
  console.log(`${results.length - bad} / ${results.length} passed`);
  return bad ? 1 : 0;
}
