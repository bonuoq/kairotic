// SPDX-License-Identifier: MPL-2.0
// Study 63 · bridges: the kernel's tests (bridge.mjs). In the browser (tests/kernel.html) and in Node:
//   node -e 'import("./studies/63-bridges/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import * as B from "../kairotic/bridge.mjs";
import * as O from "../kairotic/outer.mjs";
import * as R from "../kairotic/reduction.mjs";
import * as U from "../kairotic/under.mjs";
import * as US from "../kairotic/under-score.mjs";
import * as DM from "../kairotic/diminish.mjs";
import * as UT from "../kairotic/under-tables.mjs";
import { INCIPITS, check, rangeOf } from "../kairotic/incipit.mjs";

const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const ok = (x, melody) => check(null, { ...x.phrase, melody }, { key: x.key, range: rangeOf(x.phrase, x.key) }).ok;

export async function run() {
  const results = [], notes = [];
  const is = (what, ok_) => results.push([what, !!ok_]);

  // ─── the voice's bridge ───
  const sc = INCIPITS["short-c"], vo = B.voiceOver(sc.phrase, sc.key);
  const free = B.bridgeVoice(vo.V, { temp: 0.6 });
  is("a bridge over the C major incipit's bass, nothing pinned: possible, every draw a legal phrase", free.possible && [1, 2, 3, 4, 5].every((s) => { const U = free.draw(rng(s)); return U && ok(sc, U.map(vo.name).join(" ")); }));
  const mel = sc.phrase.melody.split(" "), pins = new Map([[0, vo.code(mel[0])], [vo.n - 1, vo.code(mel[vo.n - 1])]]);
  const both = B.bridgeVoice(vo.V, { pins, temp: 0.6 });
  is("… its two ends pinned (G4 … C5): every draw begins and ends on them", [1, 2, 3, 4, 5].every((s) => { const U = both.draw(rng(s)).map(vo.name); return U[0] === "G4" && U[U.length - 1] === "C5" && ok(sc, U.join(" ")); }));
  is("… pinning narrows the ways: the log weight of the pinned bridge below the free one's", both.logZ < free.logZ);
  const fan = both.fan([vo.code("G4")]);
  is("… at a point, the candidates with their probabilities (summing to 1)", fan.length > 1 && Math.abs(fan.reduce((a, x) => a + x.p, 0) - 1) < 1e-9);
  is("… colder, the cheapest ways weigh more: the likeliest line, legal", ok(sc, both.map().map(vo.name).join(" ")));
  const impossible = B.bridgeVoice(vo.V, { pins: new Map([[0, vo.code("B4")]]) });
  is("… a pin the rules refuse (B4 over ① to begin): no bridge", !impossible.possible && impossible.draw() === null);

  // ─── vary from depth k, by a bridge ───
  let allOk = true, kept = true;
  for (const [name, x] of Object.entries(INCIPITS)) {
    const an = R.reduce(x.phrase, { key: x.key }), m = x.phrase.melody.split(" ");
    for (let k = 0; k < an.levels.length; k++) {
      const v = B.varyBridge(an, k, { r: rng(7 + k) });
      if (!v || !ok(x, v.melody)) allOk = false;
      else if (!v.kept.every((t) => v.melody.split(" ")[t] === m[t])) kept = false;
    }
    if (name === "scale-76") notes.push(`the 7–6 chain varied from its frame by a bridge: ${B.varyBridge(an, an.levels.length - 1, { r: rng(3) }).melody}`);
  }
  is("vary from every depth of the three incipits by a bridge: every variation legal, never stuck (no backtracking)", allOk);
  is("… the notes that survive at k kept on their units", kept);
  const s76 = INCIPITS["scale-76"], an = R.reduce(s76.phrase, { key: s76.key }), K = an.levels.length - 1;
  const distinct = (temp) => new Set(Array.from({ length: 20 }, (_, i) => B.varyBridge(an, K, { r: rng(50 + i), temp }).melody)).size;
  const cold = distinct(0.6), warm = distinct(1.2);
  is("… the 7–6 chain from its frame: several variations in 20 draws, more when warmer", cold > 3 && warm > cold);
  notes.push(`distinct variations of the 7–6 chain from its frame, in 20 draws: ${cold} at 0.6, ${warm} at 1.2`);

  // ─── a morph between two phrases ───
  const A = INCIPITS["short-c"].phrase, Bp = INCIPITS["scale-76"].phrase;
  const mo = B.morphPhrases(A, Bp, { tonic: "C" }, { r: rng(5) });
  const ma = A.melody.split(" "), mb = Bp.melody.split(" "), mm = mo && mo.melody.split(" ");
  is("a morph from the C major incipit to the 7–6 chain: over both basses, A's first half kept, B's last half kept", mo && mo.bass === `${A.bass} ${Bp.bass}` && ma.slice(0, 5).every((x, t) => mm[t] === x) && mb.slice(-8).every((x, j) => mm[mm.length - 8 + j] === x));
  notes.push(`a morph, C major incipit → 7–6 chain: ${mo && mo.melody}`);
  const vm = mo && B.voiceOver({ bass: mo.bass, melody: mo.melody, cadence: mo.cadence }, { tonic: "C" }, { range: { lo: Math.min(rangeOf(A, { tonic: "C" }).lo, rangeOf(Bp, { tonic: "C" }).lo), hi: Math.min(rangeOf(A, { tonic: "C" }).lo, rangeOf(Bp, { tonic: "C" }).lo) + 12 } });
  is("… every note of it legal under the rules of every phrase", vm && mm.every((nm, t) => vm.V.check(mm.slice(0, t).map(vm.code), t, vm.code(nm)) === null));

  // ─── the economy of a bridge: its figures as words (bits.mjs) ───
  const vc = B.voiceOver(A, { tonic: "C" }), cs = (s) => s.split(" ").map(vc.code);
  is("a bar's figure is its shape from its first note: B4 A4 and C5 B4 one word, D5 C5 another's inversion", B.figureAt(cs("B4 A4 C5 B4"), 1) === B.figureAt(cs("B4 A4 C5 B4"), 3) && B.figureAt(cs("B4 A4"), 1) === "bar:-1" && B.figuresOf(cs("B4 A4 C5 B4 D5")).join(" ") === "bar:-1 bar:-1 bar:");
  const draws = (e) => Array.from({ length: 20 }, (_, i) => B.morphPhrases(A, Bp, { tonic: "C" }, { r: rng(1 + i), economy: e, head: 3, tail: 4 })).filter(Boolean);
  const mean = (ms, f) => ms.reduce((a, m) => a + f(B.figureLength(m.melody.split(" ").map(vc.code))), 0) / ms.length;
  const m0 = draws(0), m3 = draws(3);
  is("a morph with economy 3 says its way with fewer figures: shorter in bits and in different words than without (20 draws each)", m0.length === 20 && m3.length === 20 && mean(m3, (L) => L.bits) < mean(m0, (L) => L.bits) - 8 && mean(m3, (L) => L.words) < mean(m0, (L) => L.words) - 1.5);
  notes.push(`a morph's figures: ${mean(m0, (L) => L.bits).toFixed(1)} bits in ${mean(m0, (L) => L.words).toFixed(1)} words without economy, ${mean(m3, (L) => L.bits).toFixed(1)} in ${mean(m3, (L) => L.words).toFixed(1)} with economy 3 · e.g. ${m3[0].melody}`);
  is("… every note of them legal (the bridge's hard rules untouched)", m3.every((m) => { const v = B.voiceOver({ bass: m.bass, melody: m.melody, cadence: m.cadence }, { tonic: "C" }, { range: { lo: rangeOf(A, { tonic: "C" }).lo, hi: rangeOf(A, { tonic: "C" }).lo + 12 } }); const u = m.melody.split(" "); return u.every((nm, t) => v.V.check(u.slice(0, t).map(v.code), t, v.code(nm)) === null); }));
  is("… and economy 0 is the bridge as it was: the same draws", JSON.stringify(m0.map((m) => m.melody)) === JSON.stringify(Array.from({ length: 20 }, (_, i) => B.morphPhrases(A, Bp, { tonic: "C" }, { r: rng(1 + i), head: 3, tail: 4 })).filter(Boolean).map((m) => m.melody)));

  // ─── the tonal functions above the economy ───
  const errsOf = (ms) => ms.reduce((a, m) => a + B.lineFunctions(m, { tonic: "C" }, m.melody, { range: { lo: rangeOf(A, { tonic: "C" }).lo, hi: rangeOf(A, { tonic: "C" }).lo + 12 } }).errors.length, 0) / ms.length;
  const mf = Array.from({ length: 20 }, (_, i) => B.morphPhrases(A, Bp, { tonic: "C" }, { r: rng(1 + i), economy: 3, functional: 6, head: 3, tail: 4 })).filter(Boolean);
  is("a morph with economy alone: its two voices imply a harmony that goes back (D → S) or leaves an applied dominant unresolved, about once a line", errsOf(m3) > 0.5);
  is("… with the functions above the economy (6 a broken succession): almost never (20 draws each), every draw still found", mf.length === 20 && errsOf(mf) < 0.2);
  notes.push(`grammar errors a morph: ${errsOf(m3).toFixed(2)} with economy alone, ${errsOf(mf).toFixed(2)} with the functions · e.g. ${mf[0].melody}`);

  // ─── the outer voices of a chorale phrase, from A to B (outer.mjs: the chorale test, #399 / #353) ───
  // (two phrases invented for the tests, in the corpus's format — not Bach's: the corpus comes from the engine's thread)
  const ph1 = { id: "test-c", key: { tonic: "C", mode: "major" }, satb: Array(8).fill([0, 0, 0, 0]), strong: [1, 0, 1, 0, 1, 0, 1, 0].map(Boolean), A: [72, 64, 55, 48], B: [72, 67, 64, 48] };
  const ph2 = { id: "test-am", key: { tonic: "A", mode: "minor" }, satb: Array(10).fill([0, 0, 0, 0]), strong: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0].map(Boolean), A: [69, 64, 60, 45], B: [69, 64, 61, 45] };
  const wr = (seed) => { let x = seed * 7919 + 13; const f = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646; for (let i = 0; i < 5; i++) f(); return f; };
  const corr = (a, b) => { const m = (x) => x.reduce((s, v) => s + v, 0) / x.length, ma = m(a), mb = m(b); let ab = 0, aa = 0, bb = 0; for (let i = 0; i < a.length; i++) { ab += (a[i] - ma) * (b[i] - mb); aa += (a[i] - ma) ** 2; bb += (b[i] - mb) ** 2; } return ab / Math.sqrt(aa * bb || 1); };
  const dev = (a, b) => a.slice(1, -1).reduce((s, v, i) => s + Math.abs(v - b[i + 1]), 0) / (a.length - 2);
  const stats = (ph, off, target) => {
    const B = O.outerBridge({ ...ph, n: ph.satb.length }, { layers: Object.fromEntries(off.map((l) => [l, 0])), target });
    const xs = Array.from({ length: 20 }, (_, i) => B.draw(wr(i + 1)));
    const ms = xs.map((x) => O.measure(ph, x));
    return { xs, errs: ms.reduce((a, m) => a + m.errors, 0) / xs.length, arch: ms.reduce((a, m) => a + corr(m.tension, O.archOf(ph.satb.length)), 0) / xs.length,
             profile: ms.reduce((a, m) => a + dev(m.tension, O.profileOf(ph.satb.length)), 0) / xs.length,
             words: xs.reduce((a, x) => a + O.motionWords(x, ph.key), 0) / xs.length };
  };
  const all1 = stats(ph1, []), all2 = stats(ph2, []);
  is("outer voices from A to B: every draw begins on A's soprano and bass and ends on B's, the cadence's soprano by step, the bass ⑤–① or ⑦–①",
     [[ph1, all1], [ph2, all2]].every(([ph, st]) => st.xs.every((x) => x.soprano[0] === ph.A[0] && x.bass[0] === ph.A[3] && x.soprano.at(-1) === ph.B[0] && x.bass.at(-1) === ph.B[3] && Math.abs(x.soprano.at(-2) - ph.B[0]) <= 2)));
  is("… keeping the rules (consonant, no parallel 5ths or octaves, the soprano above), and singable: a leap of a 6th at most, few leaps", [all1, all2].every((st) => st.xs.every((x) => O.rulesBroken(x).length === 0 && x.soprano.slice(1).every((s, t) => Math.abs(s - x.soprano[t]) <= 9))));
  const moves = [all1, all2].flatMap((st) => st.xs.flatMap((x) => x.soprano.slice(1).map((v, t) => [Math.abs(v - x.soprano[t]), Math.abs(x.bass[t + 1] - x.bass[t])])));
  const keeps = moves.filter(([d]) => d === 0).length / moves.length, bassLeaps = moves.filter(([, d]) => d >= 3).length / moves.length;
  is("the line moves as Bach's (BACH_OUTER_MOTION): the soprano keeps its note now and then, the bass leaps a 3rd or more often", keeps > 0.08 && bassLeaps > 0.25 && O.BACH_OUTER_MOTION.soprano[2] === 0);
  notes.push(`outer voices' moves (20 draws): the soprano keeps its note ${(100 * keeps).toFixed(0)}% (Bach 22%), the bass leaps a 3rd or more ${(100 * bassLeaps).toFixed(0)}% (Bach 47%)`);
  const nf1 = stats(ph1, ["functions"]), nf2 = stats(ph2, ["functions"]);
  is("the functions layer: without it the two voices imply a harmony that goes back (D → S) or leaves an applied dominant unresolved every few phrases; with it, never", nf1.errs + nf2.errs > 0.3 && all1.errs + all2.errs === 0);
  const nt1 = stats(ph1, ["tension"]), nt2 = stats(ph2, ["tension"]);
  is("the tension layer: the implied harmony's tension nearer the corpus's profile (Bach's plateau, released at the cadence) with it than without", all1.profile < nt1.profile && all2.profile < nt2.profile);
  const ar1 = stats(ph1, [], "arch"), ar2 = stats(ph2, [], "arch");
  is("… and with target arch it follows the generic arch (rising to two thirds, released into B) more closely than without", ar1.arch > nt1.arch + 0.2 && ar2.arch > nt2.arch + 0.2);
  is("the profile: a plateau released at the cadence, the same for every phrase", O.profileOf(8).length === 8 && O.profileOf(8).at(-1) < 1 && O.profileOf(8).slice(1, -1).every((v) => v > 5));
  const ne1 = stats(ph1, ["economy"]), ne2 = stats(ph2, ["economy"]);
  is("the economy layer: the voices' motions said with fewer different words with it than without", all1.words < ne1.words && all2.words < ne2.words);
  notes.push(`outer voices (20 draws): grammar errors ${nf1.errs.toFixed(2)}/${nf2.errs.toFixed(2)} without functions, 0 with · profile deviation ${nt1.profile.toFixed(2)}/${nt2.profile.toFixed(2)} → ${all1.profile.toFixed(2)}/${all2.profile.toFixed(2)} · arch ${nt1.arch.toFixed(2)}/${nt2.arch.toFixed(2)} → ${ar1.arch.toFixed(2)}/${ar2.arch.toFixed(2)} · words ${ne1.words.toFixed(2)}/${ne2.words.toFixed(2)} → ${all1.words.toFixed(2)}/${all2.words.toFixed(2)}`);
  const bs = O.bridgesFor(ph1, { count: 2, r: wr(9) });
  is("bridgesFor: the engine's format for every variant (all, each layer off, arch, no-keys), two draws each", bs.length === 12 && ["all", "no-functions", "no-tension", "no-economy", "arch", "no-keys"].every((v) => bs.filter((b) => b.variant === v).length === 2) &&
     bs.every((b) => b.phrase === "test-c" && b.soprano.length === 8 && b.bass.length === 8 && b.key.tonic === "C" && b.strong.length === 8 && Array.isArray(b.layers)) && bs.find((b) => b.variant === "no-tension").layers.join() === "functions,economy");

  // ─── keys: a path through Bach's moves between keys, the outer voices tonicizing it (#353) ───
  const ph3 = { ...ph1, id: "test-keys", keys: Array(8).fill("C major") };
  const paths = Array.from({ length: 200 }, (_, i) => O.keyPathFor(ph3, wr(i + 1), { rate: O.KEY_RATE }).map(O.keyName));
  is("keyPathFor: a key a unit, from the key A is in to the key B is in, now and then another (ii, V, vi … as Bach goes)",
     paths.every((p) => p.length === 8 && p[0] === "C major" && p[7] === "C major") && paths.some((p) => p.some((k) => k !== "C major")) && paths.filter((p) => p.some((k) => k !== "C major")).length < 150);
  const am = Array.from({ length: 8 }, (_, t) => (t >= 2 && t <= 4 ? { tonic: "A", mode: "minor" } : { tonic: "C", mode: "major" }));
  const BK = O.outerBridge({ ...ph1, unitKeys: am, n: 8 });
  const gs = Array.from({ length: 20 }, (_, i) => BK.draw(wr(i + 1))).filter((x) => x && x.soprano.concat(x.bass).some((v) => v % 12 === 8)).length;
  const g0 = Array.from({ length: 20 }, (_, i) => O.outerBridge({ ...ph1, n: 8 }).draw(wr(i + 1))).filter((x) => x && x.soprano.concat(x.bass).some((v) => v % 12 === 8)).length;
  is("a bridge through A minor (vi of C) tonicizes it: its leading tone G♯ in the soprano or the bass (a quarter of 20 draws or more; never without the keys)", gs >= 5 && g0 === 0);
  const minorLine = (x, k) => x.slice(1).every((v, t) => { const a = ((x[t] - k) % 12 + 12) % 12, b = ((v - k) % 12 + 12) % 12, d = v - x[t];
    return !(d > 0 && d <= 2 && [8, 9].includes(a) && [10, 11].includes(b) && !(a === 9 && b === 11)) && !(d < 0 && d >= -2 && [10, 11].includes(a) && [8, 9].includes(b) && !(a === 10 && b === 8)); });
  const am2 = stats(ph2, []);
  is("minor's turns as Bach's: ⑥–⑦ up raised both, ⑦–⑥ down natural both (A minor, 20 draws)", am2.xs.every((x) => minorLine(x.soprano, 9) && minorLine(x.bass, 9)));
  const bk = O.bridgesFor(ph3, { count: 2, r: wr(3), only: "all" });
  is("bridgesFor writes each bridge's keys, one a unit, as the corpus writes them (\"A minor\")", bk.length === 2 && bk.every((b) => b.keys.length === 8 && b.keys.every((k) => /^[A-G][#b]? (major|minor)$/.test(k))));
  const nk = O.bridgesFor({ ...ph3, keys: ["C major", ...Array(6).fill("A minor"), "C major"] }, { count: 3, r: wr(5), only: "no-keys" });
  is("no-keys: every unit in the chorale's key, whatever keys the phrase went through", nk.length === 3 && nk.every((b) => b.keys.every((k) => k === "C major") && !b.soprano.concat(b.bass).some((v) => v % 12 === 8)));
  notes.push(`keys: ${paths.filter((p) => p.some((k) => k !== "C major")).length} of 200 paths leave C major · through A minor, G♯ in ${gs} of 20 draws · e.g. ${paths.find((p) => p.some((k) => k !== "C major")).join(", ")}`);

  // ─── smooth: what a leap costs (leapCost) ───
  const meanInterval = (ms) => { let s2 = 0, n = 0; for (const m of ms) { const v = B.voiceOver({ bass: m.bass, melody: m.melody, cadence: m.cadence }, { tonic: "C" }); const u = m.melody.split(" ").map((x) => v.F.midiOf(v.code(x))); for (let t = 1; t < u.length; t++) { s2 += Math.abs(u[t] - u[t - 1]); n++; } } return s2 / n; };
  const sm = Array.from({ length: 12 }, (_, i) => B.morphPhrases(A, Bp, { tonic: "C" }, { r: rng(1 + i), economy: 3, functional: 6, smooth: 2, head: 3, tail: 4 })).filter(Boolean);
  const s0 = Array.from({ length: 12 }, (_, i) => B.morphPhrases(A, Bp, { tonic: "C" }, { r: rng(1 + i), economy: 3, functional: 6, smooth: 0, head: 3, tail: 4 })).filter(Boolean);
  is("smooth: a morph moves by smaller intervals with leaps dearer (mean interval, 12 draws each)", sm.length === 12 && meanInterval(sm) < meanInterval(s0));
  notes.push(`a morph's mean interval: ${meanInterval(s0).toFixed(2)} semitones without smooth, ${meanInterval(sm).toFixed(2)} with smooth 2`);

  // ─── rhythms ───
  is("the metrical weight of 16 pulses: the downbeat 4, the half bar 3, the quarters 2, the eighths 1, the rest 0", B.pulseWeight(16).slice(0, 8).join("") === "40102010" && B.pulseWeight(16)[8] === 3);
  const r1 = B.rhythmOf("x..x..x...x.x..."), r2 = B.rhythmOf("x.x...x.x...x...");
  is("the swap distance: 3 (0 0, 3→2, 6 6, 10→8, 12 12)", B.swapDistance(r1, r2) === 3);
  const br = B.bridgeRhythms(r1, r2, { steps: 5 });
  const way = br.draw(rng(2));
  is("a bridge between them in 5 steps: from A to B, each step a swap or a stay", br.possible && B.showRhythm(way[0]) === B.showRhythm(r1) && B.showRhythm(way[way.length - 1]) === B.showRhythm(r2) && way.length === 6 && way.slice(1).every((q, i) => B.swapDistance(way[i], q) <= 1));
  const strongShare = (w) => w.reduce((a, ps) => a + ps.reduce((s, x, i) => s + (x && i % 4 === 0 ? 1 : 0), 0), 0) / w.reduce((a, ps) => a + ps.reduce((s, x) => s + x, 0), 0);
  const flat = Array.from({ length: 30 }, (_, i) => B.bridgeRhythms(r1, r2, { steps: 7, beat: 0 }).draw(rng(200 + i))), metric = Array.from({ length: 30 }, (_, i) => B.bridgeRhythms(r1, r2, { steps: 7, beat: 1 }).draw(rng(200 + i)));
  is("… weighing the metre, the ways pass through rhythms with more onsets on the beats than without it", strongShare(metric.flat()) > strongShare(flat.flat()));
  notes.push(`on the beats: ${Math.round(100 * strongShare(flat.flat()))}% without the metre, ${Math.round(100 * strongShare(metric.flat()))}% with it`);
  is("… too few steps, or another number of onsets: no bridge", !B.bridgeRhythms(r1, r2, { steps: 2 }).possible && !B.bridgeRhythms(r1, B.rhythmOf("x...x...x...x..."), {}).possible);
  // ─── a bass under a soprano (under.mjs: Study 76 · continuo, #353) ───
  // (a soprano invented for the tests, in C major: not Bach's)
  const sop = [72, 74, 76, 77, 76, 74, 72], st = [1, 0, 1, 0, 1, 0, 1].map(Boolean);
  const UB = U.underBridge({ soprano: sop, key: { tonic: "C", mode: "major" }, strong: st });
  const lines = Array.from({ length: 20 }, (_, i) => UB.draw(wr(i + 1))).filter(Boolean);
  const pcsOf = (c) => { const root = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"].indexOf(c.root); return U.KIND_INTERVALS[c.kind].map((x) => (root + x) % 12); };
  is("bassUnder: a bass, its figures and its keys a quarter under every note of the soprano, the soprano a tone of each chord, the bass below it in its range",
     UB.possible && lines.length === 20 && lines.every((x) => x.bass.length === 7 && x.figures.length === 7 && x.keys.length === 7 && x.bass.every((b, t) => b >= U.UNDER_RANGE[0] && b <= U.UNDER_RANGE[1] && sop[t] - b >= 3 && pcsOf(x.chords[t]).includes(sop[t] % 12) && pcsOf(x.chords[t]).includes(b % 12))));
  const par = (x) => x.bass.slice(1).some((b, t) => { const i0 = ((sop[t] - x.bass[t]) % 12 + 12) % 12, i1 = ((sop[t + 1] - b) % 12 + 12) % 12; return (i1 === 0 || i1 === 7) && i0 === i1 && Math.sign(sop[t + 1] - sop[t]) === Math.sign(b - x.bass[t]) && b !== x.bass[t]; });
  is("… no parallel 5ths or octaves with the soprano, no leap of a tritone or a 7th, nor past the octave", lines.every((x) => !par(x) && x.bass.slice(1).every((b, t) => { const d = Math.abs(b - x.bass[t]); return d <= 12 && d !== 6 && d !== 10 && d !== 11; })));
  const ends = lines.filter((x) => (x.bass.at(-1) % 12) === 0).length;
  is("… the cadence into the fermata: the bass ending on the tonic in most draws (C major, the soprano ending on C)", ends >= 14);
  const lp = UB.logProb(lines[0].bass);
  is("logProb: a bass the bridge can draw has a probability (every chord and key under it summed), one it cannot has none", lp < 0 && lp > -Infinity && UB.logProb(sop.map(() => 30)) === -Infinity);
  const unk = U.underBridge({ soprano: sop, key: { tonic: "C", mode: "major" }, strong: st, variant: "no-keys" });
  is("no-keys: every quarter in the chorale's key", Array.from({ length: 5 }, (_, i) => unk.draw(wr(i + 3))).every((x) => x.keys.every((k) => k === "C major")));
  is("figureText: the figures against the key signature, by the chord's letters — V6/5 \"6/5\", V/V \"5/♯3\" in C, \"5/♮3\" in F, I4/2 \"4/2\" over its B♭ in C, G7 \"♮7\" in G, ♯iv°7 \"♭7\" in C",
     U.figureText(7, "7", "7", { tonic: "G" }) === "♮7" && U.figureText(6, "°7", "7", { tonic: "C" }) === "♭7" && U.figureText(7, "7", "6/5", { tonic: "C" }) === "6/5" && U.figureText(2, "", "5/3", { tonic: "C" }) === "5/♯3" && U.figureText(7, "", "5/3", { tonic: "F" }) === "5/♮3" && U.figureText(0, "7", "4/2", { tonic: "C" }) === "4/2");
  // (the chorale thread's tables, in continuo.mjs's shape — here flat ones, invented: any chord, any move, as likely)
  const flatC = { BACH_OUTER_VERTICAL: Array(12).fill(0), BACH_OUTER_PAIR: Array(25).fill(0), BACH_CADENCES: { major: [["7:5/3 0:5/3", 0.5]], minor: [["7:5/3 0:5/3", 0.5]] },
    BACH_DEGREE_CHORD: Object.fromEntries(["major", "minor"].map((m) => [m, { chords: ["5/3", "6/3", "6/4", "7", "6/5", "4/3", "4/2", "x"], degree: Array(12).fill(0), chord: Array.from({ length: 12 }, () => Array(8).fill(0)) }])) };
  const UC = U.underBridge({ soprano: sop, key: { tonic: "C", mode: "major" }, strong: st, continuo: flatC });
  const cl = Array.from({ length: 100 }, (_, i) => UC.draw(wr(i + 7))).filter(Boolean);
  const UC0 = U.underBridge({ soprano: sop, key: { tonic: "C", mode: "major" }, strong: st, continuo: flatC, weights: { cadence: 0 } });
  const c0 = Array.from({ length: 100 }, (_, i) => UC0.draw(wr(i + 7))).filter(Boolean);
  const v1 = (xs) => xs.filter((x) => x.bass.at(-1) % 12 === 0 && x.bass.at(-2) % 12 === 7).length;
  is("continuo: the chorale thread's tables (continuo.mjs's shape) in place of under-tables.mjs's — a bass by the same rules, ending more often on the cadence its table names (⑤–① 5/3) than without it",
     UC.possible && cl.length === 100 && cl.every((x) => !par(x)) && v1(cl) > v1(c0));
  // (follow: the bass's move given the soprano's, Bach's table — with flat continuo tables, more parallel 3rds, 6ths
  // and 10ths with the soprano than without it)
  { const sc = [60, 62, 64, 65, 67, 65, 64, 62, 60], scs = sc.map((_, t) => t % 2 === 0);
    const par36 = (w) => { let k = 0; const UB = U.underBridge({ soprano: sc, key: { tonic: "C", mode: "major" }, strong: scs, continuo: flatC, weights: { follow: w } });
      for (let i = 0; i < 40; i++) { const y = UB.draw(wr(i + 401));
      if (!y) continue; for (let t = 1; t < sc.length; t++) { const i0 = (((sc[t - 1] - y.bass[t - 1]) % 12) + 12) % 12, i1 = (((sc[t] - y.bass[t]) % 12) + 12) % 12, ds = Math.sign(sc[t] - sc[t - 1]);
        if (ds && ds === Math.sign(y.bass[t] - y.bass[t - 1]) && [3, 4, 8, 9].includes(i0) && [3, 4, 8, 9].includes(i1)) k++; } } return k; };
    const a = par36(0), b = par36(0.7);
    notes.push(`a bass under a scale, 40 draws: parallel 3rds/6ths/10ths with the soprano — follow 0: ${a}, 0.7: ${b}`);
    is("follow: the bass's move given the soprano's (Bach's) — under a scale more parallel 3rds, 6ths and 10ths than without it", b > a); }
  // (outer: the refusals the voices' own predicates give the bridge — here stand-ins: octaves with the soprano on two
  // strong units in a row, the soprano held between, refused exactly through the unit between, which the state keeps
  // a tag for; and a leading tone refused everywhere: no bass on the soprano's pitch class)
  { const sh = [60, 60, 62, 62, 64, 64, 62, 62, 60], shs = sh.map((_, t) => t % 2 === 0), m12 = (x) => ((x % 12) + 12) % 12;
    const octs = ({ sopS, sopT, bassS, bassT }) => m12(sopS - bassS) === 0 && m12(sopT - bassT) === 0 && Math.sign(sopT - sopS) === Math.sign(bassT - bassS);
    const count = (outer) => { const UB = U.underBridge({ soprano: sh, key: { tonic: "C", mode: "major" }, strong: shs, continuo: flatC, outer });
      let k = 0, same = 0, n = 0;
      for (let i = 0; i < 60; i++) { const y = UB.draw(wr(i + 501)); if (!y) continue; n++;
        for (let t = 2; t < sh.length; t += 2) if (octs({ sopS: sh[t - 2], sopT: sh[t], bassS: y.bass[t - 2], bassT: y.bass[t] })) k++;
        for (let t = 0; t < sh.length; t++) if (m12(y.bass[t] - sh[t]) === 0) same++; }
      return { k, same, n }; };
    const off = count(null), oo = count({ outerOctaves: octs }), lt = count({ leadingToneDoubled: () => true });
    notes.push(`outer, 60 draws over a held soprano: octaves on strong units in a row ${off.k} → ${oo.k}; bass on the soprano's pitch class ${off.same} → ${lt.same}`);
    is("outer: the voices' refusals, given to the bridge, hold exactly — octaves on strong units in a row (across a held unit) and a refused leading tone never drawn",
       off.k > 0 && oo.n > 0 && oo.k === 0 && lt.n > 0 && lt.same === 0); }
  // (relativeCue: the soprano's downbeats and last note in the chorale's tonic triad or its relative's; endCue: where
  // the phrase ends, as Bach chooses it given that cue)
  is("relativeCue: a soprano outlining D minor's triad on its downbeats and ending on its ① leans home (+), F major's leans to the relative (−)",
     U.relativeCue([62, 64, 65, 64, 62], [true, false, true, false, true], { tonic: "D", mode: "minor" }) > 0 &&
     U.relativeCue([65, 67, 69, 70, 72], [true, false, true, false, true], { tonic: "D", mode: "minor" }) < 0 && U.endClass(5, { tonic: "D", mode: "minor" }) === "rel");
  { const so = [65, 67, 69, 67, 65, 64, 65], so_st = so.map((_, t) => t % 2 === 0), dK = { tonic: "D", mode: "minor" };
    const rel = (w) => { const UB = U.underBridge({ soprano: so, key: dK, strong: so_st, weights: { endCue: w } }); let k = 0;
      for (let i = 0; i < 40; i++) { const y = UB.draw(wr(i + 501)); if (y && U.endClass(["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"].indexOf(y.chords.at(-1).root), dK) === "rel") k++; } return k; };
    const a = rel(0), b = rel(2);
    notes.push(`a soprano in F major's notes under D minor, 40 draws ending on F: endCue 0 ${a}, 2 ${b}`);
    is("endCue: under D minor, a soprano outlining F major ends on F major more often with the cue than without (40 draws)", b > a); }
  is("bassMovesOf: every move from a quarter to the next, held 0, step 1–2, 3rd 3–4, wider 5+, pooled over basses",
     (() => { const m = U.bassMovesOf([48, 48, 50, 53, 45], [55, 54]); return m.n === 5 && m.held === 1 && m.step === 2 && m.third === 1 && m.wider === 1 && m.pct.step === 40; })());
  is("cadences: labelled by the final root over the chorale's tonic and a bass falling a 5th into it; Bach's table makes V–I home cheap after a soprano 2–1 and a close on ♭II dear",
     (() => { const cK = { tonic: "C", mode: "major" }, T = UT.UNDER_TABLES.cadences, ctx = U.cadenceContext([64, 62, 60], cK);
              return U.cadenceLabel(0, 43, 48, cK) === "0+" && U.cadenceLabel(7, 48, 43, cK) === "7" && ctx === "major|2,0" &&
                     U.cadenceCost(T, ctx, "0+") < 0.3 && U.cadenceCost(T, ctx, "1") > 3; })());
  // (bassAt: a bass given on some quarters, the bridge filling the rest)
  { const sk = [67, 69, 71, 72, 71, 69, 67], skS = sk.map((_, t) => t % 2 === 0), at = { 0: 43, 2: 43, 4: 50, 6: 43 };
    const UB = U.underBridge({ soprano: sk, key: { tonic: "G", mode: "major" }, strong: skS, bassAt: at }), ys = [0, 1, 2, 3, 4].map((i) => UB.draw(wr(i + 701)));
    is("bassAt: the bass given on the strong quarters kept in every draw, the weak ones the bridge's", UB.possible && ys.every((y) => y && Object.entries(at).every(([t, b]) => y.bass[t] === b))); }
  // (learning: the gradient the bridge gives of −ln P(a bass) by each weight, against a finite difference)
  { const sopL = [67, 69, 71, 72, 71, 69, 67], stL = sopL.map((_, t) => t % 2 === 0), bassL = [55, 53, 55, 57, 50, 53, 48], gK = { tonic: "C", mode: "major" };
    const st = U.underBridge({ soprano: sopL, key: gK, strong: stL, learn: true }).stats(bassL);
    const fd = (k) => { const w0 = { chord: 0.7, keys: 1, move: 1.2 }[k], h = 1e-3;
      return -(U.underBridge({ soprano: sopL, key: gK, strong: stL, weights: { [k]: w0 + h } }).logProb(bassL) - U.underBridge({ soprano: sopL, key: gK, strong: stL, weights: { [k]: w0 - h } }).logProb(bassL)) / (2 * h); };
    is("stats: the gradient of −ln P(a bass) by each weight (what it weighs under that bass less over all) agrees with a finite difference",
       !!st && U.UNDER_HALFWAY.leap > 0 && ["chord", "keys", "move"].every((k) => Math.abs(((st.clamp[k] || 0) - (st.free[k] || 0)) - fd(k)) < 1e-3) && Math.abs(st.logProb - U.underBridge({ soprano: sopL, key: gK, strong: stL }).logProb(bassL)) < 1e-9); }
  // (a soprano held into a strong quarter and down a step: with BACH_DISSONANCES, a 4–3 over the bass may be drawn)
  const sus = [67, 72, 72, 71, 72], sst = [0, 1, 1, 0, 1].map(Boolean);
  const UD = U.underBridge({ soprano: sus, key: { tonic: "C", mode: "major" }, strong: sst, continuo: { ...flatC, BACH_DISSONANCES: { "soprano|suspension|4|strong": 200 } } });
  const dl = Array.from({ length: 150 }, (_, i) => UD.draw(wr(i + 11))).filter(Boolean), withSus = dl.filter((x) => x.chords[2].dissonance);
  is("a suspension: the soprano held into a strong quarter a 4th over the bass, figured 4 and then 3 over the same bass, drawn where BACH_DISSONANCES has it",
     withSus.length > 0 && withSus.every((x) => x.chords[2].dissonance.motion === "suspension" && x.figures[2] === "4" && x.figures[3] === "3" && (x.bass[2] - x.bass[3]) % 12 === 0)
     && Array.from({ length: 40 }, (_, i) => U.underBridge({ soprano: sus, key: { tonic: "C", mode: "major" }, strong: sst, continuo: flatC }).draw(wr(i + 11))).every((x) => !x.chords[2].dissonance));
  notes.push(`suspensions: ${withSus.length} of 150 draws hold C over G into a 4–3 · e.g. ${(withSus[0] || dl[0]).bass.join(" ")} · ${(withSus[0] || dl[0]).figures.join(" ")}`);
  // (the score the page draws: under-score.mjs's MEI, for Verovio)
  const fake = { id: "test-c", key: { tonic: "C", mode: "major" }, keys: sop.map(() => "C major"), satb: sop.map((s, t) => [s, s - 5, s - 9, lines[0].bass[t]]),
                 names: sop.map(() => ["C5", "G4", "E4", "C3"]) };
  const mei = US.meiOf(fake, lines[0]);
  is("the score (under-score.mjs): three staves, a measure a quarter, the fermata on the last, our figures in Bach's abbreviations (nothing over a 5/3)",
     (mei.match(/<staffDef /g) || []).length === 3 && (mei.match(/<measure /g) || []).length === 7 && /<fermata staff="1" tstamp="1"\/><\/measure>\s*<\/section>/.test(mei) &&
     US.abbreviate("5/3", "5/3").length === 0 && US.abbreviate("5/♯3", "5/3").join() === "♯" && US.abbreviate("6/♯4/2", "4/2").join() === "6,♯4,2" && US.abbreviate("4", "5/3").join() === "4");
  is("… its notes spelt in the key signature, by the local key's letters: in F, B♭ by the signature, B♮ marked; in A minor its G♯",
     US.speller({ tonic: "F" }).note(70) === 'pname="b" oct="4" accid.ges="f"' && US.speller({ tonic: "F" }).note(71) === 'pname="b" oct="4" accid="n"' &&
     US.speller({ tonic: "A", mode: "minor" }).note(68) === 'pname="g" oct="4" accid="s"' && US.speller({ tonic: "F" }).note(66, { tonic: "G", mode: "minor" }) === 'pname="f" oct="4" accid="s"');
  // (secondary dominants: an applied dominant in the chorale's key goes to its chord — functions on — far more often)
  const sop2 = [67, 69, 71, 72, 74, 72, 71, 72, 74, 76, 74, 72], st2 = sop2.map((_, t) => t % 2 === 0);
  const resolvedShare = (variant) => {
    let n = 0, ok = 0;
    const B2 = U.underBridge({ soprano: sop2, key: { tonic: "C", mode: "major" }, strong: st2, variant });
    for (let i = 0; i < 40; i++) {
      const x = B2.draw(wr(i + 21));
      x.chords.forEach((c, t) => {
        const root = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"].indexOf(c.root);
        const isA = c.kind && ["", "7", "°", "°7"].includes(c.kind) && ![7, 11].includes(root) && !(root === 0 && c.kind === "") && t < 11 && [2, 4, 9, 6, 1, 8].includes(root) && c.kind !== "m";
        if (!isA) return;
        n++;
        const nx = x.chords[t + 1], nr = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"].indexOf(nx.root);
        if (nr === (root + 5) % 12 || (nx.root === c.root && nx.kind === c.kind)) ok++;
      });
    }
    return n ? ok / n : 1;
  };
  const rOn = resolvedShare("all"), rOff = resolvedShare("no-functions");
  is("secondary dominants (a major chord or a 7th on ②, ③, ⑥… in C) go to their chord more often with the functions than without", rOn > rOff);
  notes.push(`secondary dominants resolved: ${(100 * rOn).toFixed(0)}% with the functions, ${(100 * rOff).toFixed(0)}% without (40 draws)`);
  const rd = UB.read(lines[0].bass, wr(77));
  is("read: a bass the bridge drew read back — its notes kept, a chord, a figure and a key a quarter; one outside the model none",
     rd && rd.bass.join() === lines[0].bass.join() && rd.keys.length === 7 && rd.chords.every((c) => c.figure) && UB.read(sop.map(() => 30)) === null);
  notes.push(`a bass under C D E F E D C: ${lines[0].bass.join(" ")} · ${lines[0].figures.join(" ")} · ${lines[0].keys.join(", ")}`);

  // (the metre's beats: 3/4 read from the strong quarters or given; 4/4 strong and weak)
  is("beatsOf: 3/4's beats 1, 2, 3 read from the strong quarters (a pickup on 3), 4/4's strong and weak, the metre given wins",
     U.beatsOf([false, true, false, false, true, false, false, true]).join() === "3:3,3:1,3:2,3:3,3:1,3:2,3:3,3:1" &&
     U.beatsOf([true, false, true, false]).join() === "2:s,2:w,2:s,2:w" && U.beatsOf([true, false, true, false], "3/4")[1] === "3:2");
  { const sop3 = [67, 67, 69, 71, 71, 72, 74, 74, 72, 71], st3 = sop3.map((_, t) => t % 3 === 0);
    const held2 = (w) => { let h = 0, k = 0; const UB = U.underBridge({ soprano: sop3, key: { tonic: "G", mode: "major" }, strong: st3, weights: { beat: w } });
      for (let i = 0; i < 30; i++) { const y = UB.draw(wr(i + 301));
      if (!y) continue; for (let t = 1; t < sop3.length; t++) if (t % 3 === 1) { k++; if (y.bass[t] === y.bass[t - 1]) h++; } } return h / Math.max(1, k); };
    const a = held2(0), b = held2(1);
    notes.push(`3/4: the bass held into beat 2 — beat 0: ${(100 * a).toFixed(0)}%, beat 1: ${(100 * b).toFixed(0)}%`);
    is("… and in 3/4 the bridge holds the bass into beat 2 more often with the beat's cost than without (30 draws)", b > a); }

  // ─── the eighths over a frame of quarters (diminish.mjs: Bach's diminutions, #353) ───
  // (a frame invented for the tests: I IV V I in C, four voices)
  const frame = [[72, 67, 64, 48], [72, 69, 65, 53], [71, 67, 62, 55], [72, 67, 64, 48], [74, 65, 62, 55], [72, 64, 60, 48]];
  const fst = frame.map((_, t) => t % 2 === 0);
  const dims = Array.from({ length: 20 }, (_, i) => DM.diminish({ satb: frame, strong: fst, key: { tonic: "C", mode: "major" }, r: wr(i + 31) }));
  const sumLen = (line) => line.reduce((a, [, , d]) => a + d, 0);
  is("diminish: each voice a line filling the phrase, its quarters' notes where the frame has them (a note tied over too; a suspension's on the eighth after)",
     dims.every((d) => DM.VOICES.every((v, vi) => Math.abs(sumLen(d.lines[v]) - frame.length) < 1e-9 && frame.every((c, q) => DM.soundingAt(d.lines[v], q) === c[vi] || (d.figures[v]?.[q] === "sus" && DM.soundingAt(d.lines[v], q + 0.5) === c[vi])) && Math.abs(d.lines[v].at(-1)[0] + d.lines[v].at(-1)[2] - frame.length) < 1e-9)));
  { const all = { "alto|strong": 1, "alto|weak": 1, "tenor|strong": 1, "tenor|weak": 1, "bass|strong": 1, "bass|weak": 1 };
    const ds = Array.from({ length: 20 }, (_, i) => DM.diminish({ satb: frame, strong: fst, key: { tonic: "C", mode: "major" }, r: wr(i + 31), suspend: all }));
    let k = 0, ok = true; for (const d of ds) for (const v of ["alto", "tenor", "bass"]) (d.figures[v] || []).forEach((f, q) => { if (f !== "sus") return; k++;
      const s = DM.soundingAt(d.lines[v], q), b = DM.soundingAt(d.lines[v], q - 0.5), x = DM.soundingAt(d.lines[v], q + 0.5); if (!(s === b && s - x >= 1 && s - x <= 2)) ok = false; });
    is(`diminish: suspensions (all chances 1, 20 draws): ${k}, each the note before held over the beat and left down by step onto the quarter's note`, k > 0 && ok); }
  const inC = (m) => [0, 2, 4, 5, 7, 9, 11].includes(((m % 12) + 12) % 12);
  is("… the soprano kept as given, the bass, the tenor and the alto diminished now and then, every note in C major or altered as Bach alters that figure (a # or b in it)",
     dims.every((d) => d.lines.soprano.length === frame.length) && dims.some((d) => d.figures.bass.some((f) => f !== "-")) &&
     dims.every((d) => ["alto", "tenor", "bass"].every((v) => d.lines[v].every(([, m]) => inC(m)) || d.figures[v].some((f) => /[#b]/.test(f)))));
  const cK = { tonic: "C", mode: "major" }, aK = { tonic: "A", mode: "minor" };
  is("figures in scale steps: E4 two steps over C4, C5 seven, F♯4 ♯④ in C; in A minor G♯ the raised ⑦ — and back; the passing note over a 3rd fills a major one (C–D–E) or a minor (D–E–F) alike; a # kept (G–F♯ in C)",
     DM.stepOf(64, cK).step - DM.stepOf(60, cK).step === 2 && DM.stepOf(72, cK).step - DM.stepOf(60, cK).step === 7 && DM.stepOf(66, cK).alt === 1 && DM.stepOf(68, aK).alt === 1 && DM.midiOfStep(DM.stepOf(68, aK).step, 1, aK) === 68 &&
     DM.notesOf("0.5 0.5|0,1", 0, 60, cK)[1][1] === 62 && DM.notesOf("0.5 0.5|0,1", 0, 62, cK)[1][1] === 64 && DM.notesOf("0.5 0.5|0,-1#", 0, 67, cK)[1][1] === 66);
  is("dissonantAgainst: a 2nd, a 7th or the tritone against a voice, a 4th over the bass; a 3rd, a 6th, a 4th between upper voices not",
     DM.dissonantAgainst([0.5, 62, 0.5], [[[0, 60, 1]]]) && DM.dissonantAgainst([0.5, 71, 0.5], [[[0, 60, 1]]]) && DM.dissonantAgainst([0.5, 65, 0.5], [[[0, 60, 1]]]) &&
     !DM.dissonantAgainst([0.5, 64, 0.5], [[[0, 60, 1]]]) && !DM.dissonantAgainst([0.5, 72, 0.5], [[[0, 67, 1]], [[0, 48, 1]]]));
  is("… and an escape tone that rubs against what sounds drawn far less often than Bach's figure alone would have it (leapDissonance 0: none; against 1, 40 draws)",
     (() => { const sat = [[72, 67, 64, 48], [74, 67, 62, 55], [72, 64, 60, 48]], st = [true, false, true];
              const rub = (ld) => Array.from({ length: 40 }, (_, i) => DM.diminish({ satb: sat, strong: st, key: { tonic: "C", mode: "major" }, r: wr(i + 91), leapDissonance: ld }))
                .reduce((a, d) => a + ["alto", "tenor", "bass"].reduce((u, v) => u + d.lines[v].filter((x, j, L) => j > 0 && x[0] % 1 && !(Math.abs(x[1] - L[j - 1][1]) <= 2 && L[j + 1] && Math.abs(L[j + 1][1] - x[1]) <= 2 && L[j + 1][1] !== x[1]) &&
                  DM.dissonantAgainst(x, DM.VOICES.filter((w) => w !== v).map((w) => d.lines[w]))).length, 0), 0);
              const a = rub(0), b = rub(1); notes.push(`rubbing off-beat leaps in 40 draws: refused ${a}, unweighed ${b}`); return a === 0 && b > 0; })());
  { const sat = [[72, 67, 64, 48], [74, 69, 65, 50], [76, 71, 67, 52], [77, 72, 69, 53], [79, 74, 71, 55], [77, 72, 69, 53], [76, 71, 67, 52]], st = sat.map((_, t) => t % 2 === 0);
    const tog = (w) => { let k = 0; for (let i = 0; i < 40; i++) { const d = DM.diminish({ satb: sat, strong: st, key: { tonic: "C", mode: "major" }, r: wr(i + 601), together: w });
      const on = (v) => new Map(d.lines[v].filter((x, j, L) => j > 0 && x[0] % 1 && x[1] !== L[j - 1][1]).map((x) => [x[0], Math.sign(x[1] - d.lines[v][d.lines[v].indexOf(x) - 1][1])]));
      const A = on("alto"), T = on("tenor"), B = on("bass"); for (const [M, N] of [[A, T], [A, B], [T, B]]) for (const [t, s1] of M) if (N.has(t)) k++; } return k; };
    const a = tog({ parallel: 0, contrary: 0 }), b = tog(DM.TOGETHER);
    notes.push(`a scale in four voices, 40 draws: eighths moving together — without ${a}, with ${b}`);
    is("together: eighths moving with a voice already written, in 3rds/6ths or contrary, drawn more often than independent draws make them (40 draws)", b > a); }
  is("diminish's score: each voice walking Bach's own line, the share the engine gives his figure at each quarter — his lines kept, a finite −ln, most of his figures allowed",
     (() => { const L = { soprano: [[0, 72, 1], [1, 74, 1], [2, 76, 1]], alto: [[0, 67, 0.5], [0.5, 65, 0.5], [1, 64, 1], [2, 67, 1]], tenor: [[0, 64, 1], [1, 62, 1], [2, 60, 1]], bass: [[0, 48, 1], [1, 55, 1], [2, 48, 1]] };
              const sat = [[72, 67, 64, 48], [74, 64, 62, 55], [76, 67, 60, 48]];
              const d = DM.diminish({ satb: sat, strong: [true, false, true], key: { tonic: "C", mode: "major" }, lines: { soprano: L.soprano }, score: L });
              return Number.isFinite(d.nll) && d.hit >= 3 && d.lines.alto.length === 4; })());
  is("melodic minor: in A minor an added G going up a step to A raised (G♯) at Bach's rate, going down to F natural; in major left alone",
     (() => { const aK = { tonic: "A", mode: "minor" }, lo = () => 0.01, hi = () => 0.99;
              const up = DM.melodic([[0, 64, 0.5], [0.5, 67, 0.5]], aK, 69, DM.MELODIC_MINOR, lo)[1][1], upHi = DM.melodic([[0, 64, 0.5], [0.5, 67, 0.5]], aK, 69, DM.MELODIC_MINOR, hi)[1][1];
              const down = DM.melodic([[0, 69, 0.5], [0.5, 68, 0.5]], aK, 65, DM.MELODIC_MINOR, hi)[1][1];
              const maj = DM.melodic([[0, 64, 0.5], [0.5, 67, 0.5]], { tonic: "C", mode: "major" }, 69, DM.MELODIC_MINOR, lo)[1][1];
              return up === 68 && upHi === 67 && down === 67 && maj === 67; })());
  is("parallels either way up (a 5th below as a 5th), and a false relation at one time (F♯ against F) found",
     DM.parallels([[0, 50, 1], [1, 48, 1]], [[0, 69, 1], [1, 67, 1]], 1, 2) === 1 && DM.parallels([[0, 69, 1], [1, 67, 1]], [[0, 50, 1], [1, 48, 1]], 1, 2) === 1 &&
     DM.falseRelation([0.5, 66, 0.5], [[0, 65, 1]], cK) && !DM.falseRelation([0.5, 66, 0.5], [[0, 67, 1]], cK));
  const parCount = (L) => { let k = 0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) for (let q = 1; q < frame.length; q++) if (DM.parallels(L[DM.VOICES[i]], L[DM.VOICES[j]], q - 1, q) !== null) k++; return k; };
  is("… no parallel 5ths or octaves the frame has not (20 draws)", dims.every((d) => parCount(d.lines) <= parCount(Object.fromEntries(DM.VOICES.map((v, vi) => [v, DM.quartersOf(frame.map((c) => c[vi]))])))));
  // (the judge: a quarter's note the eighths around it explain)
  const jl = { alto: [[0, 65, 1], [1, 65, 0.5], [1.5, 64, 0.5], [2, 62, 0.5], [2.5, 64, 0.5], [3, 65, 1], [4, 67, 1], [5, 69, 0.5], [5.5, 71, 0.5], [6, 72, 1]] };
  is("derives: the eighths explain a quarter's note — held and resolved on its eighth (F tied, E), a neighbour (E–D–E), passing (A–B, C–D–E), resolved (an appoggiatura leapt to), none where they do not",
     DM.derives(jl, 1, "alto", 65) === "held" && DM.derives(jl, 2, "alto", 62) === "neighbour" && DM.derives(jl, 5, "alto", 69) === "passing" &&
     DM.derives({ alto: [[0, 60, 1], [1, 62, 0.5], [1.5, 64, 0.5], [2, 64, 1]] }, 1, "alto", 62) === "passing" &&
     DM.derives({ alto: [[0, 60, 1], [1, 65, 0.5], [1.5, 64, 0.5], [2, 64, 1]] }, 1, "alto", 65) === "resolved" && DM.derives(jl, 0, "alto", 64) === null &&
     DM.derives([[72, 60, 55, 48], [74, 65, 57, 50], [72, 64, 55, 48]], { alto: [[0, 60, 1], [1, 65, 0.5], [1.5, 64, 0.5], [2, 64, 1]] }, 1, "alto") === "resolved");
  is("… a note the frame repeats tied over now and then (the bass on a weak quarter, as Bach ties half the time)",
     Array.from({ length: 30 }, (_, i) => DM.diminish({ satb: [[72, 67, 64, 48], [72, 67, 64, 48], [71, 67, 62, 55], [72, 67, 64, 48]], strong: [true, false, true, false], key: { tonic: "C" }, r: wr(i + 51) }))
       .some((d) => d.figures.bass[1] === "tie" && d.lines.bass[0][2] === 2));
  notes.push(`eighths over I IV V I: bass ${dims[0].figures.bass.join(" ")} · tenor ${dims[0].figures.tenor.join(" ")}`);

  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  for (const [w, ok_] of results) console.log((ok_ ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}
