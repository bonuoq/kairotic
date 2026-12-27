// SPDX-License-Identifier: MPL-2.0
// Study 97 · how the voices move with the phrase's motive: over phrases of the chorales the steps were not counted on, with one statement
// four times quicker, how many beats a figure fits, how strict it is and which voice has it, to be read beside what is counted in
// Bach (README).
//   node studies/97-own-melody/tools/motive.mjs [part/of, 1/1]
import * as h from "../kairotic/harmony.mjs";
import * as p from "../kairotic/prelude.mjs";
import * as m from "../kairotic/motive.mjs";
import * as s from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { corpus } from "./steps.mjs";

const [part, of] = (process.argv[2] || "1/1").split("/").map(Number), BH = s.bass_habits(await loadExamples());
const T = { phrases: 0, motive: 0, beats: 0, filled: 0, same: 0, turned: 0, near: 0, exact: 0, next: 0, stays: 0, alto: 0, tenor: 0, bass: 0, steps: 0, moves: 0, options: 0, ms: 0 };
corpus().filter((x) => x.chorale % 5 === 0 && x.satb.length >= 3).filter((_, i) => i % of === part - 1).forEach((x, i) => {
  const q = p.chorale_phrase(x), P = p.phrase(q, null); if (!P.close) return;
  const src = p.source(P, q), c = p.forms.filter((f) => f.rate === 4).flatMap((f) => p.places(P, f, src, [], {}, null)).find((c) => !c.refused), st = c ? [p.statement(c.id, [src])] : [];
  const r = p.compose(BH, P, st, {}, p.usual_number(P, st), false, i + 1); if (!r || !r.setting.voices) return;
  T.phrases++; const t = performance.now(), W = m.world(P, r, {}); T.ms += performance.now() - t; if (!W.motive) return; T.motive++;
  const F = m.draw(W, h.random(i + 1)), last = P.T - P.last;
  F.slice(0, last).forEach((f, k) => {
    T.beats++; T.options += W.beats[k].length - 1; if (f.id === "none") return;
    T.filled++; T[f.kind]++; if (f.exact) T.exact++; T[m.voice_words[f.voice]]++; T.moves += f.moves.length; T.steps += f.moves.filter((d) => Math.abs(d) === 1).length;
    const g = F[k + 1]; if (g && g.id !== "none") { T.next++; if (g.voice === f.voice) T.stays++; }
  });
});
console.log(JSON.stringify(T));
