// SPDX-License-Identifier: MPL-2.0
// Study 81 · Exercises: the tests of the kernel (exercise.mjs, rubric.mjs, mic.mjs), and every exercise's own tests
// (exercises/*.edn, :tests). In the browser (tests/kernel.html) and in Node:
//   node -e 'import("./studies/81-exercises/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import * as E from "../kairotic/exercise.mjs";
import * as R from "../kairotic/rubric.mjs";
import * as M from "../kairotic/mic.mjs";

const here = (p) => new URL(p, import.meta.url);
/** The exercises of the study (a new file goes here too). */
export const EXERCISES = ["sight-chorale-old-clefs", "sight-clarinet-soprano"];

export async function run() {
  const results = [], notes = [];
  const is = (what, ok) => results.push([what, !!ok]);
  const instruments = readEdn(await readText(here("../instruments.edn")));
  const corpus = JSON.parse(await readText(here("../../_shared/chorales/phrases.json")));
  const exs = {};
  for (const f of EXERCISES) exs[f] = readEdn(await readText(here(`../exercises/${f}.edn`)));
  const old = exs["sight-chorale-old-clefs"], cl = exs["sight-clarinet-soprano"];

  // ── names, intervals, clefs ──
  is("intervals: M2 up, a 5th down, an octave", E.transpose("Bb3", "M2") === "C4" && E.transpose("F#4", "M2") === "G#4" && E.transpose("C4", "-P5") === "F3" && E.transpose("E4", "-P8") === "E3");
  is("spelled by the interval, not the keyboard: B up a minor 2nd is C, E up an augmented 4th is A#", E.transpose("B3", "m2") === "C4" && E.transpose("E4", "A4") === "A#4");
  is("a pitch class moves too (a key's tonic): Eb up M2 is F", E.transpose("Eb", "M2") === "F");
  let threw = false; try { E.interval("M5"); } catch (e) { threw = true; }
  is("an interval that is not one is an error", threw);
  is("the treble clef: E4 on the bottom line, F5 on the top; the bass clef: G2 bottom, A3 top", E.staffPos("E4", "G") === 0 && E.staffPos("F5", "G") === 8 && E.staffPos("G2", "F") === 0 && E.staffPos("A3", "F") === 8);
  is("C clefs: middle C on the 1st line (soprano), the 3rd (alto), the 4th (tenor)", E.staffPos("C4", "C1") === 0 && E.staffPos("C4", "C3") === 4 && E.staffPos("C4", "C4") === 6);
  is("ledger lines: A5 in the treble one, C4 one, C6 two; G5 in the soprano clef one", E.ledgers("A5", "G") === 1 && E.ledgers("C4", "G") === 1 && E.ledgers("C6", "G") === 2 && E.ledgers("G5", "C1") === 1 && E.ledgers("D5", "C1") === 0);
  is("a treble clef an octave down (G8): E3 on its bottom line", E.staffPos("E3", "G8") === 0);

  // ── reading and checking an exercise ──
  for (const [f, ex] of Object.entries(exs)) is(`${f}.edn: no problems`, E.problems(ex, instruments).length === 0);
  const broken = { ...cl, instrument: "kazoo", mood: "happy", show: { voices: ["soprano"], clefs: ["C9"] },
                   tests: { performances: { a: { speed: 2 } }, expect: [["a", ">", "b"], ["a", "loudness", ">", 1]] } };
  const ps = E.problems(broken, instruments);
  is("problems said: an unknown key, no such instrument, a bad clef, a recipe's unknown key, a performance not made, an expectation not understood",
     ["unknown key :mood", "no instrument :kazoo", "a clef \"C9\"", "unknown :speed", "no performance :b", "[:a :loudness :> 1]"].every((s) => ps.some((p) => p.includes(s))));
  const twoLines = E.problems({ ...cl, answer: { play: ["soprano", "alto"] } }, instruments);
  is("a melodic instrument asked to play two voices is told it plays one line", twoLines.some((p) => p.includes("plays one line")));

  // ── the material ──
  const m1 = E.material(old, 7, corpus, instruments), m1b = E.material(old, 7, corpus, instruments), m2 = E.material(old, 8, corpus, instruments);
  is("the same seed, the same chorale; another seed, another draw", JSON.stringify(m1) === JSON.stringify(m1b) && JSON.stringify(m1.phrases) !== JSON.stringify(m2.phrases));
  is(`two consecutive phrases of one chorale (${m1.phrases.join(", ")})`, m1.phrases.length === 2 && m1.phrases[0].split("-")[0] === m1.phrases[1].split("-")[0] && +m1.phrases[1].split("-")[1] === +m1.phrases[0].split("-")[1] + 1);
  is("the second phrase's first strong beat on a downbeat", ((m1.phraseStarts[1] + corpus.phrases.find((p) => p.id === m1.phrases[1]).strong.indexOf(true) - m1.pickup) % m1.quartersPerBar) === 0);
  const mei = E.meiOf(old, m1, instruments);
  is("shown in the old clefs: C1, C3, C4 and F4", /clef.shape="C" clef.line="1"[\s\S]*clef.shape="C" clef.line="3"[\s\S]*clef.shape="C" clef.line="4"[\s\S]*clef.shape="F" clef.line="4"/.test(mei));
  is("in 4/4, its key signature, the pickup as measure 0 when there is one", /meter.count="4" meter.unit="4"/.test(mei) && new RegExp(`key.sig="${Math.abs(E.fifths(m1.key)) ? Math.abs(E.fifths(m1.key)) + (E.fifths(m1.key) > 0 ? "s" : "f") : 0}"`).test(mei) && (m1.pickup ? /<measure n="0"/.test(mei) : true));
  const c1 = E.material(cl, 5, corpus, instruments);
  is(`the clarinet reads a major 2nd above what sounds (${c1.key.tonic} ${c1.key.mode} → ${c1.written.tonic})`, E.transpose(c1.key.tonic, "M2") === c1.written.tonic &&
     c1.voices.soprano.every((n) => E.midiOf(n.written) === n.midi + 2));
  is("…and is heard at the pitch that sounds", E.expected(cl, c1).every((e, i) => e.midi === c1.voices.soprano[i].midi));
  const ev = E.expected(old, m1);
  is("expected: four voices; the frame is the outer voices on the beats", ev.some((e) => e.voice === "alto") && ev.filter((e) => e.structural).every((e) => ["soprano", "bass"].includes(e.voice) && Number.isInteger(e.beat)) &&
     ev.some((e) => ["soprano", "bass"].includes(e.voice) && !Number.isInteger(e.beat) ? !e.structural : false) === ev.some((e) => ["soprano", "bass"].includes(e.voice) && !Number.isInteger(e.beat)));
  const a = E.answers(old, m1), ch = E.choices(old, m1, 7);
  is(`the answers: ${a.key}, ${a.meter}, ${a.cadence}; each among the choices`, ch.key.includes(a.key) && ch.meter.includes(a.meter) && (!a.cadence || ch.cadence.includes(a.cadence)) && new Set(ch.key).size === ch.key.length);

  // ── the judge ──
  const o = { tempo: 60, quartersPerBar: m1.quartersPerBar, pickup: m1.pickup }, J = (p, extra = {}) => R.judge(ev, p, { ...o, rubric: old.rubric, ...extra });
  const clean = R.perform(ev, {}, o);
  is("every note where it is written: 1 everywhere", J(clean).total === 1 && J(clean).stops === 0);
  is("nothing played: no pulse, nothing found", J([]).total === 0);
  const cev = E.expected(cl, c1), co = { tempo: 72, quartersPerBar: c1.quartersPerBar, pickup: c1.pickup };
  const low = R.judge(cev, R.perform(cev, {}, co).map((n) => ({ ...n, midi: n.midi - 12 })), { ...co, rubric: cl.rubric });
  is("a line played an octave low (a microphone's error): half of each note found, the pulse whole", low.structural === 0.5 && low.surface === 0.5 && low.pulse > 0.99);
  const one = R.perform(ev, { stops: 1, beats: 2 }, { ...o, seed: 3 }), j1 = J(one);
  is(`one stop of two beats: counted (${j1.stops}, ${j1.stopBeats} beats), nothing lost but the pulse`, j1.stops === 1 && Math.abs(j1.stopBeats - 2) < 0.05 && j1.structural === 1 && j1.surface === 1);
  is("a stop costs more where the rubric says so (:stop-cost)", J(one, { rubric: { ...old.rubric, "stop-cost": 0.2 } }).pulse < j1.pulse);
  const slow = J(R.perform(ev, { tempo: 0.8 }, o));
  is(`a steady slower tempo is followed, not a stop (kept ${slow.tempo} of the tempo asked)`, slow.stops === 0 && slow.total > 0.95 && Math.abs(slow.tempo - 0.8) < 0.05);
  const half = J(clean.filter((n) => n.t < clean[clean.length - 1].t / 2));
  is(`given up halfway: the rest lost to the pulse too (${half.pulse})`, half.pulse < 0.6 && half.stops === 1);
  const skip = J(R.perform(ev, { "skip-bars": 1 }, o));
  is(`a bar skipped: a jump, not a stop; its notes missed (${skip.missed} moments)`, skip.stops === 0 && skip.missed > 0 && skip.structural < 1 && skip.pulse > 0.95);
  is("the bars: every note expected in one, found in a clean reading", J(clean).bars.reduce((s, b) => s + b.of, 0) === ev.length && J(clean).bars.every((b) => b.found === b.of));
  const used = new Set(ev.map((e) => e.midi % 12)), pc = [...Array(12).keys()].find((k) => !used.has(k));
  const extra = [...clean, { t: clean[3].t + 0.01, midi: 36 + pc }];
  is("a note in none of the voices sounding is wrong, in its bar", J(extra).wrong === 1 && J(extra).bars.some((b) => b.wrong === 1) && J(extra).surface < 1);
  const restruck = [...clean]; const h = ev.find((e) => e.dur >= 2);
  if (h) restruck.push({ t: clean[0].t + (h.beat + 1) * 1, midi: h.midi });
  is("a held note struck again is not wrong", !h || J(restruck).wrong === 0);

  // ── each exercise's own tests ──
  for (const [f, ex] of Object.entries(exs)) {
    const r = R.runTests(ex, corpus, instruments, E);
    for (const [w, ok] of r.results) is(`${f}: ${w}`, ok);
    notes.push(`${f}, means over ${r.seeds} seeds: ` + Object.entries(r.means).map(([k, v]) => `${k} ${v.total}`).join(" · "));
  }

  // ── the microphone ──
  const sr = 22050, line = [[0.2, 60], [0.7, 64], [1.2, 67], [1.7, 67], [2.2, 72]], sig = new Float32Array(Math.round(2.9 * sr));
  for (const [t0, m] of line) {
    const f = 440 * Math.pow(2, (m - 69) / 12), a = Math.round(t0 * sr), b = Math.round((t0 + 0.42) * sr);
    for (let i = a; i < b; i++) { const ph = ((i - a) * f) / sr; let s = 0; for (let k = 1; k <= 6; k++) s += Math.sin(2 * Math.PI * k * ph) / k; sig[i] += 0.2 * s * Math.min(1, (i - a) / 200, (b - i) / 400); }
  }
  const heard = M.hear(sig, sr, { n: 1024, hop: 256 });
  is(`a line heard: ${heard.map((n) => n.midi).join(" ")}, struck again where it is (the two G4s)`, heard.map((n) => n.midi).join() === line.map((x) => x[1]).join());
  is(`…each where it began (within 60 ms: ${heard.map((n, i) => Math.round((n.t - line[i][0]) * 1000)).join(", ")} ms)`, heard.length === line.length && heard.every((n, i) => Math.abs(n.t - line[i][0]) < 0.06));
  const yy = M.yin(sig.subarray(Math.round(0.8 * sr), Math.round(0.8 * sr) + 1024), sr);
  is(`YIN on E4: ${yy && yy.hz.toFixed(1)} Hz`, yy && Math.abs(M.midiOfHz(yy.hz) - 64) < 0.1);
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  console.log(results.map(([w, ok]) => (ok ? "  ok   " : "  FAIL ") + w).join("\n"));
  console.log(notes.map((s) => "  · " + s).join("\n"));
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}
