// SPDX-License-Identifier: MPL-2.0
// Study 97 · how the voices move in a whole chorale, to be read beside what is counted in the Orgelbüchlein (README): at the joins and
// elsewhere, and in the first phrase, the middle ones and the last. On chorales kept out of the counts, a note a quarter, three draws each.
//   node studies/97-own-melody/tools/moving.mjs [part/of, 1/12] [how many of the pairs are free links]
import * as C from "../kairotic/chorale.mjs";
import * as H from "../kairotic/harmony.mjs";
import * as M from "../kairotic/motive.mjs";
import * as S from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { corpus } from "./steps.mjs";

const [part, of] = (process.argv[2] || "1/12").split("/").map(Number), BH = S.bass_habits(await loadExamples());
const T = { chorales: 0, phrases: 0, motives: 0, beats: 0, still: 0, two: 0, links: 0, filled: 0, sixteenths: 0, joins: 0, joinFilled: 0, joinSixteenths: 0, joinStill: 0, first: [0, 0], middle: [0, 0], last: [0, 0], ms: 0 };
for (const m of C.melodies(corpus()).filter((_, i) => i % of === part - 1)) {
  const c = C.chorale(m, 1), plan = C.plan(c, {}, null); if (plan.some((p) => !p)) continue;
  const r = C.compose(BH, c, plan, { seeds: plan.map(() => 1) }); if (!r.setting?.voices) continue;
  const t = performance.now(), P = r.piece, how = { manner: "varied", motives: P.motives.map((_, i) => i).slice(0, C.USED), stock: M.stock(P, r), links: Number(process.argv[3] ?? C.LINKS) }, W = M.world(P, r, {}, { ...how, counter: M.counters(P, how.stock, how)[0]?.id });
  T.ms = Math.max(T.ms, performance.now() - t); T.chorales++; T.phrases += plan.length; T.motives += P.motives.length;
  for (let d = 1; d <= 3; d++) {
    const F = M.draw(W, H.random(d)), lines = M.filled(r, F).lines, begins = new Set(lines.slice(1).flatMap((l) => l.filter((n) => n.midi !== null && !n.tie).map((n) => n.at)));
    c.phrases.forEach((ph, i) => {
      const where = i === 0 ? "first" : i === plan.length - 1 ? "last" : "middle", end = ph.from + ph.T - (i === plan.length - 1 ? ph.last : 0);
      for (let q = ph.from; q < end; q++) {
        const f = F[q], join = i < plan.length - 1 && q >= ph.from + ph.T - ph.last, k = [0, 0.5, 1, 1.5].filter((x) => begins.has(2 * q + x)).length, v = f.id === "none" ? 0 : f.with ? 2 : 1;
        T.beats++; T.sixteenths += 4; T.filled += k; if (!v) T.still++; if (v === 2) T.two++; if (f.kind === "free") T.links++; T[where][0] += v; T[where][1]++;
        if (join) { T.joins++; T.joinSixteenths += 4; T.joinFilled += k; if (!v) T.joinStill++; }
      }
    });
  }
}
const pct = (a, b) => Math.round((100 * a) / b) + " %";
console.log(`${T.chorales} chorales, ${T.phrases} phrases, ${(T.motives / T.chorales).toFixed(1)} motives each, ${C.USED} at work; ${T.beats} beats
something begins on ${pct(T.filled, T.sixteenths)} of the sixteenths; under the last note of a phrase, ${pct(T.joinFilled, T.joinSixteenths)} (${T.joins} joins); nothing moves on ${pct(T.still, T.beats)} of the beats, under those last notes ${pct(T.joinStill, T.joins)}
two voices move on ${pct(T.two, T.beats)}; free links ${pct(T.links, T.beats)}; of the voices that move, in no motive ${pct(2 * T.links, 2 * T.two + (T.beats - T.still - T.two))}
moving voices a beat: first phrase ${(T.first[0] / T.first[1]).toFixed(2)}, middle ${(T.middle[0] / T.middle[1]).toFixed(2)}, last ${(T.last[0] / T.last[1]).toFixed(2)}; the slowest ${Math.round(T.ms)} ms`);
