// SPDX-License-Identifier: MPL-2.0
// Study 97 · the chords that pass inside a beat: how many, where and which, to be read beside those of the Orgelbüchlein (README), and what asking for them costs.
// On the chorales kept out of the counts, a note a quarter, three draws each: those the figures make by themselves, none, as many as in Bach and more.
//   node studies/97-own-melody/tools/passing.mjs [part/of, 3/12]          JSON_OUT=file keeps the counts, to be put together:
//   node studies/97-own-melody/tools/passing.mjs --read file…
import { readFileSync, writeFileSync } from "node:fs";
import * as C from "../kairotic/chorale.mjs";
import * as F from "../kairotic/figure.mjs";
import * as H from "../kairotic/harmony.mjs";
import * as L from "../kairotic/line.mjs";
import * as M from "../kairotic/motive.mjs";
import * as N from "../kairotic/nuance.mjs";
import * as A from "../kairotic/passing.mjs";
import * as S from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { corpus } from "./steps.mjs";

const asked = ["free", "none", "bach", "more"], step = (n) => L.step_of(n.midi, n.fifths);
async function counts([part, of]) {
  const BH = S.bass_habits(await loadExamples()), out = Object.fromEntries(asked.map((a) => [a, {}]));
  for (const m of C.melodies(corpus()).filter((_, i) => i % of === part - 1)) {
    const c = C.chorale(m, 1), plan = C.plan(c, {}, null); if (plan.some((p) => !p)) continue;
    const r0 = C.compose(BH, c, plan, { seeds: plan.map(() => 1) }); if (!r0.setting?.voices) continue;
    const P = r0.piece, r = N.nuanced(P, F.led(P, r0, F.usual(P, r0, true, 4), { amount: "bach", seed: 1, order: "none" }), { amount: "bach", seed: 1 }), stock = M.stock(P, r, undefined, undefined, true);
    const how = { manner: "varied", motives: P.motives.map((_, i) => i).slice(0, C.USED), stock, links: C.LINKS, graces: "bach", home: true }; how.counter = M.counters(P, stock, how, r)[0]?.id;
    for (const a of asked) {
      const W = M.world(P, r, {}, { ...how, passing: a }), n = out[a], add = (k, x = 1) => (n[k] = (n[k] || 0) + x); add("chorales");
      for (const d of [1, 2, 3]) {
        const x = M.filled(r, M.draw(W, H.random(d))); add("draws"); add("beats", c.T);
        for (const k of A.told(P, x)) add(`${k.where} ${k.which}`);
        add("sixteenths", new Set(x.lines.slice(1, 4).flatMap((l) => l.filter((n) => n.midi != null && !n.tie).map((n) => n.at))).size);
        for (const f of x.filling) { if (f.id === "none") { add("still"); continue; } add("moving"); if (f.with) add("two"); if (f.kind === "near") add("turned"); if (f.kind === "figure") add("led"); for (const g of [f, f.with]) if (g) { add("figures"); if (Math.abs(g.moves.at(-1)) > 1) add("leap to the next"); if (g.graces?.length) add("graces"); } }
      }
    }
  }
  return out;
}
const files = process.argv[2] === "--read" ? process.argv.slice(3) : null;
const all = files ? files.map((f) => JSON.parse(readFileSync(f, "utf8"))).reduce((a, b) => Object.fromEntries(asked.map((k) => [k, Object.fromEntries([...new Set([...Object.keys(a[k]), ...Object.keys(b[k])])].map((x) => [x, (a[k][x] || 0) + (b[k][x] || 0)]))]))) : await counts((process.argv[2] || "3/12").split("/").map(Number));
if (process.env.JSON_OUT) writeFileSync(process.env.JSON_OUT, JSON.stringify(all));
const pct = (a, b) => ((100 * (a || 0)) / b).toFixed(1).padStart(5);
for (const [a, n] of Object.entries(all)) {
  const kinds = Object.keys(A.counted.half), sum = (w) => kinds.reduce((s, k) => s + (n[`${w} ${k}`] || 0), 0);
  console.log(`${a}: ${n.chorales} chorales, ${n.draws} draws, ${n.beats} beats; a chord passes on ${pct(sum("half") + sum("quarter"), n.beats)} every 100
  on the half ${pct(sum("half"), n.beats)} (${kinds.map((k) => `${k} ${pct(n[`half ${k}`], n.beats).trim()}`).join(", ")}); beside it ${pct(sum("quarter"), n.beats)} (${kinds.map((k) => `${k} ${pct(n[`quarter ${k}`], n.beats).trim()}`).join(", ")})
  something begins on ${pct(n.sixteenths, 4 * n.beats)} % of the sixteenths; beats led ${pct(n.led, n.beats)} %, with two voices ${pct(n.two, n.beats)} %, still ${pct(n.still, n.beats)} %, with a move turned ${pct(n.turned, n.moving)} %; figures that leap to the next beat ${pct(n["leap to the next"], n.figures)} %, with a grace ${pct(n.graces, n.figures)} %`);
}
