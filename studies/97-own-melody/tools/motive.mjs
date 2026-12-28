// SPDX-License-Identifier: MPL-2.0
// Study 97 · how the voices move with the phrase's motives: over phrases of the chorales the steps were not counted on, with one statement
// four times quicker, how many beats a figure fits, how strict and how varied it is and which voice has it, to be read beside what is
// counted in Bach (README). Four draws a phrase.
//   node studies/97-own-melody/tools/motive.mjs [part/of, 1/1] [varied | airy | running] [first: only the first motive; two: with the countermotive that goes on both sides the most]
import * as h from "../kairotic/harmony.mjs";
import * as p from "../kairotic/prelude.mjs";
import * as m from "../kairotic/motive.mjs";
import * as s from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { corpus } from "./steps.mjs";

const [part, of] = (process.argv[2] || "1/1").split("/").map(Number), manner = process.argv[3] || "varied", first = process.argv[4] === "first", two = process.argv[4] === "two", BH = s.bass_habits(await loadExamples());
const T = { phrases: 0, motives: 0, beats: 0, filled: 0, same: 0, turned: 0, near: 0, exact: 0, next: 0, voice: 0, rhythm: 0, shape: 0, alto: 0, tenor: 0, bass: 0, steps: 0, moves: 0, options: 0, ms: 0, sevens: 0, rhythms: 0, shapes: 0, xxxx: 0, "x-x-": 0, "x-xx": 0, "xxx-": 0, "x--x": 0, "-xxx": 0, pairs: 0, under: 0, full: 0, equal: 0, together: 0, sweet: 0, both: 0, kept: 0, over: 0, fits: 0, sides: 0, free: 0 };
const shape = (f) => f.moves.map(Math.sign).join();
corpus().filter((x) => x.chorale % 5 === 0 && x.satb.length >= 3).filter((_, i) => i % of === part - 1).forEach((x, i) => {
  const q = p.chorale_phrase(x), P = p.phrase(q, null); if (!P.close) return;
  const src = p.source(P, q), c = p.forms.filter((f) => f.rate === 4).flatMap((f) => p.places(P, f, src, [], {}, null)).find((c) => !c.refused), st = c ? [p.statement(c.id, [src])] : [];
  const r = p.compose(BH, P, st, {}, p.usual_number(P, st), false, i + 1); if (!r || !r.setting.voices) return;
  const t = performance.now(), S = m.stock(P, r), best = two ? m.counters(P, S, { manner })[0] : null, W = m.world(P, r, {}, first ? { manner, motives: [0], stock: S } : { manner, stock: S, counter: best?.id }); T.ms += performance.now() - t; T.phrases++; T.motives += W.motives.length; if (best) { T.fits += best.of; T.sides += Math.min(best.under, best.over); } if (!W.motives.length) return;
  for (let d = 0; d < 4; d++) {
    const F = m.draw(W, h.random(9 * i + d + 1)).slice(0, P.T - P.last), some = (f) => f && f.id !== "none";
    F.forEach((f, k) => {
      T.beats++; T.options += W.beats[k].length - 1; if (!some(f)) return;
      T.filled++; T[f.kind]++; T[f.rhythm]++; if (f.exact) T.exact++; T[m.voice_words[f.voice]]++; T.moves += f.moves.length; T.steps += f.moves.filter((d) => Math.abs(d) === 1).length;
      if (f.kind === "free") T.free++;
      if (f.with) {
        const c = f.with, x = f.sounds, y = c.sounds; T.pairs++; if (f.voice < c.voice) T.under++; if (c.rhythm === f.rhythm) T.equal++;
        const n = [0, 1, 2, 3]; if (n.every((i) => x.struck[i] || y.struck[i])) T.full++;
        for (const i of n) if (x.struck[i] && y.struck[i]) { T.together++; if ([3, 4, 8, 9].includes(Math.abs(x.midi[i] - y.midi[i]) % 12)) T.sweet++; }
        const e = F[k + 1]; if (e?.with) { T.both++; if (e.voice === f.voice && e.with.voice === c.voice) T.kept++; if (e.voice === c.voice && e.with.voice === f.voice) T.over++; }
      }
      const g = F[k + 1]; if (some(g)) { T.next++; if (g.voice === f.voice) { T.voice++; if (g.rhythm === f.rhythm) { T.rhythm++; if (shape(f) === shape(g)) T.shape++; } } }
      const w = F.slice(k, k + 7); if (w.length === 7 && w.every((g) => some(g) && g.voice === f.voice)) { T.sevens++; T.rhythms += new Set(w.map((g) => g.rhythm)).size; T.shapes += new Set(w.map((g) => g.rhythm + shape(g))).size; }
    });
  }
});
console.log(JSON.stringify(T));
