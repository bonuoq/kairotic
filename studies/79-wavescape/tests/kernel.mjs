// SPDX-License-Identifier: MPL-2.0
// Study 79 · wavescape: the kernel's tests, on the theory file, the pieces made here and Bach's chorales. In the
// browser (tests/kernel.html) and in Node:
//   node -e 'import("./studies/79-wavescape/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import * as W from "../kairotic/wavescape.mjs";
import { TOUR, CHROMATIC } from "./pieces.mjs";

const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;

export async function run() {
  const results = [], notes = [];
  const is = (what, ok) => results.push([what, !!ok]);
  const th = readEdn(await readText(new URL("../tonal.edn", import.meta.url)));

  is("tonal.edn read and sound: 12 classes, f5 f3 f4 drawn", W.checkTheory(th).length === 0 && th.edo === 12 && th.show.join(" ") === "5 3 4");
  is("a theory with a set out of the space, a coefficient not in it, no :max: three problems",
     W.checkTheory({ ...th, sets: { ...th.sets, bad: [0, 12] }, show: [5, 7], segments: { beats: 1, seconds: 0.5 } }).length === 3);

  // ── the coefficients: the fourier box's ──
  is("one pitch class: magnitude 1 on every coefficient", [1, 2, 3, 4, 5, 6].every((k) => near(W.coefficient(W.weightsOf([4]), k).mag, 1)));
  is("the chromatic aggregate: magnitude 0 on every coefficient", [1, 2, 3, 4, 5, 6].every((k) => near(W.coefficient(W.weightsOf([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), k).mag, 0)));
  const cMaj = W.coefficient(W.weightsOf([0, 2, 4, 5, 7, 9, 11]), 5), gMaj = W.coefficient(W.weightsOf([7, 9, 11, 0, 2, 4, 6]), 5);
  is(`C major's scale on f5: 0.53 at −60° (${cMaj.mag.toFixed(3)}, ${cMaj.phase.toFixed(1)}°)`, near(cMaj.mag, 0.533, 1e-3) && near(cMaj.phase, -60, 1e-6));
  is("a fifth up turns f5 by −30° (transposing by t turns fk by k·t·30°)", near(W.apart(gMaj.phase, cMaj.phase - 30), 0, 1e-6));
  is("the phase as the fourier box sends it: atan2(Σ w·sin, Σ w·cos)", (() => { const c = W.coefficient(W.weightsOf([0, 4, 7]), 3), [re, im] = W.sums(W.weightsOf([0, 4, 7]), 3); return near(c.phase, Math.atan2(im, re) * 180 / Math.PI); })());

  // ── the prototypes name the phases ──
  const p5 = W.prototypes(th, 5), p3 = W.prototypes(th, 3), p4 = W.prototypes(th, 4);
  const cKey = p5.find((p) => p.name === "C"), fsm = p5.find((p) => p.name === "F♯m"), e = p5.find((p) => p.name === "E");
  is(`f5: 24 keys (Kostka–Payne profiles); C major at −51° (${cKey.phase.toFixed(1)}°), the keys a fifth apart 30° apart`,
     p5.length === 24 && near(cKey.phase, -51.3, 0.1) && near(W.apart(p5.find((p) => p.name === "G").phase, cKey.phase), 30, 1e-6));
  is("f5: a minor key and the major a tone below it are read together (F♯m and E, within the 5° tolerance)",
     W.apart(fsm.phase, e.phase) < 5 && W.reading(th, 5, p5, e.phase).names.sort().join() === "E,F♯m" && W.ring(p5, 5).length === 12);
  is("f3: 24 triads and 4 augmented ones; C, E and A♭ major share a phase, A minor sits beside it",
     p3.length === 28 && W.nearest(p3, W.coefficient(W.weightsOf([0, 4, 7]), 3).phase).names.sort().join() === "A♭,C,E" &&
     W.ring(p3).length === 12);
  is("f4: the three diminished sevenths, one name each, and the twelve dominant sevenths",
     p4.filter((p) => p.name.startsWith("°7")).length === 3 && p4.length === 15 &&
     W.nearest(p4, W.coefficient(W.weightsOf([11, 2, 5, 8]), 4).phase).names.join() === "°7 D F A♭ B");

  // ── segments and the triangle ──
  const seg = W.segment(TOUR.notes, th, "beats");
  is(`the tour: 40 beats, 40 segments of a beat (${seg.n})`, seg.n === 40 && seg.unit === 1);
  is("every note's time is in the segments: 4 voices × 40 beats", near(seg.w.flat().reduce((a, b) => a + b, 0), 160));
  const sc = W.wavescape(seg, 5);
  is("n(n+1)/2 cells: 40 rows, the bottom one 40, the apex one", sc.length === 40 && sc[0].length === 40 && sc[39].length === 1 &&
     sc.reduce((a, r) => a + r.length, 0) === 820);
  const all = W.coefficient(seg.w.reduce((a, w) => a.map((x, j) => x + w[j])), 5);
  is("the apex is the whole piece's coefficient (prefix sums add up)", near(sc[39][0].mag, all.mag) && near(sc[39][0].phase, all.phase));
  const cad = [0, 1, 2, 3, 4].map((j) => W.reading(th, 5, p5, sc[7][8 * j].phase).names.join(" / "));
  notes.push("the tour's cadences on f5 (8 beats each): " + cad.join(" | "));
  is("each cadence of the tour, read on f5, includes its key: " + TOUR.keys.join(" | "), cad.every((c, j) => c.split(" / ").includes(TOUR.keys[j])));
  is("the tour's apex: C, its key", W.reading(th, 5, p5, sc[39][0].phase).names.includes("C"));
  const long = W.segment(Array.from({ length: 100 }, (_, i) => ({ t: i, dur: 1, midi: 60 + (i % 12) })), th, "beats");
  is(`100 beats with :max 64: segments of 2 beats, 50 of them (${long.n} of ${long.unit})`, long.unit === 2 && long.n === 50);
  const ons = W.segment([{ t: 0, dur: 3, midi: 60 }, { t: 1.5, dur: 0.5, midi: 64 }], { ...th, weight: "onsets" }, "beats");
  is("weight by onsets: 1 where a note begins, nothing where it is held", ons.w[0][0] === 1 && ons.w[1][4] === 1 && ons.w[2].every((x) => x === 0));

  // ── the chromatic piece ──
  const cs = W.segment(CHROMATIC.notes, th, "beats"), s4 = W.wavescape(cs, 4), s3 = W.wavescape(cs, 3);
  is("the diminished sevenths (beats 4–12) are wholly octatonic on f4 (each 1.0)", [4, 5, 6, 7, 8, 9, 10, 11].every((i) => near(s4[0][i].mag, 1, 1e-9)));
  is("the augmented triads (beats 12–18) are wholly triadic on f3", [12, 13, 14, 15, 16, 17].every((i) => near(s3[0][i].mag, 1, 1e-9)));
  is("C+ and B+ (= E♭+) read apart on f3", W.nearest(p3, s3[0][12].phase).names.includes("C+") && W.nearest(p3, s3[0][14].phase).names.includes("E♭+"));

  // ── Bach ──
  const phrases = JSON.parse(await readText(new URL("../../_shared/chorales/phrases.json", import.meta.url))).phrases;
  const nm = (t) => t.replace("#", "♯").replace(/([A-G])b/, "$1♭");
  let right = 0, total = 0;
  const wrong = [];
  for (const n of [...new Set(phrases.map((p) => p.chorale))]) {
    const c = W.chorale(phrases, n);
    if (!["major", "minor"].includes(c.key.mode)) continue;
    const s = W.segment(c.notes, th, "beats"), apex = W.wavescape(s, 5)[s.n - 1][0], names = W.reading(th, 5, p5, apex.phase).names;
    total++;
    if (names.includes(nm(c.key.tonic) + (c.key.mode === "minor" ? "m" : ""))) right++; else wrong.push(`${n} ${c.key.tonic} ${c.key.mode}: ${names.join(" / ")}`);
  }
  notes.push(`the chorales whose whole (the apex, f5) reads the key the edition gives: ${right} / ${total}; not: ${wrong.slice(0, 8).join("; ")}${wrong.length > 8 ? " …" : ""}`);
  is(`the apex of the chorales, on f5, reads the key the edition gives in at least 80% (${right} / ${total})`, right / total >= 0.8);
  const c1 = W.chorale(phrases, 1);
  is("Chorale 1 (BWV 269, G major): its notes one phrase after another, the apex reads G",
     c1.bwv === "BWV 269" && W.reading(th, 5, p5, W.wavescape(W.segment(c1.notes, th, "beats"), 5).at(-1)[0].phase).names.includes("G"));

  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  console.log(results.map(([w, ok]) => (ok ? "  ok   " : "  FAIL ") + w).join("\n"));
  console.log(notes.map((s) => "  · " + s).join("\n"));
  console.log(`\n${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}
