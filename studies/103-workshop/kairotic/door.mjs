// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 103 · workshop: the way back to a theme. A figure of a few notes is repeated, and at each step one of them moves a
// semitone, or none; it is there when it has the notes of the chord that opens the door. Every way is counted, exactly. Pure.
import { bars, sounding, midiOf } from "./score.mjs";

const EPS = 1e-6;
/** A recipe over its work → {start, goal, steps, low, high, written: [figure …] (what the work does, step by step), ways(figure, n),
 *  far(figure), open(figure), move(figure, voice, by), walk(moves)}. A figure is its notes in the order they are played, as MIDI. */
export function door(work, recipe) {
  const [bar, beat] = recipe.figure.from, per = work.meter[0], K = recipe.figure.notes, steps = recipe.steps;
  const line = sounding(bars(work, bar, recipe.bars[1])).filter((n) => n.staff === recipe.figure.staff);
  const at = (q) => { const f = line.filter((n) => n.on > q - EPS && n.on < q + recipe.figure.length - EPS).map((n) => n.midi); if (f.length !== K) throw new Error(`no figure of ${K} notes at bar ${bar + Math.floor(q / per)}, beat ${(q % per) + 1}`); return f; };
  const start = at(beat), written = Array.from({ length: steps }, (_, i) => at(beat + (i + 1) * recipe.figure.length));
  const goal = recipe.goal.map(midiOf), [low, high] = recipe.range.map(midiOf), memo = new Map();
  const open = (f) => goal.every((m) => f.includes(m));
  const move = (f, v, by) => { if (!by) return f.slice(); const x = f[v] + by; return x < low || x > high ? null : f.map((m, i) => (i === v ? x : m)); };
  const ways = (f, n) => {
    if (n < 0) return 0;
    if (n === 0) return open(f) ? 1 : 0;
    const k = `${f}|${n}`;
    if (!memo.has(k)) { let c = ways(f, n - 1); for (let v = 0; v < K; v++) for (const by of [-1, 1]) { const g = move(f, v, by); if (g) c += ways(g, n - 1); } memo.set(k, c); }
    return memo.get(k);
  };
  // (the least steps: each note of the goal to a voice of its own)
  const far = (f, g = goal, used = []) => (!g.length ? 0 : Math.min(...f.map((m, i) => (used.includes(i) ? Infinity : Math.abs(m - g[0]) + far(f, g.slice(1), [...used, i])))));
  const walk = (moves) => { const out = []; let f = start; for (const [v, by] of moves) { f = move(f, v, by) || f; out.push(f); } return out; };
  return { start, goal, steps, low, high, length: recipe.figure.length, written, ways, far: (f) => far(f), open, move, walk };
}
