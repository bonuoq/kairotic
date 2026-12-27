// SPDX-License-Identifier: MPL-2.0
// Study 97 · how often alto, tenor and bass are found round a statement of the line, and with how many warnings, over the
// phrases of the chorales the steps were not counted on: for each, the first place that fits and the last, of the
// forms four, eight and sixteen times quicker.
//   node studies/97-own-melody/tools/voices.mjs [part/of, 1/1]
import * as p from "../kairotic/prelude.mjs";
import * as s from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { corpus } from "./steps.mjs";

const [part, of] = (process.argv[2] || "1/1").split("/").map(Number), BH = s.bass_habits(await loadExamples());
const T = Object.fromEntries([4, 8, 16].map((r) => [r, { ways: 0, voices: 0, clean: 0, parallel: 0, crossing: 0, tried: 0 }]));
for (const x of corpus().filter((x) => x.chorale % 5 === 0 && x.satb.length >= 3).filter((_, i) => i % of === part - 1)) {
  const q = p.chorale_phrase(x), P = p.phrase(q, null); if (!P.close) continue;
  const src = p.source(P, q);
  for (const [rate, n] of Object.entries(T)) {
    const fit = p.forms.filter((f) => f.rate === Number(rate)).flatMap((f) => p.places(P, f, src, [], {}, null)).filter((c) => !c.refused); if (!fit.length) continue;
    for (const c of new Set([fit[0], fit.at(-1)])) {
      const st = p.statement(c.id, [src]), r = p.compose(BH, P, [st], {}, p.usual_number(P, [st]), false, 1), says = (rule) => r.warnings.some((w) => w.rule === rule);
      n.ways++; n.tried += r.tried; if (!r.setting.voices) continue;
      n.voices++; if (!r.warnings.length) n.clean++; if (says("voices/parallel")) n.parallel++; if (says("voices/crossing")) n.crossing++;
    }
  }
}
console.log(JSON.stringify(T));
