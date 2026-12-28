// SPDX-License-Identifier: MPL-2.0
// Study 97 · how many double neighbours, appoggiaturas and 7ths by leap do the figures have? To be read beside what is counted in the Orgelbüchlein (README).
// On the chorales kept out of the counts, a note a quarter, three draws each, with the nuances, and with the graces and without.
//   node studies/97-own-melody/tools/graces.mjs [part/of, 3/3: the 24 that the weights were not set on]
import * as C from "../kairotic/chorale.mjs";
import * as H from "../kairotic/harmony.mjs";
import * as M from "../kairotic/motive.mjs";
import * as N from "../kairotic/nuance.mjs";
import * as S from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { corpus } from "./steps.mjs";

const [part, of] = (process.argv[2] || "3/3").split("/").map(Number), BH = S.bass_habits(await loadExamples()), T = { none: {}, bach: {} }, add = (t, k, n = 1) => (t[k] = (t[k] || 0) + n);
let n = 0, ms = 0;
for (const m of C.melodies(corpus()).filter((_, i) => i % of === part - 1)) {
  const c = C.chorale(m, 1), plan = C.plan(c, {}, null); if (plan.some((p) => !p)) continue;
  const r0 = C.compose(BH, c, plan, { seeds: plan.map(() => 1) }); if (!r0.setting?.voices) continue; n++;
  const P = r0.piece, r = N.nuanced(P, r0, { amount: "bach", seed: 1 }), t0 = Date.now(), stock = M.stock(P, r, undefined, undefined, true), used = P.motives.map((_, i) => i).slice(0, C.USED); ms += Date.now() - t0;
  const counter = M.counters(P, M.plain(stock), { manner: "varied", motives: used }, r)[0]?.id;
  for (const graces in T) {
    const W = M.world(P, r, {}, { manner: "varied", motives: used, stock, links: C.LINKS, counter, graces }), t = T[graces];
    for (let d = 1; d <= 3; d++) { add(t, "beats", c.T); for (const f0 of M.draw(W, H.random(d))) for (const f of [f0, f0.with]) if (f && f.id !== "none") {
      add(t, "figures"); add(t, f.kind); for (const g of f.graces) { add(t, g.kind); add(t, g.kind + " on " + (g.on ? "the same way" : "back")); add(t, g.kind + (g.up ? " up" : " down")); if (f.voice === 3) add(t, g.kind + " bass"); }
    } }
  }
}
if (process.env.JSON_OUT) (await import("node:fs")).writeFileSync(process.env.JSON_OUT, JSON.stringify(T));
console.log(`${n} chorales, ${Math.round(ms / n)} ms a stock; every 100 beats`);
for (const [k, t] of Object.entries(T)) { const p = (x, b = t.beats) => ((100 * (t[x] || 0)) / b).toFixed(1), of = (g) => `${p(g)} (in the bass ${p(g + " bass", t[g] || 1)} %)`;
  console.log(`${k}: double neighbours ${of("turn")}, appoggiaturas ${of("lean")}, ${p("lean on the same way", t.lean || 1)} % go on; 7ths by leap ${of("seventh")}, ${p("seventh down", t.seventh || 1)} % go down. Figures ${p("figures")}: same shape ${p("same", t.figures)} %, turned ${p("turned", t.figures)}, near ${p("near", t.figures)}, free ${p("free", t.figures)}`); }
