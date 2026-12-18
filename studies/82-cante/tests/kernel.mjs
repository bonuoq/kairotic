// SPDX-License-Identifier: MPL-2.0
// Study 82 · cante: the card's tests, on the three cantes made in cantes.mjs. In the browser (tests/kernel.html) and
// in Node:
//   node -e 'import("./studies/82-cante/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import * as K from "../kairotic/card.mjs";
import { SOLEA, ALEGRIAS, SHORT, CANTES } from "./cantes.mjs";
import * as Li from "../kairotic/listen.mjs";

const J = (x) => JSON.stringify(x);
const near = (x, y, tol) => x !== null && Math.abs(x - y) <= tol;

export async function run() {
  const results = [], notes = [];
  const is = (what, ok) => results.push([what, !!ok]);
  const cfg = readEdn(await readText(new URL("../cante.edn", import.meta.url)));
  is("cante.edn read: lines cut at 1.5 s, the final in its longest octave, the degrees from 1 to 7, the full close 4 b3 b2 1",
     cfg.line.rest === 1.5 && cfg.final.octave === "longest" && cfg.degrees.length === 12 && cfg.degrees[1] === "b2" && J(cfg.cadence.full) === "[5,3,1,0]");

  // ── the pieces ──
  is("Hz to MIDI: 440 is 69, 329.63 is 64", K.hzToMidi(440) === 69 && near(K.hzToMidi(329.63), 64, 0.001));
  is("turns: a line that goes up and down three times by 60 cents turns 5 times; by 20 cents, never",
     K.turns([0, 60, 0, 60, 0, 60, 0], 30) === 5 && K.turns([0, 20, 0, 20, 0], 30) === 0);
  is("turns: nulls (no voice) are passed over", K.turns([0, null, 60, null, 0], 30) === 1);
  const sh = K.shares([{ on: 0, dur: 1, midi: 64 }, { on: 1, dur: 3, midi: 65 }], 64);
  is("shares: how long each height above the final sounds", sh[0] === 0.25 && sh[1] === 0.75);
  is("a close b2 → 1, and the full 4 b3 b2 1 (repeated notes are one pitch)",
     J(K.closeOf([69, 67, 67, 65, 64].map((midi) => ({ midi })), 64, cfg)) === '{"b21":true,"full":true}' &&
     J(K.closeOf([71, 65, 64].map((midi) => ({ midi })), 64, cfg)) === '{"b21":true,"full":false}' &&
     J(K.closeOf([66, 64].map((midi) => ({ midi })), 64, cfg)) === '{"b21":false,"full":false}');

  // ── the three cantes ──
  const [a, b, c] = CANTES.map((x) => K.card(x, cfg));
  for (const k of [a, b, c]) notes.push(K.edn(k));

  is(`A: four lines, the stray fragment joined to the third (${a.lines})`, a.lines === 4);
  is(`A: the final is E4 (${a.final.name} ${a.final.midi})`, a.final.midi === 64 && a.final.name === "E");
  is(`A: lines end on A, B, G, E: 5 7 3 0 above the final (${a.endings.join(" ")})`, J(a.endings) === "[5,7,3,0]");
  is(`A: the mode of E, with both thirds (${a.mode.name}, ${a.mode.thirds.join(" ")})`,
     a.mode.name === "mi" && a.mode.both && J(a.mode.thirds) === '["b3","3"]');
  is("A: the last line closes b2 → 1, by the full 4 b3 b2 1; it is the only one", a.closes.last.b21 && a.closes.last.full && a.closes["b2-1"] === 1);
  is(`A: range from the final to an octave less a whole tone: 0 to 8 (${a.range.low}–${a.range.high})`, a.range.low === 0 && a.range.high === 8);
  is(`A: parlando-rubato (${a.rhythm.kind}; ${a.rhythm["pulse-share"]} of the gaps fit, beats vary ${a.rhythm["beat-cv"]})`, a.rhythm.kind === "parlando");
  is(`A: sung 20 cents sharp (${a.voice.tuning})`, near(a.voice.tuning, 20, 3));
  is(`A: the major third 30 cents low, the b2 25 high, the final in tune (${a.voice.intonation["3"].cents}, ${a.voice.intonation.b2.cents}, ${a.voice.intonation["1"].cents})`,
     near(a.voice.intonation["3"].cents, -30, 4) && near(a.voice.intonation.b2.cents, 25, 4) && near(a.voice.intonation["1"].cents, 0, 4));
  is(`A: no note more than 50 cents from what is written, once the tuning is taken out (${a.voice["off-50"]})`, a.voice["off-50"] === 0);
  is(`A: the vibrato (5.5 a second) turns about 11 times a second (${a.voice["turns-per-s"]}), spread over the note (${a.voice.spread} cents)`,
     a.voice["turns-per-s"] >= 9 && a.voice["turns-per-s"] <= 12 && a.voice.spread > 30);
  is(`A: the melismas after each line are voice no note covers (${a.voice.uncovered})`, a.voice.uncovered > 0.03);

  is(`B: final A4, lines ending 7 4 2 0 (${b.final.name} ${b.endings.join(" ")})`, b.final.name === "A" && J(b.endings) === "[7,4,2,0]");
  is(`B: major, only the major third (${b.mode.name}, ${b.mode.thirds.join(" ")})`, b.mode.name === "major" && !b.mode.both && J(b.mode.thirds) === '["3"]');
  is("B: the last line closes 2 → 1, not b2 → 1", !b.closes.last.b21 && b.closes["b2-1"] === 0);
  is(`B: tempo giusto, a pulse of 0.4 s (${b.rhythm.kind}, ${b.rhythm.pulse}, ${b.rhythm["pulse-share"]} fit, beats vary ${b.rhythm["beat-cv"]})`,
     b.rhythm.kind === "giusto" && near(b.rhythm.pulse, 0.4, 0.01) && b.rhythm["pulse-share"] === 1);
  is(`B: in tune, still, nothing left out but a frame at the edges (${b.voice.tuning}, ${b.voice["turns-per-s"]} turns/s, ${b.voice.spread} cents, ${b.voice.uncovered})`,
     near(b.voice.tuning, 0, 2) && b.voice["turns-per-s"] === 0 && b.voice.spread < 5 && b.voice.uncovered < 0.02);

  is(`C: final D, the mode of E over it with only the minor third (${c.final.name}, ${c.mode.name}, ${c.mode.thirds.join(" ")})`,
     c.final.name === "D" && c.mode.name === "mi" && J(c.mode.thirds) === '["b3"]' && !c.mode.both);
  is("C: the last line closes b2 → 1 but not by the full 4 b3 b2 1", c.closes.last.b21 && !c.closes.last.full);
  is(`C: too few gaps to tell its rhythm (${c.rhythm.gaps})`, c.rhythm.kind === null);

  // ── the thirds ──
  const b3s = a.voice.thirds.filter((x) => x < 350), m3s = a.voice.thirds.filter((x) => x >= 350);
  is(`A: its thirds where they are sung: b3 at 300, the major third 30 cents low at 370 (${K.median(b3s)}, ${K.median(m3s)})`,
     near(K.median(b3s), 300, 4) && near(K.median(m3s), 370, 4) && b3s.length === 4 && m3s.length === 3);
  const normal = (rand, m, s) => m + s * Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand());
  let seed = 11; const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const twoThirds = [...Array.from({ length: 200 }, () => normal(rand, 320, 30)), ...Array.from({ length: 100 }, () => normal(rand, 400, 30))];
  const oneThird = Array.from({ length: 300 }, () => normal(rand, 350, 40));
  const t2 = K.thirdsOf([{ voice: { thirds: twoThirds } }], cfg), t1 = K.thirdsOf([{ voice: { thirds: oneThird } }], cfg);
  is(`two thirds sung (320 and 400, 2:1): two curves fit better, near 320 and 400, weights 2:1 (${J(t2.two.mu)}, ${J(t2.two.w)})`,
     t2.fits === 2 && near(t2.two.mu[0], 320, 10) && near(t2.two.mu[1], 400, 10) && near(t2.two.w[0], 0.67, 0.08));
  is(`one neutral third (350): one curve fits better (BIC ${t1.one.bic} against ${t1.two.bic})`, t1.fits === 1 && near(t1.one.mu[0], 350, 8));
  is("the thirds counted in bins of 10 cents from 200 to 500", Object.keys(t2.bins).length === 30 && Object.values(t2.bins).reduce((x, y) => x + y, 0) === t2.n);

  // ── the experts' styles, after the blind filing ──
  const xml = `<document><track id="1"><meta><artist>A</artist><title>T</title><style>Bulerías de Jerez</style></meta></track>
    <track id="2"><meta><style>Siguiriyas de Cádiz</style></meta></track><track id="12"><meta><style>Soleá</style></meta></track></document>`;
  const meta = K.readMeta(xml);
  is("cante2midi_meta.xml read: three tracks with their styles", meta.length === 3 && meta[0].style === "Bulerías de Jerez" && meta[2].id === 12);
  is("a style's family, accents and case aside: Bulerías → buleria, Siguiriyas de Cádiz → seguiriya, Soleá → solea, a waltz → none",
     K.familyOf("Bulerías de Jerez", cfg) === "buleria" && K.familyOf("Siguiriyas de Cádiz", cfg) === "seguiriya" &&
     K.familyOf("Soleá", cfg) === "solea" && K.familyOf("Vals", cfg) === null && K.familyOf("Cantes del piyayo (Tango de Málaga)", cfg) === "tientos-tangos");
  const styled = K.withStyles([{ ...a, id: "cante2midi/01_X" }, { ...b, id: "cante2midi/02_Y" }, { ...c, id: "cante2midi/12_Z" }, { ...c, id: "cante2midi/07_W" }], meta, cfg);
  is("each card matched to its track by the number its id starts with; one with no track has no family",
     J(styled.map((x) => x.family)) === '["buleria","seguiriya","solea",null]');
  const fam = K.byFamily(styled, cfg);
  is("the cards of each family together: their modes, and their thirds split at 360 cents",
     fam.buleria.cantes === 1 && fam.buleria.modes.mi === 1 && fam.buleria.thirds.b3.n === 4 && fam.buleria.thirds["3"].n === 3 && near(fam.buleria.thirds.gap, 70, 4));
  const F = (fs) => fs.map((family) => ({ family }));
  const grouped = K.neighbours(F(["x", "x", "x", "y", "y", "y", "z", "z", "z"]), 2000), mixed = K.neighbours(F(["x", "y", "z", "x", "y", "z", "x", "y", "z"]), 2000);
  is(`families kept together by the order: 6 of 8 neighbours share one, few random orders do as well (p ${grouped.p}); interleaved: 0, p 1`,
     grouped.same === 6 && grouped.p < 0.01 && mixed.same === 0 && mixed.p === 1);
  is("cards with no family are left out of the neighbours", K.neighbours(F(["x", null, "x"]), 100).same === 1);

  // ── the file ──
  const desc = K.fileOrder([a, b, c], cfg).map((k) => k.id[5]).join("");
  const asc = K.fileOrder([a, b, c], { ...cfg, file: { ...cfg.file, order: "ascending" } }).map((k) => k.id[5]).join("");
  is(`filed by the height of the line endings, higher first: B (7…) A (5…) C (3…) (${desc}); lower first: C A B (${asc})`, desc === "BAC" && asc === "CAB");
  const all = K.together([a, b, c], cfg);
  notes.push(K.edn(all));
  is("together: two in the mode of E and one major; one with both thirds; one giusto, one parlando, one untold",
     all.modes.mi === 2 && all.modes.major === 1 && all["both-thirds"] === 1 && all.rhythm.giusto === 1 && all.rhythm.parlando === 1 && all.rhythm.null === 1);
  is("together: the major third sung low over all the cantes that sing it", all.intonation["3"].cents < -5);

  // ── the file is EDN, and the thresholds come from cante.edn ──
  const back = readEdn(K.edn(a));
  is("a card as EDN, read back", back.lines === 4 && back.mode.name === "mi" && back.voice.intonation["3"].cents === a.voice.intonation["3"].cents);
  const wide = K.card(SOLEA, { ...cfg, line: { ...cfg.line, rest: 5 } });
  is(`lines cut only at silences of 5 s: A is one line (${wide.lines})`, wide.lines === 1);
  const strict = K.card(ALEGRIAS, { ...cfg, rhythm: { ...cfg.rhythm, "giusto-cv": 0.001 } });
  is("a giusto that asks for beats varying less than 0.1 %: B is parlando", strict.rhythm.kind === "parlando");
  const low = { id: "made/low-end", truth: [[0, 3, 64], [3.2, 1, 67], [4.4, 1, 65], [5.6, 0.8, 52]] };
  is("the final in the octave where its pitch class sounds longest: E4, though the cante ends on E3",
     K.card(low, cfg).final.midi === 64 && K.card(low, cfg).range.low === -12);
  is("with :octave :last, the last note's own: E3", K.card(low, { ...cfg, final: { octave: "last" } }).final.midi === 52);
  // a voice that ends on a short b2 (F over E) after a long final, as it does when the guitar closes
  const open = { id: "cante2midi/10_open", truth: [[0, 1, 67], [1.1, 0.5, 65], [1.7, 2, 64], [5.5, 0.5, 67], [6.1, 0.4, 66], [6.6, 2, 64],
                                                [10.5, 0.5, 67], [11.1, 0.4, 66], [11.6, 2.2, 64], [13.9, 0.2, 65]] };
  // read with no ear: cante.edn's own :fix (cante 10 among them) is left out, so the readings are what is tested
  const noEar = { ...cfg, final: { ...cfg.final, fix: {} } }, oc = (cf) => K.card(open, cf).final;
  is(`the final read four ways: last note F, last long note E, most line endings E, longest E (${J(oc(noEar).candidates)})`,
     J(oc(noEar).candidates) === '{"last":"F","long":"E","ending":"E","held":"E"}' && !oc(noEar).agree && oc(noEar).name === "F" && oc(noEar).from === "last");
  is("the final from the last long note: E", oc({ ...cfg, final: { ...noEar.final, from: "long" } }).name === "E");
  is("the final fixed by ear for cante 10: A, in the octave nearest the last note", (() => {
    const f = oc({ ...cfg, final: { ...cfg.final, fix: { "10": "A" } } }); return f.name === "A" && f.from === "fix" && f.midi === 69; })());
  is("cante.edn fixes by ear the 8 cantes whose readings disagree; a cante numbered 01 finds its fix under \"1\" (C)", (() => {
    const f = K.card({ ...open, id: "cante2midi/01_open" }, cfg).final;
    return Object.keys(cfg.final.fix).length === 8 && f.from === "fix" && f.name === "C"; })());
  is(`A's final read by its last note, its last long note and its line endings: E (${J(a.final.candidates)})`,
     a.final.candidates.last === "E" && a.final.candidates.long === "E" && a.final.candidates.ending === "E");
  // ── listening ──
  const steps = Li.voiceSteps([0, 0.01, [0, 0, 220, 220, 220, 0, 330, 330]], 0, 1);
  is("the voice as steps: silence, 220 Hz held, silence, 330 Hz (one step each time it changes)",
     J(steps.map(([, f]) => f)) === "[null,220,null,330]" && near(steps[1][0], 0.02, 1e-9));
  is("the voice from a later time: steps counted from there", near(Li.voiceSteps([0, 0.01, [0, 0, 220, 220, 220, 0, 330, 330]], 0.03, 1)[0][0], 0, 1e-9));
  const ev = Li.noteEvents([[0, 1, 69], [1.5, 1, 72], [3, 1, 64]], 1.8, 3.5);
  is("the written notes from 1.8 s to 3.5 s: the one under way starts at 0, the last is cut at the end",
     ev.length === 2 && ev[0][0] === 0 && near(ev[0][1], 0.7, 1e-9) && near(ev[1][0], 1.2, 1e-9) && near(ev[1][1], 0.5, 1e-9) && ev[0][2] === Li.hz(72));
  const dr = Li.drone("E", [[0, 1, 64], [1, 1, 67]]);
  is("the drone on E: the E under the lowest note (E4 → E3) and its fifth", dr.midi === 52 && near(dr.fifth, Li.hz(59), 1e-9));
  is("the drone on A under a cante whose lowest note is C4: A3", Li.drone("A", [[0, 1, 60]]).midi === 57);
  is("listening starts 25 s before the end, or at the first note", Li.endStart([[2, 1, 60], [40, 5, 62]]) === 20 && Li.endStart([[2, 1, 60], [10, 5, 62]]) === 2);
  is("without its f0, a cante still has its card, with no voice", !K.card({ ...SHORT, f0: null }, cfg).voice);
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  console.log(results.map(([w, ok]) => (ok ? "  ok   " : "  FAIL ") + w).join("\n"));
  console.log(`\n${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}
