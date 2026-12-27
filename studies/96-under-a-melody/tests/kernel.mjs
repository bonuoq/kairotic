// SPDX-License-Identifier: MPL-2.0
// Study 96 · under a melody: the engine's tests, on the compiled engine. In a page (kernel.html) and in Node:
//   node -e 'import("./studies/96-under-a-melody/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import * as K from "../../91-topoi/kairotic/contract.mjs";
import * as W from "../../95-modulation/kairotic/ways.mjs";
import * as S from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import * as U from "../kairotic/under.mjs";
import * as V from "../kairotic/voices.mjs";
import * as M from "../kairotic/melody.mjs";
import * as Score from "../kairotic/score.mjs";

const pcs = (i) => S.tones(W.nodes[i].chord).map((f) => (((7 * f) % 12) + 12) % 12);
const text = (i) => `${W.nodes[i].key} ${W.nodes[i].degree}`;

// every way under a melody, written out one by one from Study 95's steps, with what the study adds said again in the
// plainest words: a set of ids a slot, so that none is told twice
function walked(H, q) {
  const { slots, marks, from, to, turns, enharmonic } = q, T = slots.length, goal = W.tonic_of(to), start = W.tonic_of(from);
  const E = W.edges(H, { off: null, enharmonic, "goal-at": W.nodes[goal]["tonic-at"] }), all = new Set(), pass = U.passing(slots);
  const fits = (i, t) => pcs(i).includes(slots[t].midi % 12), tonic = (i) => W.tonic_of(W.nodes[i].key);
  // told: the ids so far; i: what sounds; fresh: 0 just read again, 1 not, 2 the first tonic; done: the last tonic has come
  const go = (t, told, i, fresh, turned, done, after64) => {
    if (t === T) { if (done) all.add(told.join("|")); return; }
    if ((fits(i, t) || (pass[t] && !after64))) go(t + 1, [...told, "="], i, fresh, turned, done, false);
    if (!marks[t] || after64) return;
    for (const m of next(i, fresh)) begin(t, told, i, m, turned);
  };
  const next = (i, fresh) => {
    const out = [];
    for (const [j, , broken] of E.steps(i, fresh === 2, fresh > 0)) if (!broken) {
      if (!E["must?"](j)) out.push([j, null]);
      for (const [q2, , b2] of E.agains(j, false)) if (!b2) out.push([j, q2]);
    }
    return out;
  };
  const begin = (t, told, before, [j, q2], turned) => {
    if (q2 === null) {
      const V64 = W.nodes[j].degree === "V" && slots[t].strong && t < T - 2 && pcs(tonic(j)).includes(slots[t].midi % 12);
      if (V64) go(t + 1, [...told, `${text(j)} 6/4`], j, 1, turned, false, true);
      if (fits(j, t)) go(t + 1, [...told, text(j)], j, 1, turned, j === goal && turned.at(-1) === to && W.nodes[before]?.dominant === true, false);
    } else if (fits(j, t) && turned.length < turns) go(t + 1, [...told, `${text(j)} = ${text(q2)}`], q2, 0, [...turned, W.nodes[q2].key], false, false);
  };
  if (fits(start, 0)) { go(1, [text(start)], start, 2, [], false, false); for (const [q2, , b] of E.agains(start, true)) if (!b) begin(0, [], undefined, [start, q2], []); }
  else for (const m of next(start, 2)) begin(0, [], start, m, []);
  return all;
}

export async function run() {
  const results = [], notes = [], is = (what, ok) => results.push([what, !!ok]);
  const examples = await loadExamples(), H = W.habits(examples, null), BH = S.bass_habits(examples), melodies = await M.loadMelodies();
  const ask = (ns, from, to, more = {}) => { const slots = U.slots(ns); return { slots, marks: U.marks(slots, more.rhythm || "quarter", more.toggled || []), from, to, turns: 1, enharmonic: true, ...more }; };
  const tune = (t, beats = 4) => M.read_melody(t, beats);
  const ode = melodies.find((m) => m.id === "ode-to-joy").phrases[0], odeSlots = U.slots(ode.notes);

  // the melody
  is("Study 94's melodies are read, each in its key", melodies.length === 6 && ode.from === "D" && ode.notes.length === 16 && melodies.find((m) => m.id === "minor-period").from === "am");
  const own = tune("G4 | C5:2 B4 A | F#4:4");
  is("one of your own: octaves, accidentals, durations, an upbeat before the first bar", JSON.stringify(own.notes.map((n) => [n.midi, n.quarters])) === "[[67,1],[72,2],[71,1],[69,1],[66,4]]" && own.upbeat === 1);
  is("…its strong quarters fall where its measure says", JSON.stringify(own.notes.map((n) => n.strong)) === "[[false],[true,false],[true],[false],[true,false,true,false]]");
  is("what is not a note is said, not guessed", /"H4" is not a note/.test(tune("H4 C4 D4").error) && /three notes/.test(tune("C4 D4").error) && /1 to 16/.test(tune("C4 D4 E4:0").error));
  const long = M.stretched(ode.notes, 4);
  is("in whole notes: four quarters a note, two of them strong", U.slots(long).length === 64 && U.slots(long).filter((s) => s.strong).length === 32);
  is("the chord may change at every quarter, at the strong ones or with each note, and always at the last",
    U.marks(U.slots(long), "quarter", []).every((x) => x) && U.marks(U.slots(long), "note", []).filter((x) => x).length === 16 && U.marks(odeSlots, "strong", []).at(-1));
  is("…and a mark is turned over by hand", U.marks(odeSlots, "quarter", [3])[3] === false && U.marks(odeSlots, "strong", [1])[1] === true);
  is("a weak quarter between two steps may pass; one that leaps, or a strong one, may not", JSON.stringify(U.passing(U.slots(tune("| C5 D5 E5 G5 | C5").notes))) === "[false,true,false,false,false]");

  // where it can go
  is("it can close in the keys whose tonic chord has the last note", [...U.destinations("D", 64)].sort().join() === ["A", "C", "E", "am", "c#m", "em"].sort().join());
  is("…each written nearest the first key", U.destinations("Db", 68).includes("Ab") && !U.destinations("Db", 68).includes("G#"));

  // the count, against the ways written out one by one
  for (const [what, q] of [
    ["a short melody, one rereading", ask(tune("| C5 B4 A4 G4 | A4 B4 C5 B4 | A4 F#4 G4:2").notes, "C", "G")],
    ["…without enharmonies", ask(tune("| C5 B4 A4 G4 | A4 B4 C5 B4 | A4 F#4 G4:2").notes, "C", "G", { enharmonic: false })],
    ["…with two rereadings", ask(tune("| C5 B4 A4 G4 | A4 B4 C5 B4 | G4:2").notes, "C", "G", { turns: 2 })],
    ["several chords under long notes", ask(tune("| C5:4 | B4:4 | G4:2").notes, "C", "em")],
    ["the chord changing at strong quarters only", ask(tune("| C5 B4 A4 G4 | A4 B4 C5 B4 | A4 F#4 G4:2").notes, "C", "G", { rhythm: "strong" })],
    ["in the minor, to the relative", ask(tune("| A4 B4 C5 D5 | E5 D5 C5 B4 | C5:2").notes, "am", "C", { turns: 2 })],
    ["a first note that is not of the tonic", ask(tune("| D5 C5 B4 C5 | D5:2 A4 G4").notes, "C", "G")],
  ]) {
    const all = walked(H, q), w = U.world(H, q);
    is(`${what}: ${all.size} ways, counted without writing them`, w.count === all.size && all.size > 0);
    is("…and door by door", U.doors(w).reduce((a, d) => a + d.count, 0) === w.count);
  }

  // doors and ways
  const q = ask(ode.notes, "D", "A"), w = U.world(H, q), doors = U.doors(w);
  is("a door reads a chord again in the last key", doors.length > 5 && doors.every((d) => / = A /.test(d.id)));
  const door = doors.find((d) => d.id === "D I = A IV"), q1 = { ...q, door: door.slot, pins: { [door.slot]: door.id } }, bests = U.best(U.world(H, { ...q1, "by-number": true }));
  is("a door chosen: the ways through it, by their number of chords, add up to its count", bests.length > 3 && bests.reduce((a, b) => a + b.count, 0) === door.count);
  is("…each with the number of chords it says, one after another over the whole melody", bests.every((b) => b.chords.length === b.number && b.chords[0].slot === 0 && b.chords.every((c, i) => c.slot + c.len === (b.chords[i + 1]?.slot ?? 16))));
  is("…and closing in A from its dominant", bests.every((b) => b.chords.at(-1).id === "A I" && /^A (V|vii|V7|vii7)/.test(b.chords.at(-2).place.as ? b.chords.at(-2).place.as.join(" ") : b.chords.at(-2).id)));
  const n = U.usual_number(bests, odeSlots), best = bests.find((b) => b.number === n), wn = U.world(H, { ...q1, number: n });
  is("one number of chords asked for: as many ways as were said", wn.count === best.count);
  const alts = U.alternatives(wn);
  is("what each quarter could do instead: together, every way", alts.every((as) => as.reduce((a, x) => a + x.count, 0) === wn.count));
  is("where the chord may not change, it is held", U.alternatives(U.world(H, ask(ode.notes, "D", "A", { rhythm: "strong" }))).every((as, i) => as.every((a) => a.id === "=" || U.marks(odeSlots, "strong", [])[i])));
  is("the last tonic comes on a strong quarter when it can", odeSlots[best.chords.at(-1).slot].strong);
  const slot = alts.findIndex((as, i) => i > 0 && i !== door.slot && as.length > 1), other = alts[slot].find((a) => a.id !== "=" && !best.chords.some((c) => c.slot === slot && c.id === a.id)) || alts[slot][1];
  const pinned = U.world(H, { ...q1, number: n, pins: { ...q1.pins, [slot]: other.id } });
  is("a chord fixed: as many ways left as was said", pinned.count === other.count && pinned.count > 0);

  // the musician may break a rule
  const no = U.refused(H, { ...q1, number: n }, best.chords, slot, alts[slot]);
  is("what the rules refuse, and would arrive, is offered with its rule", no.length > 0 && no.every((a) => a.broken && a.count > 0));
  const against = no.find((a) => a.broken === "note/foreign") || no[0], broken = U.best(U.world(H, { ...q1, "by-number": true, pins: { ...q1.pins, [slot]: against.id } })).find((b) => b.number === n);
  is("…and stays when it is fixed, with its warning", broken.chords.find((c) => c.slot === slot).id === against.id && broken.chords.find((c) => c.slot === slot).broken === against.broken && U.why(H, broken.chords, slot, against.id, against.broken).length > 10);

  // a pivot in the melody
  const held = ask(tune("| C5:4 | C5:4 | B4:4").notes, "C", "em"), hb = U.best(U.world(H, { ...held, "by-number": true }));
  is("one long note, several chords: every one has the note", hb.at(-1).chords.length > 5 && hb.every((b) => b.chords.every((c) => c.place["six-four"] || pcs(W.node_of(c.place.in)).includes(held.slots[c.slot].midi % 12))));

  // Study 91's contract
  const sys = U.system(examples, ask(tune("| C5 B4 A4 G4 | A4 F#4 G4:2").notes, "C", "G"));
  is("its moulds are in the common form", K.problems(sys.topoi).length === 0);
  const trace = sys.run({});
  is("its trace is too", K.traceProblems(trace).length === 0);
  for (const p of K.promises(sys)) if (p.kept !== null) is(`the contract: ${p.says}`, p.kept);

  // the voices
  let tried = 0, sung = 0, wrong = 0, top = 0, turned = 0;
  for (const m of melodies) for (const p of m.phrases) for (const to of U.destinations(p.from, p.notes.at(-1).midi)) {
    const a = ask(p.notes, p.from, to);
    for (const d of U.doors(U.world(H, a)).slice(0, 4)) {
      const bs = U.best(U.world(H, { ...a, "by-number": true, door: d.slot, pins: { [d.slot]: d.id } })), b = bs.find((x) => x.number === U.usual_number(bs, a.slots));
      const c = V.chorale(BH, b.chords, a.slots, U.passing(a.slots), {}), f = V.accompanied(BH, b.chords, a.slots, {});
      tried++; if (c.voices) sung++; if (c.turned.length) turned++; if (!f.voices) wrong++;
      if (c.voices && !c.voices.every((v, k) => v[0][0] === a.slots[c.spans[k].slot].midi)) top++;
      if (c.voices) c.voices.forEach((v, k) => {
        if (!(v[0][0] >= v[1][0] && v[1][0] >= v[2][0] && v[2][0] >= v[3][0])) wrong++;
        if (k) for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
          // the soprano is left from the melody's last note over the chord before
          const u = c.voices[k - 1].map((x) => x[0]); u[0] = c.spans[k - 1].leaves;
          const x = (u[i] - u[j]) % 12, y = (v[i][0] - v[j][0]) % 12;
          if (x === y && (x === 0 || x === 7) && u[i] !== v[i][0] && u[j] !== v[j][0]) wrong++;
        }
      });
    }
  }
  is(`a chorale under ${sung} of ${tried} ways, the melody on top note by note`, sung / tried > 0.95 && top === 0);
  is("…no voice over another, no parallel 5ths or octaves, and four voices under the free melody every time", wrong === 0);
  notes.push(`${turned} of them with a bass turned over to make room for the voices`);

  // the score
  const set = V.chorale(BH, best.chords, odeSlots, U.passing(odeSlots), {}), ls = Score.lines(ode.notes, best.chords, set, "chorale");
  is("four lines as long as the melody", ls.length === 4 && ls.every((l) => l.reduce((a, x) => a + x.len, 0) === 32));
  is("the melody says each of its notes; under it a repeated pitch is held", Score.sounds(ls).filter((x) => x.voice === 0).length === 16 && Score.sounds(ls).filter((x) => x.voice > 0).every((x, i, a) => !i || a[i - 1].voice !== x.voice || a[i - 1].midi !== x.midi));
  const mei = Score.mei(ls, best.chords, "chorale", { beats: ode.beats, upbeat: ode.upbeat });
  is("written: a harmony under each chord, two readings at the door", (mei.match(/<harm /g) || []).length === n && />I = A: IV</.test(mei));
  const eighths = (m) => [...m.matchAll(/<layer[^>]*>(.*?)<\/layer>/g)].map((x) => [...x[1].matchAll(/dur='(\d)'( dots)?/g)].reduce((a, y) => a + (8 / y[1]) * (y[2] ? 1.5 : 1), 0));
  is("…and every full measure of every voice has its quarters", eighths(mei).every((x) => x === 8));
  const name = { 67: 1, 72: 0, 71: 5, 69: 3, 66: 6 }; let at = 0;
  const line = own.notes.map((n) => { const x = { at, len: 2 * n.quarters, midi: n.midi, fifths: name[n.midi], chord: 0, tie: false }; at += x.len; return x; });
  const upbeat = Score.mei([line], [], "chorale", { beats: own.beats, upbeat: own.upbeat });
  is("an upbeat has a measure of its own", JSON.stringify(eighths(upbeat)) === "[2,8,8]" && /metcon='false'/.test(upbeat));
  notes.push(`${w.count} ways from D to A under the first phrase of the Ode to Joy; ${doors.length} doors`);
  return { results, notes };
}

export function report({ results, notes }) {
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  const bad = results.filter((r) => !r[1]).length;
  console.log(`${results.length - bad} / ${results.length} passed`);
  return bad ? 1 : 0;
}
