// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 98 · notebook: an exercise of Study 81 played on a page. Its notes are those of a line of the work, as
// the reader has left it; Study 81's kernel says what is expected and its rubric judges it, unchanged. Pure.
import { expected as expectedOf } from "../../81-exercises/kairotic/exercise.mjs";
import { judge } from "../../81-exercises/kairotic/rubric.mjs";

/** What is expected of a phase, given the voices of the line ({comes: [{onset, dur, midi}]}): right in any octave. */
export function expected(ex, voices, phase) {
  for (const v of ex.answer.play) if (!voices || !voices[v]) throw new Error(`${ex.material.line} has no voice "${v}"`);
  return expectedOf(ex, { voices }, phase).map((e) => ({ ...e, pc: true }));
}
/** Is the playing over? As many notes as expected and the last is the last, or a silence since: four beats, or the
 *  longest note and two more. */
export function over(evs, played, tempo, now) {
  if (!played.length || !evs.length) return false;
  const last = played[played.length - 1], end = evs[evs.length - 1], rest = Math.max(4, 2 + Math.max(...evs.map((e) => e.dur)));
  return (played.length >= evs.length && (last.midi - end.midi) % 12 === 0) || now - last.t > (rest * 60) / tempo;
}
/** The playing judged, as :rubric/judged tells it: the rubric's parts (what the exercise's :on asks) and what happened, in
 *  bars counted from 1 as in a score (:barsMissed, those where a note did not sound; :barsStopped). */
export function told(ex, evs, played, tempo, quartersPerBar = 4) {
  const j = judge(evs, played, { tempo, rubric: ex.rubric, quartersPerBar });
  return { event: "rubric/judged", total: j.total, pulse: j.pulse, structural: j.structural, surface: j.surface, stops: j.stops, wrong: j.wrong,
           heard: j.found.filter((x) => x > 0).length, of: evs.length,
           barsMissed: j.bars.filter((b) => b.found < b.of).map((b) => b.bar), barsStopped: j.bars.filter((b) => b.stops).map((b) => b.bar) };
}

/** The computer's keys, semitones from the lowest note they play. */
export const LETTERS = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12 };
/** A piano keyboard that holds some notes, as SVG text (each key a .key with data-midi). oct: where the letters begin. */
export function keyboard(midis, { oct = 60, down = null } = {}) {
  const black = (m) => [1, 3, 6, 8, 10].includes(m % 12), W = 24;
  const lo = 12 * Math.floor(Math.min(oct, ...midis) / 12), hi = 12 * Math.ceil((Math.max(oct + 12, ...midis) + 1) / 12);
  const letter = Object.fromEntries(Object.entries(LETTERS).map(([k, v]) => [oct + v, k.toUpperCase()])), whites = [];
  for (let m = lo; m <= hi; m++) if (!black(m)) whites.push(m);
  const key = (m, x, w, h, cls) => `<g class="key${m === down ? " down" : ""}" data-midi="${m}"><rect class="${cls}" x="${x}" y="1" width="${w}" height="${h}" rx="2"/>` +
    (letter[m] && cls === "white" ? `<text text-anchor="middle" x="${x + w / 2}" y="${h - 5}">${letter[m]}</text>` : "") + "</g>";
  return `<svg viewBox="0 0 ${2 + W * whites.length} 92" role="group">` + whites.map((m, i) => key(m, 1 + i * W, W, 88, "white")).join("") +
    whites.map((m, i) => (m < hi && black(m + 1) ? key(m + 1, 1 + (i + 1) * W - 7, 14, 54, "black") : "")).join("") + "</svg>";
}
