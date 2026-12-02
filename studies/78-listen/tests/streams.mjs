// SPDX-License-Identifier: MPL-2.0
// Study 78 · listen: six streams of notes made here, one for each of the recordings asked for in #536 (yo phrases;
// in phrases closed and open; the haiku alone and hidden; density rising and falling; yo to in on one tonic; breaths
// and rests). Each says what the ear should hear in it, so the tests can check it; the recordings, when they come,
// are heard against the same expectations.

// a phrase: pitches, each lasting `ioi` (or its own in `iois`), legato; the last held `last` seconds
function phrase(pitches, at, { ioi = 0.4, iois, last = 1.2, vel = 70, vels } = {}) {
  let t = at; const out = [];
  pitches.forEach((m, i) => {
    const d = i === pitches.length - 1 ? last : (iois ? iois[i] : ioi);
    out.push({ t: Math.round(t * 1000) / 1000, dur: Math.round(d * (i === pitches.length - 1 ? 1 : 0.9) * 1000) / 1000, midi: m, vel: vels ? vels[i] : vel });
    t += d;
  });
  return { notes: out, end: t };
}
function seq(phrases, rest = 1.2, t0 = 0.5) {
  let t = t0; const notes = [];
  for (const [p, o] of phrases) { const r = phrase(p, t, o); notes.push(...r.notes); t = r.end + (o && o.rest != null ? o.rest : rest); }
  return notes;
}

// D yo: D E G A B (62 64 67 69 71, 74 76)
export const YO = {
  name: "1 · yo-frases",
  notes: seq([
    [[62, 64, 67, 69, 67, 64, 62]], [[69, 71, 74, 71, 69]], [[67, 69, 71, 69, 67, 64, 62]],
    [[74, 76, 74, 71, 69]], [[62, 67, 69, 71, 69, 67, 64, 62]], [[71, 69, 67, 69]],
  ]),
  phrases: 6, closes: ["closed", "closed", "closed", "closed", "closed", "closed"], key: "D yo",
};

// E in: E F A B C (64 65 69 71 72, 76 77)
export const IN = {
  name: "2 · in-abiertas",
  notes: seq([
    [[64, 65, 69, 71, 72, 71, 69, 65, 64]],          // closed on E
    [[69, 71, 72, 76, 77]],                          // open on F (above)
    [[76, 72, 71, 69, 71]],                          // closed on B
    [[65, 69, 71, 72], { last: 0.3 }],               // open on C, short
    [[71, 72, 76, 77, 76, 72, 71, 69, 65, 64]],      // closed on E
    [[64, 65, 69, 65], { last: 1.4 }],               // open on F, held
  ]),
  phrases: 6, closes: ["closed", "open", "closed", "open", "closed", "open"], key: "E in",
};

// the haiku, as listen.edn has it: its three lines alone, then a free phrase with the second line inside, an octave up
export const HAIKU = {
  name: "3 · haiku",
  notes: seq([
    [[64, 65, 69, 69, 71]], [[71, 72, 71, 69, 65, 69, 71]], [[69, 65, 64, 65, 64]],
    [[76, 77, 76, 83, 84, 83, 81, 77, 81, 83, 81, 77, 76], { iois: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.9, 0.3, 0.3] }],
    //   76 77 76 | 83 84 83 81 77 81 83— (the line, its end held) | 81 77 76
    [[64, 69, 71, 72, 71, 69, 65, 64]],             // free, no line
  ]),
  phrases: 5, matches: [1, 2, 3, 2, null], key: "E in",
};

// density: two notes a second, then more, then eight, then back down (D yo)
const run = (n, from = 0) => Array.from({ length: n }, (_, i) => [62, 64, 67, 69, 71, 74, 76, 74, 71, 69, 67, 64][(i + from) % 12]);
export const DENSITY = {
  name: "4 · densidad",
  notes: seq([
    [[62, 67, 69, 67, 62], { ioi: 0.7 }], [run(8), { ioi: 0.35 }], [run(16, 3), { ioi: 0.18 }],
    [run(32, 5).concat([62]), { ioi: 0.12 }], [run(12, 2).concat([69]), { ioi: 0.25 }], [[69, 67, 62], { ioi: 0.8 }],
  ]),
  phrases: 6,
};

// yo on D, then in on D (D Eb G A Bb: 62 63 67 69 70) — told within two phrases of the change
export const YO_IN = {
  name: "5 · yo-a-in",
  notes: seq([
    [[62, 64, 67, 69, 71, 69, 67, 64, 62]], [[69, 71, 74, 71, 69, 67, 69]], [[67, 69, 71, 74, 71, 69, 67, 64, 62]], [[64, 67, 69, 71, 69, 67, 64, 62]],
    [[62, 63, 67, 69, 70, 69, 67, 63, 62]], [[69, 70, 74, 70, 69, 67, 69]], [[67, 69, 70, 74, 70, 69, 67, 63, 62]], [[63, 67, 69, 70, 69, 67, 63, 62]],
  ]),
  phrases: 8, change: 4,     // the first phrase in in
};

// breaths: phrases with a quarter-second breath inside after a short note (one phrase still); real rests between;
// a long note under the pedal, still sounding when the next phrase begins 2.5 s after it
export const BREATHS = {
  name: "6 · respiraciones",
  notes: (() => {
    const out = [];
    const add = (p, at, o) => { const r = phrase(p, at, o); out.push(...r.notes); return r.end; };
    let t = 0.5;
    t = add([62, 64, 67, 69], t, { last: 0.36 }) + 0.25;       // a breath after a short note…
    t = add([71, 69, 67, 64, 62], t) + 1.0;                    // …the same phrase; then a rest
    t = add([69, 71, 74], t, { last: 0.36 }) + 0.25;
    t = add([71, 69, 67, 69], t) + 1.0;
    const p = t; out.push(...phrase([67, 69, 71, 62], p, { last: 4 }).notes);   // held under the pedal…
    t = p + 3 * 0.4 + 2.5;                                     // …the next phrase 2.5 s after its onset, still sounding
    t = add([64, 67, 69, 67, 64, 62], t) + 1.0;
    return out;
  })(),
  phrases: 4,
};

export const STREAMS = [YO, IN, HAIKU, DENSITY, YO_IN, BREATHS];
