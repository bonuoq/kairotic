// SPDX-License-Identifier: MPL-2.0
// Study 71 · blind: the kernel's tests. In the browser (tests/kernel.html) and in Node:
//   node -e 'import("./studies/71-blind/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import * as Bl from "../kairotic/blind.mjs";

const json = async (rel) => {
  if (typeof window !== "undefined") return (await fetch(new URL(rel, import.meta.url))).json();
  const { readFileSync } = await import("node:fs");
  return JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
};

export async function run() {
  const results = [], notes = [];
  const is = (what, ok) => results.push([what, !!ok]);

  // a voice given unit by unit: held onto a weak unit, struck again onto a strong one
  const N = Bl.notesOf([60, 60, 60, 62], [true, false, true, false]);
  is("notesOf: a note repeated onto a weak unit is held, onto a strong one struck again", N.length === 3 && N[0].units === 2 && N[1].units === 1 && N[2].midi === 62);
  // the sound: a quarter a unit, held notes tied, the last chord a fermata
  const item = { satb: [[67, 62, 59, 43], [67, 64, 60, 48], [66, 62, 57, 50]], held: [[false, false, false, false], [true, false, false, false], [false, false, false, false]] };
  const snd = Bl.soundOf(item, { unit: 1, fermata: 2 });
  const sop = snd.filter((x) => x.voice === "soprano");
  is("soundOf: the soprano's G held over two units (one note of 2), its F♯ a fermata (2)", sop.length === 2 && sop[0].dur === 2 && sop[1].on === 2 && sop[1].dur === 2 && snd.length === 11);
  is("... the phrase lasts 4 units", Bl.lengthOf(item, { unit: 1, fermata: 2 }) === 4);
  // the statistics
  is("binomialP: 10 of 10 against chance 2/1024, 5 of 10 1, 8 of 10 0.109", Math.abs(Bl.binomialP(10, 10) - 2 / 1024) < 1e-9 && Math.abs(Bl.binomialP(5, 10) - 1) < 1e-9 && Math.abs(Bl.binomialP(8, 10) - 0.109375) < 1e-6);
  const [lo, hi] = Bl.wilson(10, 20);
  is("wilson: 10 of 20 between 0.299 and 0.701", Math.abs(lo - 0.2993) < 1e-3 && Math.abs(hi - 0.7007) < 1e-3);
  const sc = Bl.score([{ variant: "all", correct: true, sure: true }, { variant: "all", correct: false }, { variant: "arch", correct: true }]);
  is("score: by variant and overall, the sure ones apart", sc.all.n === 2 && sc.all.found === 1 && sc.all.sure.found === 1 && sc.arch.rate === 1 && sc.overall.n === 3 && sc["no-tension"].n === 0);
  // the five answers: Bach first, second, both, neither, or not known — and the controls (both sides Bach's, or the engine's)
  const pair = { trial: { variant: "all" }, bachFirst: true }, bb = { trial: { kind: "bach-bach" }, control: true }, ee = { trial: { kind: "engine-engine" }, control: true };
  const J = (it, a) => Bl.judgeAnswer(it, a);
  is("judgeAnswer: a pair found, fooled, both, neither, not known (no verdict); a control right as both over Bach's two, neither over the engine's",
     J(pair, "first").outcome === "found" && J(pair, "second").outcome === "fooled" && J(pair, "both").correct === false && J(pair, "unsure").correct === null &&
     J(bb, "both").correct && J(bb, "second").outcome === "one" && J(ee, "neither").correct && !J(ee, "both").correct);
  const s5 = Bl.score([{ variant: "all", outcome: "found", correct: true }, { variant: "all", outcome: "both", correct: false }, { variant: "all", outcome: "unsure", correct: null },
                       { variant: "all", outcome: "fooled", correct: false }, { kind: "bach-bach", variant: "bach-bach", outcome: "both", correct: true }, { kind: "engine-engine", variant: "a+b", outcome: "one", correct: false }]);
  is("score: the not known apart (found 1 of 3 decided), passed as Bach 2 of 3 (fooled or both), p on found against fooled; the controls counted apart",
     s5.all.n === 4 && s5.all.decided === 3 && Math.abs(s5.all.rate - 1 / 3) < 1e-9 && Math.abs(s5.all.passes - 2 / 3) < 1e-9 && s5.all.p === 1 &&
     s5.controls["bach-bach"].both === 1 && s5.controls["engine-engine"].one === 1 && !s5["a+b"]);

  // the deck, as it is kept
  const D = await json("../../_shared/chorales/deck.json");
  const by = Object.fromEntries(D.variants.map((v) => [v, D.trials.filter((t) => t.variant === v)]));
  is(`the deck: ${D.trials.length} trials, ${D.perVariant} of each variant, every phrase once`,
     D.variants.every((v) => by[v].length === D.perVariant) && new Set(D.trials.map((t) => t.phrase)).size === D.trials.length);
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const whole = D.kind === "continuo";
  if (whole) is("... a deck of whole phrases (Study 76): each as long as Bach's, his soprano throughout, on the phrases the tables were not counted on (every fifth chorale)",
     D.trials.every((t) => { const B = t.bridge.satb, A = t.bach.satb; return B.length === A.length && B.every((c, u) => c[0] === A[u][0]) && Number(t.phrase.slice(4, 7)) % 5 === 0; }));
  if (whole && D.unresolved) is(`... Bach's phrases whose quarters leave a dissonance unresolved (its resolution in the eighths the deck does not play) left out: ${D.unresolved.length}, listed, none in the deck`,
     D.unresolved.length > 0 && D.unresolved.every((u) => u.phrase && u.why) && !D.trials.some((t) => D.unresolved.some((u) => u.phrase === t.phrase)));
  else if (!whole) is("... each bridge as long as Bach's phrase, from his first chord to his last, whole (the four voices as his)",
     D.trials.every((t) => { const B = t.bridge.satb, A = t.bach.satb, n = A.length; return B.length === n && same(B[0], A[0]) && same(B[n - 1], A[n - 1]); }));
  // (the inner voices' moves, as often as Bach's: a note kept, a step, a 3rd, a 4th, wider)
  const motion = (key) => { const c = [0, 0, 0, 0, 0]; let n = 0; for (const t of D.trials) { const X = t[key].satb; for (const v of [1, 2]) for (let u = 1; u < X.length; u++) { const d = Math.abs(X[u][v] - X[u - 1][v]); c[d === 0 ? 0 : d <= 2 ? 1 : d <= 4 ? 2 : d === 5 ? 3 : 4]++; n++; } } return c.map((x) => (100 * x) / n); };
  const mb = motion("bach"), mr = motion("bridge"), fmt = (m) => m.map((x) => x.toFixed(1)).join(" / ");
  is(`... their inner voices move nearly as Bach's: kept / step / 3rd / 4th / wider — ${fmt(mr)}% (Bach ${fmt(mb)}%), a 4th or wider within 4 points of his`, Math.abs(mr[3] + mr[4] - mb[3] - mb[4]) < 4);
  notes.push(`the inner voices' moves, kept / step / 3rd / 4th / wider: bridges ${fmt(mr)}%, Bach ${fmt(mb)}%`);
  // (voice exchanges with an inner voice: two voices trading their notes' classes in contrary motion, over one unit or
  // two by step — as often in the bridges as in Bach's phrases)
  const pc = (m) => ((m % 12) + 12) % 12;
  const exchanges = (X) => { let e = 0; for (let t = 1; t < X.length; t++) for (const k of [1, 2]) { const s = t - k; if (s < 0) continue; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { if (![i, j].some((v) => v === 1 || v === 2)) continue; const a0 = X[s][i], b0 = X[s][j], a1 = X[t][i], b1 = X[t][j]; if (pc(a0) === pc(b0) || pc(a1) !== pc(b0) || pc(b1) !== pc(a0) || a1 === a0 || Math.sign(a1 - a0) !== -Math.sign(b1 - b0)) continue; if (k === 2 && [[a0, X[t - 1][i], a1], [b0, X[t - 1][j], b1]].some(([x, y, z]) => Math.abs(y - x) > 2 || Math.abs(z - y) > 2)) continue; e++; } } return e; };
  const rate = (key) => { let e = 0, u = 0; for (const t of D.trials) { e += exchanges(t[key].satb); u += t[key].satb.length; } return (100 * e) / u; };
  const xb = rate("bach"), xr = rate("bridge");
  is(`... and trade their notes with another voice (a voice exchange) about as often as Bach's: ${xr.toFixed(1)} per 100 chords (Bach ${xb.toFixed(1)})`, Math.abs(xr - xb) < 2.5);
  notes.push(`voice exchanges with an inner voice, per 100 chords: bridges ${xr.toFixed(1)}, Bach ${xb.toFixed(1)}`);
  // (the dissonances against the bass as rare as Bach's: the chords with one, the semitone's clashes — a ♭9, a major 7th)
  const DISS = new Set([1, 2, 5, 6, 10, 11]);
  const dis = (key) => { let ch = 0, cl = 0, u = 0; for (const t of D.trials) for (const c of t[key].satb) { u++; const iv = [0, 1, 2].map((v) => pc(c[v] - c[3])); if (iv.some((x) => DISS.has(x))) ch++; cl += iv.filter((x) => x === 1 || x === 11).length; } return [(100 * ch) / u, (100 * cl) / u]; };
  const [db, cb] = dis("bach"), [dr, cr] = dis("bridge");
  // (a deck of whole phrases is measured, not held to it: its dissonances are the bass's own, still fewer than his)
  if (!whole) is(`... and dissonate against the bass about as often as Bach's: ${dr.toFixed(1)}% of the chords (Bach ${db.toFixed(1)}%), a semitone's clash in ${cr.toFixed(1)} per 100 (Bach ${cb.toFixed(1)})`, Math.abs(dr - db) < 5 && cr < 2 * cb + 1);
  notes.push(`chords with a dissonance against the bass: bridges ${dr.toFixed(1)}%, Bach ${db.toFixed(1)}%; semitone clashes per 100 chords: ${cr.toFixed(1)}, Bach ${cb.toFixed(1)}`);
  is("... between the ends (Bach's, his voices crossing where they do) the inner voices between the soprano and the bass, in order (a unison allowed)",
     D.trials.every((t) => t.bridge.satb.slice(whole ? 0 : 1, whole ? undefined : -1).every(([s, a, tn, b]) => s >= a && a >= tn && tn >= b)));
  const filled = D.variants.map((v) => `${v} ${D.tried[v].filled}/${D.tried[v].tried}`).join(", ");
  is(`... the phrases tried and filled by bach-4, counted (${filled})`, D.variants.every((v) => D.tried[v].filled === D.perVariant && D.tried[v].tried >= D.perVariant));
  notes.push(`the deck: phrases tried and filled by variant — ${filled}`);
  // a listening
  const S = Bl.sessionOf(D, { perVariant: 4, seed: 7 });
  const P4 = S.filter((x) => !x.control);
  is(`sessionOf: ${4 * D.variants.length} trials, 4 of each variant, Bach first in some and second in others`,
     P4.length === 4 * D.variants.length && D.variants.every((v) => P4.filter((x) => x.trial.variant === v).length === 4) && P4.some((x) => x.bachFirst) && P4.some((x) => !x.bachFirst));
  if (D.controls && D.controls.length) {
    const bbs = D.controls.filter((c) => c.kind === "bach-bach"), ees = D.controls.filter((c) => c.kind === "engine-engine"), inTrials = new Set(D.trials.map((t) => t.phrase));
    const sig = (X) => X.slice(1).map((c, i) => c[0] - X[i][0]).join();
    is(`the controls: ${bbs.length} of Bach's two harmonizations of one tune (the soprano the same, in one key), ${ees.length} of two of the engine's strategies; none on a trial's phrase`,
       bbs.length > 0 && ees.length > 0 && bbs.every((c) => c.a.satb.length === c.b.satb.length && c.a.satb.every((x, t) => x[0] === c.b.satb[t][0]) && c.twin && c.twin.split("-")[0] !== c.phrase.split("-")[0]) &&
       ees.every((c) => c.a.satb.every((x, t) => x[0] === c.b.satb[t][0]) && c.labels.length === 2) && D.controls.every((c) => !inTrials.has(c.phrase)) && new Set(D.controls.map((c) => c.phrase)).size === D.controls.length);
    is("... no Bach–Bach control nearly the same on both sides: each twin apart from it in 40% or more of the inner and bass notes (Bach set some harmonizations twice)",
       bbs.every((c) => Bl.apart(c.a.satb, c.b.satb) >= 0.4) && (await json("../../_shared/chorales/deck-eighths.json")).controls.filter((c) => c.kind === "bach-bach").every((c) => Bl.apart(c.a.satb, c.b.satb) >= 0.4));
    const C = S.filter((x) => x.control);
    is(`... a listening carries ${C.length} of them, one of each kind at least`, C.length === Math.max(2, Math.round(0.12 * 4 * D.variants.length)) && new Set(C.map((x) => x.trial.kind)).size === 2);
  }
  // the page imports this kernel under its version, so a phone's cache cannot keep an older one (#531, #533)
  const page = await (typeof window !== "undefined" ? (await fetch(new URL("../index.html", import.meta.url))).text() : (await import("node:fs")).readFileSync(new URL("../index.html", import.meta.url), "utf8"));
  is(`the page imports blind.mjs?v=${Bl.VERSION}, the kernel's version`, page.includes(`./kairotic/blind.mjs?v=${Bl.VERSION}"`));
  // the deck with eighths (Study 63's diminish over our quarters, against Bach's own eighths)
  const E = await json("../../_shared/chorales/deck-eighths.json");
  const lineOK = (L, n) => ["soprano", "alto", "tenor", "bass"].every((v) => { let t = 0; for (const [on, , d] of L[v]) { if (Math.abs(on - t) > 1e-6) return false; t = on + d; } return Math.abs(t - n) < 1e-6; });
  is(`the deck with eighths: ${E.trials.length} trials (${E.variants.join(", ")}), every phrase kept (none left out for the eighths), each side's four lines whole and in time, the soprano's Bach's own`,
     E.eighths && !E.unresolved && E.trials.every((t) => { const n = t.bach.satb.length; return t.bach.lines && t.bridge.lines && lineOK(t.bach.lines, n) && lineOK(t.bridge.lines, n) &&
       JSON.stringify(t.bridge.lines.soprano) === JSON.stringify(t.bach.lines.soprano); }));
  const T3 = await json("../../_shared/chorales/deck-ternary.json");
  is(`the deck of phrases in 3/4: ${T3.trials.length} trials (${T3.variants.join(", ")}), every one in a bar of three, with its eighths, each phrase once`,
     T3.trials.length > 0 && T3.trials.every((t) => t.bach.lines && t.bridge.lines && t.strong.filter(Boolean).length > 0 && t.strong.findIndex(Boolean) >= 0) && new Set(T3.trials.map((t) => t.phrase)).size === T3.trials.length);
  const ebass = E.trials.filter((t) => t.variant === "bach-bass");
  is("... bach-bass with Bach's bass line too, eighths and all", ebass.length > 0 && ebass.every((t) => JSON.stringify(t.bridge.lines.bass) === JSON.stringify(t.bach.lines.bass)));
  const S2 = Bl.sessionOf(D, { perVariant: 4, seed: 7, done: new Set(S.map((x) => x.trial.id)) });
  is("... the next one without the trials already heard", S2.filter((x) => !x.control).length === 4 * D.variants.length && S2.every((x) => !S.some((y) => y.trial.id === x.trial.id)));
  // the marks: the quarter sounding when the listener marked, the fermata's quarter the last (#353)
  is("quarterAt: 1.3 s at 0.62 s a quarter is the third quarter; past the end, the last; a reaction lag taken off",
     Bl.quarterAt(1.3, 8, { unit: 0.62 }) === 2 && Bl.quarterAt(99, 8, { unit: 0.62 }) === 7 && Bl.quarterAt(1.3, 8, { unit: 0.62, lag: 0.3 }) === 1 && Bl.quarterAt(0, 8) === 0);
  // the versus deck: two of the engine's arms on one phrase, no Bach (#353)
  const VS = await json("../../_shared/chorales/deck-versus.json");
  const [va, vb] = VS.versus;
  is(`the versus deck: ${VS.trials.length} pairs (${va} against ${vb}), each one phrase under Bach's soprano by both arms, with their eighths, each phrase once and none of deck-heard's`,
     VS.trials.length >= 30 && VS.trials.every((t) => t.kind === "versus" && t.labels.join() === `${va},${vb}` && t.a.satb.every((c, q) => c[0] === t.b.satb[q][0]) && t.a.lines && t.b.lines) &&
     new Set(VS.trials.map((t) => t.phrase)).size === VS.trials.length && !(await json("../../_shared/chorales/deck-heard.json")).trials.some((t) => VS.trials.some((u) => u.phrase === t.phrase)));
  const VSs = Bl.versusSessionOf(VS, { seed: 9 });
  const pick = (it, arm) => ((it.trial.labels[0] === arm) !== !!it.swap ? "first" : "second");
  is("versusSessionOf: every pair once, either arm first; judgeVersus names the arm picked, whichever side it was heard on",
     VSs.length === VS.trials.length && VSs.some((x) => x.swap) && VSs.some((x) => !x.swap) && VSs.every((it) => Bl.judgeVersus(it, pick(it, va)).preferred === va && Bl.judgeVersus(it, pick(it, vb)).preferred === vb) &&
     Bl.judgeVersus(VSs[0], "same").preferred === "same");
  const R = Bl.versusScore([...Array(9)].map(() => ({ kind: "versus", preferred: vb })).concat([{ kind: "versus", preferred: va }, { kind: "versus", preferred: "same" }]), [va, vb]);
  is("versusScore: 9 to 1 for one arm, one 'no difference' — its share, interval and p against a coin", R.n === 11 && R[vb] === 9 && R[va] === 1 && R.same === 1 && R.decided === 10 && Math.abs(R.share - 0.1) < 1e-9 && R.p < 0.05);
  // the solo deck: one voice alone, ours against his on one phrase (#353, the maintainer's criterion)
  const SO = await json("../../_shared/chorales/deck-solo.json");
  is(`the solo deck: ${SO.trials.length} trials (${SO.variants.join(", ")}), each side one voice's line only, the voice its variant's; Bach–Bach controls one voice each`,
     SO.trials.length >= 30 && SO.trials.every((t) => t.solo === t.variant.slice(5) && Object.keys(t.bach.lines).join() === t.solo && Object.keys(t.bridge.lines).join() === t.solo) &&
     SO.controls.every((c) => Object.keys(c.a.lines).join() === c.solo && Object.keys(c.b.lines).join() === c.solo) &&
     Bl.soundOf(SO.trials[0].bridge).every((n) => n.voice === SO.trials[0].solo));
  // the bass's versus deck: #623's tilt at 0 against main, the bass alone (#353, step 2)
  const VB = await json("../../_shared/chorales/deck-versus-bass.json");
  const seenB = new Set((await Promise.all(["deck-heard", "deck-versus", "deck-solo"].map((d) => json(`../../_shared/chorales/${d}.json`)))).flatMap((d) => d.trials.map((t) => t.phrase)));
  is(`the bass's versus deck: ${VB.trials.length} pairs (${VB.versus.join(" against ")}), each side the bass's line only, each phrase once and none heard in deck-heard, deck-versus or deck-solo`,
     VB.solo === "bass" && VB.trials.length >= 30 && VB.trials.every((t) => t.kind === "versus" && Object.keys(t.a.lines).join() === "bass" && Object.keys(t.b.lines).join() === "bass" && !seenB.has(t.phrase)) &&
     new Set(VB.trials.map((t) => t.phrase)).size === VB.trials.length && Bl.soundOf(VB.trials[0].a).every((n) => n.voice === "bass"));
  is("... each side keeps its four voices as whole, its bass the line heard alone",
     VB.trials.every((t) => [t.a, t.b].every((x) => x.whole && Object.keys(x.whole).length === 4 && JSON.stringify(x.whole.bass) === JSON.stringify(x.lines.bass))) &&
     new Set(Bl.soundOf({ ...VB.trials[0].a, lines: VB.trials[0].a.whole }).map((n) => n.voice)).size === 4);
  // the weights deck: where two sides differ, a passage of a side, one voice (#353)
  { const A = { satb: [[72, 67, 64, 48], [74, 67, 62, 47], [72, 64, 60, 48]], held: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], lines: { soprano: [[0, 72, 1], [1, 74, 1], [2, 72, 1]], alto: [[0, 67, 1], [1, 67, 1], [2, 64, 1]], tenor: [[0, 64, 1], [1, 62, 0.5], [1.5, 60, 0.5], [2, 60, 1]], bass: [[0, 48, 1], [1, 47, 1], [2, 48, 1]] } };
    const B = { ...A, lines: { ...A.lines, tenor: [[0, 64, 1], [1, 62, 1], [2, 60, 1]] } };
    const d = Bl.differs(A, B), x = Bl.excerptOf(A, 1, 3);
    is("differs: the tenor's eighth on the side that has it, its held quarter on the other, the quarter where they differ",
       d.a.size === 2 && d.a.has("tenor:1:62") && d.a.has("tenor:1.5:60") && d.b.size === 1 && d.b.has("tenor:1:62") && d.quarters.join() === "1" && Bl.differs(A, A).quarters.length === 0);
    is("excerptOf: quarters 1–2 moved to start at 0, q0 kept; voiceOf one voice; mostChanged the tenor",
       x.satb.length === 2 && x.q0 === 1 && x.lines.tenor.map((n) => n.join(":")).join() === "0:62:0.5,0.5:60:0.5,1:60:1" && Object.keys(Bl.voiceOf(A, "bass").lines).join() === "bass" && Bl.mostChanged(A, B) === "tenor"); }
  const WD = await json("../../_shared/chorales/deck-weights.json");
  const names = Object.keys(WD.features);
  is(`the weights deck: ${WD.trials.length} pairs (${names.map((f) => `${f} ${WD.trials.filter((t) => t.feature === f).length}`).join(", ")}), main against one weight off, each with what changed, every pair differing somewhere, no phrase heard in the decks before`,
     WD.set === "weights" && names.every((f) => WD.trials.filter((t) => t.feature === f).length >= 8) && WD.trials.every((t) => t.labels.join() === "main,off" && t.changes && t.changes.quarters.length > 0 && Bl.differs(t.a, t.b).quarters.length > 0) &&
     WD.trials.filter((t) => t.feature === "eighths").every((t) => t.changes.eighthsOnly) && !WD.trials.some((t) => VB.trials.some((u) => u.phrase === t.phrase)));
  // the shape's deck: main before #634 against main, in the weights deck's design (#353)
  const SD = await json("../../_shared/chorales/deck-shape.json");
  is(`the shape's deck: ${SD.trials.length} pairs, main against before #634, each changing the bass, none heard in the earlier decks`,
     SD.set === "weights" && SD.trials.length >= 24 && SD.trials.every((t) => t.feature === "shape" && t.labels.join() === "main,off" && t.changes.voices.bass) &&
     !SD.trials.some((t) => WD.trials.some((u) => u.phrase === t.phrase) || VB.trials.some((u) => u.phrase === t.phrase)));
  // the suspensions' and the cadence table's deck (#353): #639 at 0 on the other side (the eighths only), cad3 at 0.7
  const SC = await json("../../_shared/chorales/deck-sc.json");
  is(`the suspensions' and cad3's deck: ${SC.trials.length} pairs, 8 each; the suspensions' pairs differ in the eighths only; none heard before`,
     SC.set === "weights" && ["suspensions", "cad3"].every((f) => SC.trials.filter((t) => t.feature === f).length === 8) && SC.trials.filter((t) => t.feature === "suspensions").every((t) => t.changes.eighthsOnly) &&
     !SC.trials.some((t) => [WD, SD, VB].some((D) => D.trials.some((u) => u.phrase === t.phrase))));
  // the passing quarter's deck (#353): bach-4 figures.weakPass −1 on the other side
  const PD = await json("../../_shared/chorales/deck-passing.json");
  is(`the passing quarter's deck: ${PD.trials.length} pairs, the weight on the other side, each differing, none heard before`,
     PD.set === "weights" && PD.trials.length === 8 && PD.trials.every((t) => t.feature === "passing" && t.changes.quarters.length > 0) &&
     !PD.trials.some((t) => [WD, SD, VB, SC].some((D) => D.trials.some((u) => u.phrase === t.phrase))));
  // the quarters-only deck (#353, the cycle's close): the engine against Bach with no eighths on either side, on the
  // mended phase, none of its phrases heard in the decks since #601
  const QD = await json("../../_shared/chorales/deck-quarters.json");
  const heardQ = new Set();
  for (const d of ["deck-heard", "deck-versus", "deck-solo", "deck-versus-bass", "deck-weights", "deck-shape", "deck-sc", "deck-passing"]) (await json(`../../_shared/chorales/${d}.json`)).trials.forEach((t) => heardQ.add(t.phrase));
  is(`the quarters-only deck: ${QD.trials.length} pairs, no eighths on either side, none heard before`,
     QD.trials.length === 24 && !QD.eighths && QD.trials.every((t) => !t.bach.lines && !t.bridge.lines && t.bach.satb.length === t.bridge.satb.length) && !QD.trials.some((t) => heardQ.has(t.phrase)));
  // the generator's first value (#353): over seeds 0–999, uniform (each tenth 70–130 of 1000) and unrelated from one seed
  // to the next (it rises about half the time) — a per-phrase seed, rng(seed + i), no longer opens every phrase alike
  { const first = Array.from({ length: 1000 }, (_, s) => Bl.rng(s)()), tenths = Array(10).fill(0); first.forEach((v) => tenths[Math.floor(v * 10)]++);
    const rises = first.slice(1).filter((v, s) => v > first[s]).length;
    is(`rng: the first value over seeds 0–999 uniform (tenths ${tenths.join(" ")}), rising from one seed to the next ${rises} times of 999`, tenths.every((c) => c >= 70 && c <= 130) && rises > 420 && rises < 580); }
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  for (const [w, ok] of results) if (!ok) console.log("  FAIL " + w);
  for (const s of notes) console.log("  · " + s);
  return bad.length;
}
