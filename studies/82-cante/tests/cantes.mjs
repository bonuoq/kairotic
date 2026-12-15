// SPDX-License-Identifier: MPL-2.0
// Study 82 · cante: three cantes made here, in the shape the quantization benchmark caches cante2midi in
// ({id, truth: [[onset dur midi] …], f0: [t0 dt [hz …]]}), each with what its card must say. They are not flamenco:
// they are made so that every part of the card has a known answer. The real cantes stay in
// tests/quantize-corpus/.cache/ (git-ignored), never here.

const DT = 0.0116;                                       // the cache keeps every 4th frame of cante2midi: 11.6 ms

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }

/** A cante from its lines: each line a list of [height above the final, duration]; a rest between notes, a longer one
 *  between lines. The voice: tuned `tuning` cents from A440, each height sung `tune[height mod 12]` cents off, with a
 *  vibrato, a slide of 30 ms into each note from the one before, and `tail` seconds of voice after each line that
 *  no note covers (a melisma the transcriber left out). `jitter` moves each onset (seconds, seeded). */
export function make({ id, final, lines, gap = 0.05, rest = 1.2, start = 0.5, tuning = 0, tune = {}, vibrato = 0,
                       rate = 5.5, tail = 0, jitter = 0, seed = 1, extra = [] }) {
  const rand = rng(seed), truth = [];
  let t = start;
  const groups = [...lines];
  for (const [at, line] of extra) groups.splice(at, 0, line);   // stray fragments, between lines
  const spans = [];
  for (const line of groups) {
    for (const [h, dur] of line) {
      const on = Math.round((t + (jitter ? (rand() - 0.5) * 2 * jitter : 0)) * 1000) / 1000;
      truth.push([on, dur - gap, final + h]);
      t += dur;
    }
    spans.push(t - gap);
    t += rest;
  }
  const end = t, hz = new Array(Math.ceil(end / DT)).fill(0);
  truth.forEach(([on, dur, midi], j) => {
    const prev = j ? truth[j - 1][2] : midi, h = ((((midi - final) % 12) + 12) % 12);
    for (let i = Math.ceil(on / DT); i * DT < on + dur; i++) {
      const s = i * DT - on, slide = s < 0.03 ? (prev - midi) * (1 - s / 0.03) : 0;
      const cents = tuning + (tune[h] || 0) + vibrato * Math.sin(2 * Math.PI * rate * s);
      hz[i] = 440 * 2 ** ((midi + slide + cents / 100 - 69) / 12);
    }
  });
  for (const e of spans) for (let i = Math.ceil((e + 0.06) / DT); i * DT < e + 0.06 + tail; i++) hz[i] = 440 * 2 ** ((final - 69) / 12);
  return { id, truth, f0: [0, DT, hz.map((x) => Math.round(x * 100) / 100)] };
}

// A: parlando, in the mode of E over E4, with both thirds (G and G#); a stray two-note fragment between lines 2
// and 3; lines ending on A, B, G and E, the last one down A G F E (the Andalusian cadence's close). Sung 20 cents
// sharp, the major third 30 cents low and the b2 25 cents high, with a vibrato of ±40 cents.
export const SOLEA = make({
  id: "made/A-parlando-mi", final: 64, tuning: 20, tune: { 4: -30, 1: 25 }, vibrato: 40, tail: 0.5,
  lines: [
    [[7, 0.9], [8, 0.35], [7, 1.6], [5, 0.5], [3, 0.3], [5, 2.2]],
    [[3, 0.6], [4, 1.4], [5, 0.4], [4, 0.9], [7, 2.8]],
    [[8, 0.7], [7, 0.3], [5, 1.1], [4, 0.45], [3, 1.9]],
    [[7, 1.3], [5, 0.6], [5, 0.25], [3, 0.8], [1, 1.7], [0, 3.0]],
  ],
  extra: [[2, [[7, 0.3], [5, 0.3]]]],
});

// B: tempo giusto (a beat of 0.4 s, notes of one or two beats, onsets moved at most 10 ms), major over A4, no
// vibrato, no voice outside the notes; lines ending on E, C#, B and A, the last one closing 2 → 1.
export const ALEGRIAS = make({
  id: "made/B-giusto-major", final: 69, jitter: 0.01, seed: 7, rest: 0.8,
  lines: [
    [[0, 0.4], [4, 0.4], [7, 0.8], [4, 0.4], [2, 0.4], [4, 0.4], [5, 0.4], [7, 0.8]],
    [[9, 0.4], [7, 0.4], [5, 0.4], [4, 0.8], [2, 0.4], [4, 0.8]],
    [[4, 0.4], [5, 0.4], [7, 0.4], [9, 0.4], [7, 0.8], [5, 0.4], [2, 0.8]],
    [[4, 0.8], [5, 0.4], [4, 0.4], [2, 0.4], [4, 0.4], [2, 0.4], [0, 1.2]],
  ],
});

// C: short, two lines in the mode of D (over D4) with only the minor third; the last closes b2 → 1 but not by the
// full 4 b3 b2 1 (here A G Eb D: it comes down from the fifth, past no third); too few gaps for its rhythm to be told.
export const SHORT = make({
  id: "made/C-short", final: 62, rest: 1.0,
  lines: [
    [[3, 0.8], [5, 0.6], [3, 1.4]],
    [[7, 0.6], [5, 0.5], [1, 0.8], [0, 2.0]],
  ],
});

export const CANTES = [SOLEA, ALEGRIAS, SHORT];
