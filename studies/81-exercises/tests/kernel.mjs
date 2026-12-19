// SPDX-License-Identifier: MPL-2.0
// Study 81 · Exercises: the tests of the kernel (exercise.mjs, rubric.mjs, mic.mjs), and every exercise's own tests
// (exercises/*.edn, :tests). In the browser (tests/kernel.html) and in Node:
//   node -e 'import("./studies/81-exercises/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import * as E from "../kairotic/exercise.mjs";
import * as R from "../kairotic/rubric.mjs";
import * as M from "../kairotic/mic.mjs";
import * as C from "../kairotic/chords.mjs";
import * as L from "../../_shared/live.mjs";

const here = (p) => new URL(p, import.meta.url);
/** The exercises of the study (a new file goes here too). */
export const EXERCISES = ["sight-chorale-old-clefs", "sight-clarinet-soprano", "keyboard-chord-symbols", "transpose-second"];

export async function run() {
  const results = [], notes = [];
  const is = (what, ok) => results.push([what, !!ok]);
  const instruments = readEdn(await readText(here("../instruments.edn")));
  const levels = readEdn(await readText(here("../levels.edn")));
  const corpus = JSON.parse(await readText(here("../../_shared/chorales/phrases.json")));
  const exs = {};
  for (const f of EXERCISES) exs[f] = E.withLevel(readEdn(await readText(here(`../exercises/${f}.edn`))), levels);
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

  // ── gestures: the instrument answers too (#650, idea 9) ──
  {
    const gs = E.gestures(old, instruments), g = (m) => (E.gestureOf(gs, m) || {}).event || null;
    is("a piano's gestures: the soft pedal down is again, a key below C1 is stop; a key of the chorale, the pedal up, the sustain pedal are none",
       g({ cc: 67, value: 127 }) === "user/again" && g({ note: 21, velocity: 80 }) === "user/stop" && g({ note: 60, velocity: 80 }) === null &&
       g({ cc: 67, value: 0 }) === null && g({ cc: 64, value: 127 }) === null);
    is("the computer's keys always: Esc stop, ⌫ again (a clarinet too, which has no gestures of its own)",
       E.gestureOf(E.gestures(cl, instruments), { key: "Escape" }).event === "user/stop" && E.gestureOf(E.gestures(cl, instruments), { key: "Backspace" }).event === "user/again" &&
       E.gestures(cl, instruments).length === 2);
    const own = { ...old, gestures: [{ when: { note: [">", 100] }, event: "user/again", why: "a key above E7" }] };
    is("an exercise's own :gestures replace its instrument's", E.gestureOf(E.gestures(own, instruments), { note: 105, velocity: 9 }).event === "user/again" &&
       E.gestureOf(E.gestures(own, instruments), { cc: 67, value: 127 }) === null && E.problems(own, instruments).length === 0);
    const bad = E.problems({ ...old, gestures: [{ when: { pitch: 3 }, event: "user/jump" }, { event: "user/stop" }] }, instruments);
    is("a gesture testing what does not come in, an event that is not one, a gesture without :when: said",
       bad.some((p) => p.includes("tests :pitch")) && bad.some((p) => p.includes(":event is")) && bad.some((p) => p.includes("needs a :when")));
  }

  // ── the premises as a view of the exercise (live values, #650) ──
  for (const [f, ex] of Object.entries(exs)) {
    const pp = E.premisesProblems(ex);
    is(`${f}.edn: its premises name only what it has, and write no number of their own${pp.loose.length ? " (loose: " + pp.loose.join(" ") + ")" : ""}`, !pp.problems.length && !pp.loose.length);
  }
  const tsx = exs["transpose-second"], tsText = E.premisesText(tsx);
  is("the premises filled from the exercise: its tempos, its threshold, its note value and interval in words",
     ["crotchet = 60", "crotchet = 54", "crotchet = 46", "under 0.6", "a major 2nd higher", "shorter than a quaver", "up to two sharps", "30 seconds"].every((x) => tsText.includes(x)) && !tsText.includes("{["));
  is("a hole the exercise does not have, and a format not known, are problems; a number in the prose is loose (an ordinal is not)",
     E.premisesProblems({ ...tsx, premises: "at {[:phases 9 :tempo]}, a {[:material :shortest] :colour}, 3 times, the 5th year" }).problems.length === 2 &&
     E.premisesProblems({ ...tsx, premises: "3 times, the 5th year, 2nd and 1st" }).loose.join() === "3");
  is("formats: note values, numbers as words, intervals", E.FORMATS.note(0.25) === "semiquaver" && E.FORMATS.words(3) === "three" && E.FORMATS.interval("-m3") === "a minor 3rd down");
  const src = await readText(here("../exercises/transpose-second.edn"));
  const thr = ["phases", 2, "on", 0, "when", "total", 1];
  is("a value found where the file writes it: the second play phase's tempo, the branch's threshold", L.spanAt(src, ["phases", 2, "tempo"]).text === "54" && L.spanAt(src, thr).text === "0.6");
  const moved = L.setAt(src, thr, L.nudge("0.6", -1, { fine: true }));
  is("written anew in place: everything else (comments, layout) as it was, and the exercise reads the new value",
     moved.length === src.length + 1 && moved.replace("0.55", "0.6") === src && readEdn(moved).phases[2].on[0].when.total[1] === 0.55);
  is("which number is under a place in the text, and its path", JSON.stringify(L.numberAt(src, src.indexOf(":tempo 46") + 8).path) === JSON.stringify(["phases", 3, "tempo"]) && L.numberAt(src, src.indexOf(":premises")) === null);
  is("nudged by its last digit (finer with a decimal), never below 0", L.nudge("60", 2) === "62" && L.nudge("0.6", 1) === "0.7" && L.nudge("0.6", 1, { fine: true }) === "0.65" && L.nudge("2", -5) === "0");
  const broken = { ...cl, instrument: "kazoo", mood: "happy", views: { score: { voices: ["soprano"], clefs: ["C9"] } },
                   tests: { performances: { a: { speed: 2 } }, expect: [["a", ">", "b"], ["a", "loudness", ">", 1]] } };
  const ps = E.problems(broken, instruments);
  is("problems said: an unknown key, no such instrument, a bad clef, a recipe's unknown key, a performance not made, an expectation not understood",
     ["unknown key :mood", "no instrument :kazoo", "a clef \"C9\"", "unknown :speed", "no performance :b", "[:a :loudness :> 1]"].every((s) => ps.some((p) => p.includes(s))));
  const twoLines = E.problems({ ...cl, answer: { play: ["soprano", "alto"] } }, instruments);
  is("a melodic instrument asked to play two voices is told it plays one line", twoLines.some((p) => p.includes("plays one line")));

  // ── chord symbols (point 2) ──
  const roundTrip = ["C", "Cm", "C7", "Cmaj7", "Cm7", "Cm7b5", "C°7", "C+", "C6", "Csus4", "C7sus4", "C9", "Cmaj9", "C13", "C7(b9)", "C7#9", "C7(#11)", "Cadd9", "C/E", "Cm7/Bb", "F#m7b5", "Bbmaj7", "Ebm(maj7)", "C69", "C5", "C7b5"];
  const bad1 = roundTrip.filter((sy) => { const r = C.read(sy), r2 = C.read(C.write(r)); return JSON.stringify([r.root, r.bass, r.intervals]) !== JSON.stringify([r2.root, r2.bass, r2.intervals]); });
  is(`chord symbols read and written back the same (${roundTrip.length} symbols${bad1.length ? "; not: " + bad1.join(" ") : ""})`, !bad1.length);
  is("spelled by their intervals: C°7 is C Eb Gb Bbb; Gø is G Bb Db F; F#m7b5 is F# A C E", C.read("C°7").notes.join() === "C,Eb,Gb,Bbb" && C.read("Gø").notes.join() === "G,Bb,Db,F" && C.read("F#m7b5").notes.join() === "F#,A,C,E");
  is("other spellings read alike: CΔ7 = Cmaj7 = CM7, D-7 = Dm7, Gø = Gm7b5", ["CΔ7", "CM7"].every((x) => C.write(C.read(x)) === "Cmaj7") && C.write(C.read("D-7")) === "Dm7" && C.write(C.read("Gø")) === "Gm7b5");
  let bad2 = false; try { C.read("Cxyz"); } catch (e) { bad2 = /not understood/.test(e.message); }
  is("a symbol that is not one is an error", bad2);
  is("identified from its notes: G B D F over B is G7/B; F A C over C is F/C; C E G A over C is C6", C.write(C.identify(["G", "B", "D", "F"], "B")) === "G7/B" && C.write(C.identify(["F", "A", "C"], "C")) === "F/C" && C.write(C.identify(["C", "E", "G", "A"], "C")) === "C6");
  const CM = { tonic: "C", mode: "major" }, AM = { tonic: "A", mode: "minor" };
  is("figured bass to symbol: in C, D 4/3 is G7/D, B 6/5 is G7/B, C 6/4 is F/C; in A minor, E # is E, G# 6/5 is E7/G#",
     C.write(C.fromFigures("D", "4/3", CM)) === "G7/D" && C.write(C.fromFigures("B", "6/5", CM)) === "G7/B" && C.write(C.fromFigures("C", "6/4", CM)) === "F/C" &&
     C.write(C.fromFigures("E", "#", AM)) === "E" && C.write(C.fromFigures("G#", "6/5", AM)) === "E7/G#");
  is("…and back: G7/B is 6/5 over B; E7/G# in A minor 6/5 (its third, G#, in the bass); E in A minor a lone #", C.figures(C.read("G7/B"), CM) === "6/5" && C.figures(C.read("E7/G#"), AM) === "6/5" && C.figures(C.read("E"), AM) === "#");
  is("chord symbols transposed by their intervals: G7/B up a major 2nd is A7/C#", E.transposeSymbol("G7/B", "M2") === "A7/C#" && E.transposeSymbol("Bbmaj7", "-m3") === "Gmaj7");

  // ── views (#614) ──
  for (const f of EXERCISES) is(`${f}.edn: its :id a keyword`, /^\{:id :[a-z-]+\/[a-z0-9-]+\s*$/m.test(await readText(here(`../exercises/${f}.edn`))));
  const vts = exs["transpose-second"];
  is("named views: the default is :score; a phase shows the one it names", E.mainViewName(vts) === "score" && E.phaseView(vts, vts.phases[2]) === "substitute" && E.phaseView(vts, { phase: "play" }) === "score");
  is("a view :from another takes its voices and clefs", JSON.stringify(E.view(vts, "substitute").clefs) === '["G","F"]' && E.shownVoices(vts, "substitute").join() === "soprano,bass");
  const vp = (x) => E.problems({ ...vts, ...x }, instruments);
  is("problems said: a phase showing a view that is not there; a view :from one that is not; a substitute view shown where nothing transposes; an unknown key in a view",
     vp({ phases: [...vts.phases.slice(0, 2), { ...vts.phases[2], show: "lens" }] }).some((p) => p.includes("shows :lens, not one of :views")) &&
     vp({ views: { ...vts.views, substitute: { from: "nowhere" } } }).some((p) => p.includes(":from :nowhere")) &&
     vp({ phases: [vts.phases[0], { ...vts.phases[1], show: "substitute" }, vts.phases[2]] }).some((p) => p.includes("does not :transpose")) &&
     vp({ views: { ...vts.views, score: { ...vts.views.score, lens: "open-score" } } }).some((p) => p.includes("view :score: an unknown :lens")));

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

  // ── the lead sheet: a melody with its chord symbols ──
  const ks = exs["keyboard-chord-symbols"], km = E.material(ks, 4, corpus, instruments), kmei = E.meiOf(ks, km, instruments);
  is(`the chords the four voices make, every two crotchets, as symbols: ${km.harmony.map((h) => h.symbol).join(" ")}`, km.harmony.length > 2 && km.harmony.every((h) => h.chord && ["triad", "dom7"].includes(h.chord.kind)));
  is("written above the melody in the MEI (<harm>)", (kmei.match(/<harm place="above" staff="1"/g) || []).length === km.harmony.length && /clef.shape="G"/.test(kmei) && !/staff n="2"/.test(kmei));
  const kev = E.expected(ks, km), chordEv = kev.filter((e) => e.voice === "chords");
  is("expected: the melody, and each chord's notes in any octave (its bass the frame)", chordEv.length && chordEv.every((e) => e.pc) && chordEv.filter((e) => e.structural).length === km.harmony.length);
  const ko = { tempo: 66, quartersPerBar: km.quartersPerBar, pickup: km.pickup };
  const open = R.perform(kev, { octaves: { voices: ["chords"], by: 24 } }, ko);
  is("chords voiced two octaves up count whole", R.judge(kev, open, { ...ko, rubric: ks.rubric }).total === 1);

  // ── transposition by changing the clef (point 5) ──
  is("the substitute clefs: up a major 2nd the treble staff reads in the alto clef (an octave up), the bass staff in the mezzo-soprano clef (an octave down)",
     JSON.stringify(E.substitute("G2", "M2")) === JSON.stringify({ clef: "C3", octave: 1 }) && JSON.stringify(E.substitute("F4", "M2")) === JSON.stringify({ clef: "C2", octave: -1 }));
  is("down a major 2nd the treble staff reads in the tenor clef; up a minor 3rd the soprano clef reads as treble", E.substitute("G2", "-M2").clef === "C4" && E.substitute("C1", "M3").clef === "G2");
  const ts = exs["transpose-second"], tm = E.material(ts, 6, corpus, instruments), up = ts.phases[2];
  let same = true;
  for (const [k, v] of ["soprano", "bass"].entries()) {
    const h = E.transposeHint(ts, tm, up, instruments).staves[k];
    for (const n of tm.voices[v]) { const t = E.transpose(E.transpose(n.written, "M2"), { steps: -7 * h.by.octave, semis: -12 * h.by.octave }); if (E.staffPos(t, h.by.clef) !== E.staffPos(n.written, h.clef)) same = false; }
  }
  is("…every note sits where it sat: the transposed notes read in the substitute clefs, moved by the octaves", same);
  const hint = E.transposeHint(ts, tm, up, instruments), tmei = E.meiOf(ts, tm, instruments, { view: "substitute", phase: up });
  is(`the hint: ${hint.words}, ${hint.staves.map((s) => `${s.voice} in the ${s.name} clef`).join(", ")}, in ${hint.key}`, hint.staves.every((s) => s.by) && /clef.shape="C" clef.line="3"[\s\S]*clef.shape="C" clef.line="2"/.test(tmei) &&
     new RegExp(`key.sig="${hint.fifths === 0 ? 0 : Math.abs(hint.fifths) + (hint.fifths > 0 ? "s" : "f")}"`).test(tmei));
  const e1 = E.expected(ts, tm, ts.phases[1]), e2 = E.expected(ts, tm, up);
  is("the phase that transposes expects every note two semitones up; the other as written", e1.every((e, i) => e2[i].midi === e.midi + 2) && e1.every((e, i) => e.midi === E.expected(ts, tm)[i].midi));
  const to = { tempo: 54, quartersPerBar: tm.quartersPerBar, pickup: tm.pickup };
  is("playing it as written where it asks a transposition finds little", R.judge(e2, R.perform(e1, {}, to), { ...to, rubric: ts.rubric }).structural < 0.3);

  // ── levels (point 4) ──
  for (const [f, ex] of Object.entries(exs)) is(`${f}: within its level (:${ex.level})`, E.beyondLevel(ex, levels, instruments).length === 0);
  const toHigh = E.beyondLevel({ ...exs["sight-chorale-old-clefs"], level: "ep5-repentizacion" }, levels, instruments);
  is(`the chorale in the old clefs at 5th year is beyond it: ${toHigh.join("; ")}`, toHigh.some((p) => p.includes("4 voices")) && toHigh.some((p) => p.includes("clef C4")));
  const third = E.beyondLevel({ ...ts, phases: [...ts.phases.slice(0, 2), { ...up, transpose: "M3", tempo: 120 }] }, levels, instruments);
  is("a 3rd and ♩ = 120 at 5th year are beyond it", third.some((p) => p.includes("transposition by M3")) && third.some((p) => p.includes("♩ = 120")));
  is("the level gives the material what it does not say", E.withLevel({ level: "ep5-repentizacion", material: { source: "chorales" } }, levels).material["accidentals-max"] === 3 &&
     E.withLevel({ level: "ep5-repentizacion", material: { source: "chorales", "accidentals-max": 1 } }, levels).material["accidentals-max"] === 1);
  is("an exercise without a level, or with one not in the table, is told", E.beyondLevel({}, levels)[0] === "no :level" && /no level :ep9/.test(E.beyondLevel({ level: "ep9" }, levels)[0]));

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
