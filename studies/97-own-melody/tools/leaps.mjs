// SPDX-License-Identifier: MPL-2.0
// Study 97 · do the leaps go on with a line that was left, how do the figures land, and does the beat stop short? To be read beside what is counted in
// the Orgelbüchlein (README). On chorales kept out of the counts, a note a quarter, two draws each, with the leaps and the whole beat weighed and without.
//   node studies/97-own-melody/tools/leaps.mjs [part/of, 1/12]
import * as C from "../kairotic/chorale.mjs";
import * as H from "../kairotic/harmony.mjs";
import * as L from "../kairotic/line.mjs";
import * as M from "../kairotic/motive.mjs";
import * as S from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { corpus } from "./steps.mjs";

const near = (a, b) => Math.abs(a - b) < 0.01, add = (m, k, n = 1) => (m[k] = (m[k] || 0) + n);
/** The notes of a voice, those tied being one: [{on, off, step}] in beats. */
const heard = (line) => { const out = []; for (const x of line) { if (x.midi == null) continue; const had = out.at(-1); if (x.tie && had) had.off = (x.at + x.len) / 2; else out.push({ on: x.at / 2, off: (x.at + x.len) / 2, step: L.step_of(x.midi, x.fifths) }); } return out; };
/** What each leap (a 4th or more, one of its notes shorter than a beat, not an octave) goes on with within two beats, and how the short notes land on a beat. */
export function count(ns, t = {}) {
  for (let i = 1; i < ns.length; i++) {
    const x = ns[i - 1], y = ns[i], d = y.step - x.step, a = Math.abs(d); if (y.on - x.off > 0.26 || Math.min(x.off - x.on, y.off - y.on) > 0.99) continue;
    if (near(y.on, Math.round(y.on)) && x.off - x.on < 0.51) { add(t, "lands"); add(t, a === 0 ? "on the same" : a === 1 ? "by step" : a === 2 ? "by 3rd" : "by leap"); }
    if (a < M.LEAP || a === 7) continue; add(t, "leaps");
    const mid = (x.step + y.step) / 2, there = (n) => (d > 0 ? n.step > mid : n.step < mid), after = ns[i + 1]; let had, then;
    for (let j = i - 2; j >= 0 && ns[j].off > y.on - 2; j--) if (there(ns[j])) { had = ns[j]; break; }
    for (let j = i + 1; j < ns.length && ns[j].on < y.on + 2; j++) if (!there(ns[j])) { then = ns[j]; break; }
    if (had) { add(t, "had"); if (Math.abs(had.step - y.step) === 1) add(t, "taken up"); if (had.step === y.step) add(t, "same"); }
    if (then) { add(t, "then"); if (Math.abs(then.step - x.step) === 1) add(t, "gone on"); }
    if (after && after.step - y.step === -Math.sign(d)) add(t, "back");
  }
  return t;
}
if (process.argv[1]?.endsWith("tools/leaps.mjs")) {
  const [part, of] = (process.argv[2] || "1/12").split("/").map(Number), BH = S.bass_habits(await loadExamples()), kinds = { "not weighed": { lines: false, together: false }, "weighed": {} }, T = {};
  let n = 0; for (const k in kinds) T[k] = { inner: {}, bass: {}, beats: {} };
  for (const m of C.melodies(corpus()).filter((_, i) => i % of === part - 1)) {
    const c = C.chorale(m, 1), plan = C.plan(c, {}, null); if (plan.some((p) => !p)) continue;
    const r = C.compose(BH, c, plan, { seeds: plan.map(() => 1) }); if (!r.setting?.voices) continue; n++;
    const P = r.piece, base = { manner: "varied", motives: P.motives.map((_, i) => i).slice(0, C.USED), stock: M.stock(P, r), links: C.LINKS }, counter = M.counters(P, base.stock, base)[0]?.id, end = c.T - c.phrases.at(-1).last;
    for (const k in kinds) {
      const W = M.world(P, r, {}, { ...base, ...kinds[k], counter }), t = T[k];
      for (let d = 1; d <= 2; d++) {
        const F = M.draw(W, H.random(d)), x = M.filled(r, F), cells = [{}, {}, {}, {}];
        x.lines.slice(1).forEach((l, i) => count(heard(l), i === 2 ? t.bass : t.inner));
        for (let q = 0; q < end; q++) {
          const all = [0, 1, 2, 3].map((j) => (x.lines.some((l) => l.some((z) => z.midi != null && !z.tie && near(z.at, 2 * q + j / 2))) ? "x" : "-")).join("");
          add(t.beats, "n"); if (all.endsWith("-")) add(t.beats, "empty"); if (all === "xxx-") add(t.beats, "stuck");
          for (const f of [F[q], F[q].with]) if (f && f.id !== "none") { cells[f.voice][q] = `${f.rhythm} ${f.moves.map(Math.sign)}`; if (f.rhythm === "xxx-") { add(t.beats, "anapests"); if (all === "xxxx") add(t.beats, "covered"); } }
        }
        for (let q = 0; q + 7 <= end; q += 7) { const xs = cells.flatMap((v) => [0, 1, 2, 3, 4, 5, 6].map((i) => v[q + i]).filter(Boolean)); add(t.beats, "windows"); add(t.beats, "shapes", new Set(xs).size); }
        for (const v of cells) for (let q = 0; q + 1 < end; q++) if (v[q] && v[q + 1]) { add(t.beats, "next"); if (v[q] === v[q + 1]) add(t.beats, "again"); }
      }
    }
  }
  const pct = (a = 0, b) => Math.round((100 * a) / b) + " %";
  console.log(`${n} chorales`);
  for (const [k, t] of Object.entries(T)) {
    console.log(`${k}: ${t.beats.n} beats`);
    for (const v of ["inner", "bass"]) { const x = t[v]; console.log(`  ${v}: ${x.leaps} leaps, taken up by step ${pct(x["taken up"], x.had)}, on the same note ${pct(x.same, x.had)}; the line left goes on ${pct(x["gone on"], x.then)}; turns back ${pct(x.back, x.leaps)}; lands by step ${pct(x["by step"], x.lands)}, 3rd ${pct(x["by 3rd"], x.lands)}, leap ${pct(x["by leap"], x.lands)}`); }
    const b = t.beats; console.log(`  the beat: its last sixteenth empty ${pct(b.empty, b.n)}, all together xxx- ${((100 * (b.stuck || 0)) / b.n).toFixed(1)} %; a voice's anapests covered ${pct(b.covered, b.anapests)}; in 7 beats ${(b.shapes / b.windows).toFixed(1)} rhythms and shapes; a voice says the same again ${pct(b.again, b.next)}`);
  }
  if (process.env.JSON_OUT) (await import("node:fs")).writeFileSync(process.env.JSON_OUT, JSON.stringify(T));
}
