// SPDX-License-Identifier: MPL-2.0
// Study 97 · the notes that a chorale's melody has inside a quarter: which of them the chord of that quarter has, in Bach's chorales (but one in
// five, kept out) and in what is drawn here on those kept out, a note a quarter, two draws each. It is what LEANS (engine/harmony.cljc) is set by.
//   node studies/97-own-melody/tools/inside.mjs
import * as C from "../kairotic/chorale.mjs";
import * as S from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { corpus, chordOf } from "./steps.mjs";

const TONES = { M: [0, 4, 7], m: [0, 3, 7], d: [0, 3, 6], s: [0, 4, 7, 10] }, has = (c, m) => !!c && TONES[c.q].includes((((m - c.r) % 12) + 12) % 12);
const bach = { both: 0, first: 0, second: 0, none: 0 }, ours = { both: 0, first: 0, second: 0 };
let phrases = 0, some = 0;
for (const p of corpus()) {
  if (p.chorale % 5 === 0) continue;
  const { soprano, ...low } = p.lines, at = (line, t) => line.find((n) => n[0] <= t + 1e-6 && n[0] + n[2] > t + 1e-6)?.[1]; let any = false; phrases++;
  for (let q = 0; q < p.satb.length; q++) {
    const inner = soprano.filter((n) => n[0] > q + 1e-6 && n[0] < q + 1 - 1e-6); if (!inner.length) continue; any = true;
    // the chord of the other voices on the beat, with both notes if that makes one, else with the first, else with the last
    const a = at(soprano, q), b = inner.at(-1)[1], under = ["alto", "tenor", "bass"].map((v) => at(low[v], q)).filter((m) => m !== undefined), of = (...ns) => chordOf([...under, ...ns]), all = of(a, b);
    bach[has(all, a) && has(all, b) ? "both" : has(of(a), a) ? "first" : has(of(b), b) ? "second" : "none"]++;
  }
  if (any) some++;
}
const BH = S.bass_habits(await loadExamples());
for (const m of C.melodies(corpus())) {
  const c = C.chorale(m, 1), plan = C.plan(c, {}, null);
  for (const seed of [1, 2]) { const r = C.compose(BH, c, plan, { seeds: plan.map((_, i) => 7 * seed + i) }); if (r.stuck === undefined) for (const k of r.leans) if (k) ours[k]++; }
}
const say = (T) => { const n = T.both + T.first + T.second; return `both ${Math.round((100 * T.both) / n)} %, the first ${Math.round((100 * T.first) / n)} %, only the last ${Math.round((100 * T.second) / n)} % (${n})`; };
console.log(`${some} of ${phrases} phrases have notes inside a quarter\nBach: ${say(bach)}; no chord read in ${bach.none} more\nhere: ${say(ours)}`);
