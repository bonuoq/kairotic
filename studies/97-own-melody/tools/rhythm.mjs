// SPDX-License-Identifier: MPL-2.0
// Study 97 · does the harmony go by the figuration's beat? Over phrases of the chorales the steps were not counted on, with the
// phrase's own melody four, eight or sixteen times quicker, one statement and as many as go in: the chords there are with the number
// recommended, how many change off the beat, how often the harmony goes back, and whether voices are found.
//   node studies/97-own-melody/tools/rhythm.mjs [part/of, 1/1] [4|8|16]
import * as h from "../kairotic/harmony.mjs";
import * as p from "../kairotic/prelude.mjs";
import * as s from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { corpus } from "./steps.mjs";

const [part, of] = (process.argv[2] || "1/1").split("/").map(Number), rates = process.argv[3] ? [Number(process.argv[3])] : [4, 8, 16], BH = s.bass_habits(await loadExamples());
const T = Object.fromEntries(rates.flatMap((r) => [r + " one", r + " all"]).map((k) => [k, { phrases: 0, notes: 0, chords: 0, wanted: 0, changes: 0, off: 0, back: 0, of: 0, voices: 0, clean: 0, tried: 0 }]));
corpus().filter((x) => x.chorale % 5 === 0 && x.satb.length >= 3).filter((_, i) => i % of === part - 1).forEach((x, i) => {
  const q = p.chorale_phrase(x), P = p.phrase(q, null); if (!P.close) return; const src = p.source(P, q);
  for (const rate of rates) {
    const all = []; let left = p.forms.filter((f) => f.rate === rate).flatMap((f) => p.places(P, f, src, [], {}, null)).filter((c) => !c.refused);
    while (left.length && all.length < 12) {
      all.push(p.statement(left.reduce((a, b) => (b.likenesses.length > a.likenesses.length ? b : a)).id, [src]));
      const before = p.question(P, all, {}), K = h.counted(before); left = left.map((c) => p.place(P, p.statement(c.id, [src]), all, before, K)).filter((c) => !c.refused);
    }
    if (!all.length) continue;
    for (const [placed, t] of [[all.slice(0, 1), T[rate + " one"]], [all, T[rate + " all"]]]) {
      const want = p.usual_number(P, placed), r = p.compose(BH, P, placed, {}, want, false, i + 1), Q = p.question(P, placed, {}); if (!r) continue;
      t.phrases++; t.notes += P.T / 4; t.wanted += want; t.chords += r.chords.length; t.tried += r.tried;
      // (off the beat: halfway through a half note, where a statement eight times quicker goes)
      r.chords.slice(1).forEach((c) => { if (c.slot % 2 === 0 && Q.rhythm[c.slot + 1] === 0) return; t.changes++; if (Q.rhythm[c.slot] < 1) t.off++; });
      t.back += r.back.back; t.of += r.back.of; if (r.setting.voices) { t.voices++; if (!r.warnings.length) t.clean++; }
    }
  }
});
console.log(JSON.stringify(T));
