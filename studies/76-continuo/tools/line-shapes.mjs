// SPDX-License-Identifier: MPL-2.0
// Study 76 · a line as a line (#353, the maintainer's criterion: each voice a line with musical sense of its own). For
// alto, tenor and bass, ours against Bach's on the held-out phrases (the screen's draw: rng(300 + i), its eighths
// rng(900 + i)), read on the heard line (eighths included; repeated notes merged):
//   runs     the lengths of the runs in one direction (in moves), and the turns a phrase;
//   peaks    where the highest and the lowest note fall (the phrase's first, middle or last third) and whether each is
//            reached once;
//   range    the semitones used;
//   leaps    a leap (more than 4 semitones) followed by a step back the other way, or not;
//   sequence an interval pattern of three moves repeated at once at another pitch (a sequence of the line's own).
//   node studies/76-continuo/tools/line-shapes.mjs [phrases] [out.json]   env WEIGHTS (the bridge's, JSON)
import fs from "fs";
import { realize, eighthsOf, rng, isHeldOut } from "../kairotic/realize.mjs";
const N = +(process.argv[2] || 150), out = process.argv[3], W = JSON.parse(process.env.WEIGHTS || "{}");
const VOICES = ["alto", "tenor", "bass"], E = 1e-6;
const P = JSON.parse(fs.readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter((p) => isHeldOut(p) && p.lines).slice(0, N);
const cut = (L, n) => L.filter(([on]) => on < n - E);

// one line's pitches (repeats merged) → its shape
export function shapeOf(L) {
  const ms = []; for (const [, m] of L) if (ms.at(-1) !== m) ms.push(m);
  const d = ms.slice(1).map((m, i) => m - ms[i]), runs = [];
  let run = 0, sign = 0, turns = 0;
  for (const x of d) { const s = Math.sign(x); if (s === sign) run++; else { if (run) runs.push(run); if (sign) turns++; run = 1; sign = s; } }
  if (run) runs.push(run);
  const hi = Math.max(...ms), lo = Math.min(...ms), third = (i) => (ms.length < 3 ? 1 : Math.min(2, Math.floor((3 * i) / ms.length)));
  let leaps = 0, recovered = 0;
  for (let i = 0; i + 1 < d.length; i++) if (Math.abs(d[i]) > 4) { leaps++; if (Math.sign(d[i + 1]) === -Math.sign(d[i]) && Math.abs(d[i + 1]) <= 2) recovered++; }
  let seqs = 0;
  for (let i = 0; i + 5 < d.length; i++) if (d[i] === d[i + 3] && d[i + 1] === d[i + 4] && d[i + 2] === d[i + 5] && d.slice(i, i + 3).some((x) => x)) { seqs++; i += 5; }
  return { notes: ms.length, moves: d.length, runs, turns, range: hi - lo, hiAt: third(ms.indexOf(hi)), loAt: third(ms.indexOf(lo)), hiOnce: ms.filter((m) => m === hi).length === 1, loOnce: ms.filter((m) => m === lo).length === 1, leaps, recovered, seqs };
}
const tally = () => Object.fromEntries(VOICES.map((v) => [v, { lines: 0, moves: 0, runs: [], turns: 0, range: 0, hiAt: [0, 0, 0], loAt: [0, 0, 0], hiOnce: 0, loOnce: 0, leaps: 0, recovered: 0, seqs: 0 }]));
const add = (t, s) => { t.lines++; t.moves += s.moves; t.runs.push(...s.runs); t.turns += s.turns; t.range += s.range; t.hiAt[s.hiAt]++; t.loAt[s.loAt]++; if (s.hiOnce) t.hiOnce++; if (s.loOnce) t.loOnce++; t.leaps += s.leaps; t.recovered += s.recovered; t.seqs += s.seqs; };
const T = { ours: tally(), his: tally() };
let done = 0;
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  P.forEach((p, i) => {
    const x = realize(p, { r: rng(300 + i), weights: W }); if (!x.satb) return;
    const e = eighthsOf(p, x, { r: rng(900 + i) }); if (!e) return;
    const n = p.satb.length;
    for (const v of VOICES) { add(T.ours[v], shapeOf(cut(e.lines[v], n))); add(T.his[v], shapeOf(cut(p.lines[v], n))); }
    done++; if (done % 10 === 0) process.stderr.write(`\r${done} phrases`);
  });
  process.stderr.write("\n");
  const pct = (a, b) => (b ? (100 * a / b).toFixed(1) : "—"), mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
  const share = (a, k) => pct(a.filter((x) => x >= k).length, a.length);
  console.log(`${done} phrases · ours / his`);
  const row = (label, f) => console.log(`  ${label.padEnd(40)} ${VOICES.map((v) => `${f(T.ours[v])} / ${f(T.his[v])}`.padEnd(30)).join("")}`);
  console.log(`  ${"".padEnd(40)} ${VOICES.map((v) => v.padEnd(30)).join("")}`);
  row("run length, mean (moves)", (t) => mean(t.runs).toFixed(2));
  row("runs of 3 moves or more (%)", (t) => share(t.runs, 3));
  row("runs of 4 or more (%)", (t) => share(t.runs, 4));
  row("turns a phrase", (t) => (t.turns / t.lines).toFixed(2));
  row("turns a move (%)", (t) => pct(t.turns, t.moves));
  row("range (semitones)", (t) => (t.range / t.lines).toFixed(1));
  row("highest note reached once (%)", (t) => pct(t.hiOnce, t.lines));
  row("lowest note reached once (%)", (t) => pct(t.loOnce, t.lines));
  row("highest in 1st / 2nd / 3rd third (%)", (t) => t.hiAt.map((x) => pct(x, t.lines)).join("·"));
  row("lowest in 1st / 2nd / 3rd third (%)", (t) => t.loAt.map((x) => pct(x, t.lines)).join("·"));
  row("leaps a phrase", (t) => (t.leaps / t.lines).toFixed(2));
  row("leap, then a step back (%)", (t) => pct(t.recovered, t.leaps));
  row("sequences a phrase", (t) => (t.seqs / t.lines).toFixed(3));
  if (out) fs.writeFileSync(out, JSON.stringify({ phrases: done, weights: W, ...T }, null, 1));
}
