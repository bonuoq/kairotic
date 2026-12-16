// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 82 · cante — listening to a cante without its recording (#617).
//
// The recordings of cante2midi are not ours to play. What the cache keeps is enough to hear the line: the voice's
// f0, sung by a plain tone, and the written notes, plucked. Under them a drone on a candidate final, so the ear can
// tell which one the cante comes home to. Pure planning here (what sounds when); the page plays it with Web Audio.

export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

/** The voice from `from` to `to` seconds, as steps of [time from `from`, Hz or null for silence]: one step each time
 *  the f0 changes, so a held note is one step. */
export function voiceSteps(f0, from, to) {
  const [t0, dt, xs] = f0, out = [];
  let prev;
  for (let i = Math.max(0, Math.floor((from - t0) / dt)); i < xs.length; i++) {
    const t = t0 + i * dt;
    if (t > to) break;
    const v = xs[i] > 0 ? xs[i] : null;
    if (v !== prev) { out.push([Math.max(0, t - from), v]); prev = v; }
  }
  return out;
}

/** The written notes from `from` to `to`, as [time from `from`, duration, Hz]; a note under way at `from` starts at 0. */
export function noteEvents(truth, from, to) {
  return truth.filter(([on, dur]) => on + dur > from && on < to)
              .map(([on, dur, midi]) => [Math.max(0, on - from), Math.min(on + dur, to) - Math.max(on, from), hz(midi)]);
}

const PC = { C: 0, "C#": 1, D: 2, Eb: 3, E: 4, F: 5, "F#": 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };

/** The drone for a final named by its pitch class: that pitch class in the octave just under the cante's lowest note,
 *  and its fifth above (an open drone, as a guitar's bass and fifth). */
export function drone(name, truth) {
  const low = Math.min(...truth.map((n) => n[2])), pc = PC[name];
  if (pc === undefined) return null;
  let root = low - ((((low - pc) % 12) + 12) % 12);
  if (root === low) root -= 12;
  return { root: hz(root), fifth: hz(root + 7), midi: root };
}

/** Where to start by default: `span` seconds before the end of the last note (the close is what the final is
 *  heard by), or the first note if the cante is shorter. */
export function endStart(truth, span = 25) {
  const end = Math.max(...truth.map(([on, dur]) => on + dur)), first = Math.min(...truth.map((n) => n[0]));
  return Math.max(first, end - span);
}
