// SPDX-License-Identifier: MPL-2.0
// Study 97 · does the line turn the harmony? How often the harmony goes back to the chord it has just left (A B A), over the
// phrases of the chorales the steps were not counted on: the likeliest way and drawn ones, with no line, with one
// statement of the phrase's own melody, four or eight times quicker, and with statements placed until no more go in. The same phrases, and the same number of chords, in every row.
//   node studies/97-own-melody/tools/measure.mjs [chords a note, 1.5] [part/of, 1/1]
import * as h from "../kairotic/harmony.mjs";
import * as p from "../kairotic/prelude.mjs";
import * as l from "../kairotic/line.mjs";
import { corpus, chain } from "./steps.mjs";

const perNote = Number(process.argv[2] || 1.5), DRAWS = 8;
const part = (process.argv[3] || "1/1").split("/").map(Number);
const phrases = corpus().filter((x) => x.chorale % 5 === 0 && x.satb.length >= 3).filter((_, i) => i % part[1] === part[0] - 1), T = {}, seen = { phrases: 0, close: 0, any: 0, x4: 0, x8: 0, cover: 0, fills: 0, placed: 0 };
const add = (k, r) => { const t = (T[k] ??= { back: 0, of: 0, stuck: 0, n: 0 }); t.back += r.back; t.of += r.of; t.n++; };
const nearest = (W, n) => W.numbers.reduce((a, b) => (Math.abs(b.number - n) < Math.abs(a.number - n) ? b : a)).number;
let seed = 1;
for (const x of phrases) {
  seen.phrases++;
  const P = p.phrase(p.chorale_phrase(x)); if (!P.close) continue; seen.close++;
  const src = p.source(P, p.chorale_phrase(x)), total = 2 * P.T;
  const cells = p.forms.filter((f) => f.rate <= 8).flatMap((f) => p.places(P, f, src, [], {}, null).filter((c) => !c.refused).map((c) => ({ ...c, rate: f.rate })));
  if (!cells.length) continue; seen.any++; if (cells.some((c) => c.rate === 4)) seen.x4++; if (cells.some((c) => c.rate === 8)) seen.x8++;
  const best = (cs) => cs.reduce((a, b) => (b.likenesses.length > a.likenesses.length ? b : a)), one = [p.statement(best(cells).id, [src])], many = [];
  // until no more go in: each time the one with most likenesses
  let left = cells;
  while (left.length && many.length < 12) {
    many.push(p.statement(best(left).id, [src]));
    const before = p.question(P, many, {}); // (what did not go in before does not now)
    left = left.map((c) => p.place(P, p.statement(c.id, [src]), many, before)).filter((c) => !c.refused);
  }
  seen.fills++; seen.placed += many.length; seen.cover += many.reduce((a, s) => { const y = l.sounds(s, src.notes, P.cantus, P.key); return a + y.end - s.at; }, 0) / total;
  const Ws = { "no line": h.world(p.question(P, [], {})), "one statement": h.world(p.question(P, one, {})), "as many as go in": h.world(p.question(P, many, {})) };
  const want = Math.round(perNote * P.cantus.length), n = nearest(Ws["as many as go in"], want);
  if (!Object.values(Ws).every((W) => W.numbers.some((y) => y.number === n))) continue;
  for (const [k, W] of Object.entries(Ws)) {
    add(k + ", the likeliest way", h.going_back(h.way(W, n, true)));
    const rnd = h.random(seed++); for (let i = 0; i < DRAWS; i++) add(k + ", drawn", h.going_back(h.way(W, n, false, rnd)));
  }
  const c = chain(x).chords.filter((y) => y); let b = 0; for (let i = 2; i < c.length; i++) if (c[i] === c[i - 2]) b++; add("Bach, the same phrases", { back: b, of: Math.max(0, c.length - 2) });
}
const pct = (a, b) => (100 * a / b).toFixed(1) + " %";
console.log(`${seen.phrases} phrases of the held-out chorales; ${seen.close} with a close counted; the phrase's own melody goes in ${seen.any} (${pct(seen.any, seen.phrases)}): four times quicker in ${seen.x4}, eight times in ${seen.x8}`);
console.log(`as many as go in: ${(seen.placed / seen.fills).toFixed(1)} statements a phrase, over ${pct(seen.cover, seen.fills)} of it`);
console.log(`\ngoes back to the chord it has just left, about ${perNote} chords a note:`);
for (const [k, t] of Object.entries(T)) console.log(`  ${k.padEnd(38)} ${pct(t.back, t.of).padStart(7)}  (${t.of} successions of three)`);
