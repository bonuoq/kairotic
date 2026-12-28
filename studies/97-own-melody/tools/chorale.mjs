// SPDX-License-Identifier: MPL-2.0
// Study 97 · whole chorales, measured on those kept out of the counts (one in five): is Bach's close among those offered, and first?
// does each phrase find a harmony and voices? where does it begin, and where does it turn to its own key? Draws one plan of Bach's most
// frequent closes and, beside it, one with Bach's own.
//   node studies/97-own-melody/tools/chorale.mjs [quarters a note lasts: 1, 2 or 4] [draws]
import * as C from "../kairotic/chorale.mjs";
import * as H from "../kairotic/harmony.mjs";
import * as S from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { corpus } from "./steps.mjs";
import { closes } from "./plan.mjs";

const length = Number(process.argv[2] || 1), draws = Number(process.argv[3] || 2), pct = (a, b) => (b ? Math.round((100 * a) / b) : 0) + " %";
const BH = S.bass_habits(await loadExamples()), ms = C.melodies(corpus()), his = new Map();
for (const x of closes(corpus())) if (x.close) (his.get(x.chorale) ?? his.set(x.chorale, []).get(x.chorale)).push(x);
let offered = 0, first = 0, onFirst = 0, on = 0, seen = 0;
const make = () => ({ chorales: 0, stuck: 0, voiced: 0, clean: 0, phrases: 0, sung: 0, turns: 0, old: 0, where: [], back: 0, of: 0, chords: 0, beats: 0, inside: 0, ms: 0 }), A = make(), B = make();
function measure(T, c, plan) {
  if (plan.some((p) => !p)) return;
  for (let s = 1; s <= draws; s++) {
    const t = performance.now(), r = C.compose(BH, c, plan, { seeds: plan.map(() => s) }); T.ms = Math.max(T.ms, performance.now() - t); T.chorales++;
    if (r.stuck !== undefined) { T.stuck++; continue; }
    if (r.setting.voices) T.voiced++; if (r.sung === "clean") T.clean++;
    const back = H.going_back(r.ids); T.back += back.back; T.of += back.of; T.chords += r.chords.length; T.beats += c.T;
    c.phrases.forEach((ph, i) => {
      T.phrases++; if (r.phrases[i].sung) T.sung++;
      const xs = r.chords.filter((x) => x.phrase === i), at = xs.findIndex((x) => x.read), from = i ? plan[i - 1].key.name : c.home.name;
      if (at >= 0) T.inside++; if (from === plan[i].key.name) return; T.turns++; if (at >= 0) { T.old++; T.where.push((xs[at + 1].slot - xs[0].slot) / (ph.T - ph.last)); }
    });
  }
}
for (const m of ms) {
  const c = C.chorale(m, length), plan = C.plan(c, {}, null), bach = c.phrases.map((ph, i) => {
    const h = (his.get(Number(m.id.slice(8))) || [])[i], cs = C.closes(c, i); if (!h || (his.get(Number(m.id.slice(8))) || []).length !== c.phrases.length) return null;
    const [far, mode, a, b] = h.close.split(" "), x = cs.find((k) => k.key.tonic - c.home.tonic === Number(far) && k.key.mode === mode && k.id.endsWith(` ${a} ${b}`)); seen++; if (x) offered++; if (x && x === cs[0]) first++;
    // the chord it closes on, whatever the key it is heard in
    const f = H.chords_in(H.key_named(c.home, Number(far), mode)).find((k) => k.own === b); if (f) { const same = (k) => k.root === f.tones[0] && k.minor === (f.tones[1] - f.tones[0] === -3); if (cs.some(same)) on++; if (cs[0] && same(cs[0])) onFirst++; }
    return x || null;
  });
  measure(A, c, plan); measure(B, c, bach);
}
console.log(`${ms.length} chorales, a note of the chorale ${length} quarter${length > 1 ? "s" : ""}, ${draws} draws each`);
console.log(`Bach's close (${seen} phrases): offered ${pct(offered, seen)}, the first of all ${pct(first, seen)}; the chord he closes on: offered ${pct(on, seen)}, of the first ${pct(onFirst, seen)}`);
for (const [name, T] of [["with the most frequent closes", A], ["with Bach's own, where all are offered", B]]) {
  T.where.sort((a, b) => a - b);
  console.log(`${name}: ${T.chorales} drawn, ${T.stuck} with no way; voices ${pct(T.voiced, T.chorales - T.stuck)}, a bass they go with everywhere ${pct(T.clean, T.chorales - T.stuck)}; phrases drawn with voices ${pct(T.sung, T.phrases)}
  a phrase that closes in another key than the last (${T.turns}) begins in the old one ${pct(T.old, T.turns)}, and leaves it at ${(T.where[T.where.length >> 1] ?? 0).toFixed(2)} of the way (median)
  chords a beat ${(T.chords / T.beats).toFixed(2)}; goes back to the chord just left ${pct(T.back, T.of)}; the slowest ${Math.round(T.ms)} ms`);
}
