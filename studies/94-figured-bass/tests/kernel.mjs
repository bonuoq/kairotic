// SPDX-License-Identifier: MPL-2.0
// Study 94 · figured bass: the engines' tests, on the compiled engine. In a page (kernel.html) and in Node:
//   node -e 'import("./studies/94-figured-bass/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import * as K from "../../91-topoi/kairotic/contract.mjs";
import * as C from "../kairotic/challenge.mjs";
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
