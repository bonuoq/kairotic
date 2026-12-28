// SPDX-License-Identifier: MPL-2.0
// Study 97 · how many notes of the alto and the tenor are late, or stay, and what the rest of the figures make of it? To be read beside what is counted in
// the Orgelbüchlein (README). On the chorales kept out of the counts, a note a quarter, two draws each, with the nuances and without.
//   node studies/97-own-melody/tools/nuance.mjs [part/of, 3/3: the 24 that the rates were not set on]
import * as C from "../kairotic/chorale.mjs";
import * as H from "../kairotic/harmony.mjs";
import * as L from "../kairotic/line.mjs";
import * as M from "../kairotic/motive.mjs";
import * as N from "../kairotic/nuance.mjs";
import * as S from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { corpus } from "./steps.mjs";

const near = (a, b) => Math.abs(a - b) < 0.01, pc = (m) => ((m % 12) + 12) % 12;
const heard = (line) => { const out = []; for (const x of line) { if (x.midi == null) continue; const had = out.at(-1); if (x.tie && had) had.off = (x.at + x.len) / 2; else out.push({ on: x.at / 2, off: (x.at + x.len) / 2, midi: x.midi, step: L.step_of(x.midi, x.fifths) }); } return out; };
/** An inner voice's notes that are held over a beat into a chord whose triad does not have them, as in Bach: suspensions, by the note they go to, and 7ths. triad: beat -> [root, 3rd, 5th]. */
export function late(ns, triad, t = {}) {
  const add = (k) => (t[k] = (t[k] || 0) + 1);
  ns.forEach((n, i) => { for (let b = Math.ceil(n.on + 0.01); b < n.off - 0.01; b++) {
    const c = triad(b), was = triad(b - 0.25); if (!c || !was || c.includes(pc(n.midi)) || !was.includes(pc(n.midi))) continue;
    if ([10, 11].includes(pc(n.midi - c[0]))) { add("seventh"); if (ns.some((m) => m.on > b && m.on < b + 2.01 && m.step === n.step - 1)) add("goes down"); }
    else if (ns[i + 1]?.step === n.step - 1) { add("suspension"); const to = c.indexOf(pc(ns[i + 1].midi)); add(["to the root", "to the 3rd", "to the 5th"][to] ?? "to another"); }
  } });
  return t;
}
if (process.argv[1]?.endsWith("tools/nuance.mjs")) {
  const [part, of] = (process.argv[2] || "3/3").split("/").map(Number), BH = S.bass_habits(await loadExamples()), T = { none: {}, bach: {} }, add = (t, k, n = 1) => (t[k] = (t[k] || 0) + n), pcf = (f) => pc(f * 7); let n = 0;
  for (const m of C.melodies(corpus()).filter((_, i) => i % of === part - 1)) {
    const c = C.chorale(m, 1), plan = C.plan(c, {}, null); if (plan.some((p) => !p)) continue;
    const r0 = C.compose(BH, c, plan, { seeds: plan.map(() => 1) }); if (!r0.setting?.voices) continue; n++;
    const P = r0.piece, by = Object.fromEntries(P.chords.map((x) => [x.id, x.tones.slice(0, 3).map(pcf)])), triad = (b) => by[r0.ids[Math.floor(b + 0.001)]], end = c.T - c.phrases.at(-1).last;
    for (const amount in T) for (let d = 1; d <= 2; d++) {
      const r = N.nuanced(P, r0, { amount, seed: d }), t = T[amount], how = { manner: "varied", motives: P.motives.map((_, i) => i).slice(0, C.USED), stock: M.stock(P, r), links: C.LINKS };
      const x = M.filled(r, M.draw(M.world(P, r, {}, { ...how, counter: M.counters(P, how.stock, how)[0]?.id }), H.random(d)));
      add(t, "beats", c.T); add(t, "moving", end); [1, 2].forEach((v) => late(heard(x.lines[v]), triad, t));
      for (let q = 0; q < end; q++) { const all = [0, 1, 2, 3].map((j) => (x.lines.some((l) => l.some((z) => z.midi != null && !z.tie && near(z.at, 2 * q + j / 2))) ? "x" : "-")).join(""); add(t, "sixteenths", [...all].filter((s) => s === "x").length); if (all.endsWith("-")) add(t, "empty"); if (all === "xxx-") add(t, "stuck"); }
      for (let q = 0; q < c.T; q++) { const set = [0, 1, 2, 3].flatMap((v) => x.lines[v].filter((z) => z.midi != null && z.at < 2 * q + 2 && z.at + z.len > 2 * q).map((z) => pc(z.midi))); if (!set.includes(triad(q)[1])) add(t, "no 3rd"); }
      add(t, "motives", (r.nuances || []).filter((o) => o.motive).length);
    }
  }
  if (process.env.JSON_OUT) (await import("node:fs")).writeFileSync(process.env.JSON_OUT, JSON.stringify(T));
  console.log(`${n} chorales, every 100 beats`);
  for (const [k, t] of Object.entries(T)) { const p = (x, b = t.beats) => ((100 * (t[x] || 0)) / b).toFixed(1);
    console.log(`${k}: ${t.beats} beats. Suspensions ${p("suspension")} (to the root ${p("to the root")}, the 3rd ${p("to the 3rd")}, the 5th ${p("to the 5th")}); held 7ths ${p("seventh")}, ${p("goes down", t.seventh || 1)} % a step below within two beats; figured with a motive ${p("motives")}. Sixteenths where something begins ${(100 * t.sixteenths / t.moving / 4).toFixed(0)} %, the last one empty ${p("empty", t.moving)}, all together xxx- ${p("stuck", t.moving)}; chords with no 3rd ${p("no 3rd")}`); }
}
