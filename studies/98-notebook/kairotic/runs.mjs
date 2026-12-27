// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 98 · notebook: what its lines are to the ear and to the hand — a line's notes as pitches, a copy with
// one note moved (:choice), a playing of it judged (:follower: Study 81's judge, as it is), the wave of a sum of
// partials. Pure; loops over notes and samples, so not in the page's ClojureScript.
import { rng, midiOf } from "../../81-exercises/kairotic/exercise.mjs";
import { judge } from "../../81-exercises/kairotic/rubric.mjs";

const WHITE = [0, 2, 4, 5, 7, 9, 11];
/** A note counted on the white keys from a key ("E4": 0 is E4, 1 F4, −1 D4) → MIDI. */
export function midi(n, from = "E4") {
  const base = midiOf(from), d = WHITE.indexOf(((base % 12) + 12) % 12), k = (d < 0 ? 0 : d) + n;
  return 12 * Math.floor(base / 12) + 12 * Math.floor(k / 7) + WHITE[((k % 7) + 7) % 7];
}
export const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const NAMES = { en: ["C", "D", "E", "F", "G", "A", "B"], es: ["do", "re", "mi", "fa", "sol", "la", "si"] };
/** Its name in a language, without the octave. */
export const nameOf = (n, from, lang = "en") => NAMES[lang][WHITE.indexOf(((midi(n, from) % 12) + 12) % 12)];

/** A copy of the notes with one moved `step` steps, up or down: which one and where, drawn with a seed (the same seed,
 *  the same copy). It stays within the line's range where it can. → {i, was, now, notes} */
export function moved(notes, step, seed = 1) {
  const r = rng(seed * 7919 + 13), i = Math.floor(r() * notes.length), was = notes[i], lo = Math.min(...notes), hi = Math.max(...notes);
  const ways = [was + step, was - step], within = ways.filter((x) => x >= lo - 1 && x <= hi + 1), from = within.length ? within : ways;
  const now = from[Math.floor(r() * from.length)];
  return { i, was, now, notes: notes.map((n, k) => (k === i ? now : n)) };
}

/** What a player is expected to play: a note a beat, right in any octave. */
export const expected = (notes, from) => notes.map((n, i) => ({ beat: i, midi: midi(n, from), dur: 1, voice: "line", structural: true, pc: true }));
/** Is the playing over? As many notes as the line has and the last is its last, or four beats of silence since. */
export function over(notes, from, played, tempo, now) {
  if (!played.length) return false;
  const last = played[played.length - 1], end = midi(notes[notes.length - 1], from);
  return (played.length >= notes.length && (last.midi - end) % 12 === 0) || now - last.t > 4 * 60 / tempo;
}
/** The playing judged, as the event :rubric/judged tells it: {stops, stopped (before which notes), found (a note at a
 *  time, true or false), heard (how many), of, wrong, tempo}. No mark: the reader is told what happened. */
export function told(notes, from, played, tempo) {
  // (a bar a beat, so that the judge's bars are the notes)
  const j = judge(expected(notes, from), played, { tempo, quartersPerBar: 1 });
  const found = j.found.map((x) => x > 0);
  return { event: "rubric/judged", stops: j.stops, stopped: j.bars.flatMap((b) => (b.stops ? [b.bar - 1] : [])), found,
           heard: found.filter(Boolean).length, of: notes.length, wrong: j.wrong, tempo: Math.round(tempo / (j.tempo || 1)) };
}

/** The partials of a sound: the k-th (from 1) as loud as 1 / k^fall. */
export const partials = ({ partials: n, fall }) => Array.from({ length: n }, (_, k) => 1 / (k + 1) ** fall);
/** Two periods of their sum in `size` samples, −1 … 1. */
export function wave(timbre, size = 240) {
  const amps = partials(timbre), out = new Array(size + 1);
  let top = 1e-9;
  for (let x = 0; x <= size; x++) { let s = 0; for (let k = 0; k < amps.length; k++) s += amps[k] * Math.sin((4 * Math.PI * (k + 1) * x) / size); out[x] = s; top = Math.max(top, Math.abs(s)); }
  return out.map((s) => s / top);
}
