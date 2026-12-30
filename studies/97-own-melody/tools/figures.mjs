// SPDX-License-Identifier: MPL-2.0
// Study 97 · are the figures of a piece its own, with their intervals? To be read beside what is counted in the Orgelbüchlein (README).
// On the chorales kept out of the counts, a note a quarter, two draws each, with no figure that leads and with as many as in Bach. A figure here: three or four
// notes that begin in a beat of the alto, the tenor or the bass, and the one they land on.
//   node studies/97-own-melody/tools/figures.mjs [part/of, 3/12]          JSON_OUT=file keeps the pieces, to be put together:
//   node studies/97-own-melody/tools/figures.mjs --read file…
import { readFileSync, writeFileSync } from "node:fs";
import * as C from "../kairotic/chorale.mjs";
import * as F from "../kairotic/figure.mjs";
import * as H from "../kairotic/harmony.mjs";
import * as L from "../kairotic/line.mjs";
import * as M from "../kairotic/motive.mjs";
import * as N from "../kairotic/nuance.mjs";
import * as S from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { corpus } from "./steps.mjs";

/** The figures of some lines, as [pattern, move, move…]. */
function figures(lines, T) {
  const out = [];
  for (const line of lines.slice(1, 4)) {
    const ns = []; for (const n of line) { if (n.midi == null) ns.push(null); else if (n.tie && ns.at(-1)) continue; else ns.push({ at: n.at, step: L.step_of(n.midi, n.fifths) }); }
    for (let q = 0; q < T - 1; q++) {
      const here = ns.flatMap((n, i) => (n && n.at >= 2 * q && n.at < 2 * q + 2 ? [i] : [])), k = here.length; if (k < 3) continue;
      const all = [...here.map((i) => ns[i]), ns[here.at(-1) + 1]]; if (here.at(-1) - here[0] !== k - 1 || !all[k] || all[k].at !== 2 * q + 2) continue;
      out.push([[0, 0.5, 1, 1.5].map((x) => (all.slice(0, k).some((n) => n.at === 2 * q + x) ? "x" : "-")).join(""), ...all.slice(1).map((n, i) => n.step - all[i].step)]);
    }
  }
  return out;
}
/** On how many sixteenths a voice other than the melody begins a note. */
const begins = (lines) => new Set(lines.slice(1, 4).flatMap((l) => l.filter((n) => n.midi != null && !n.tie).map((n) => n.at))).size;
async function pieces([part, of]) {
  const BH = S.bass_habits(await loadExamples()), out = { none: [], bach: [] };
  for (const m of C.melodies(corpus()).filter((_, i) => i % of === part - 1)) {
    const c = C.chorale(m, 1), plan = C.plan(c, {}, null); if (plan.some((p) => !p)) continue;
    const r0 = C.compose(BH, c, plan, { seeds: plan.map(() => 1) }); if (!r0.setting?.voices) continue;
    const P = r0.piece, made = F.usual(P, r0, true, 4);
    for (const amount in out) {
      const led = F.led(P, r0, made, { amount, seed: 1, order: "none" }), r = N.nuanced(P, led, { amount: "bach", seed: 1 }), how = { manner: "varied", motives: P.motives.map((_, i) => i).slice(0, C.USED), stock: M.stock(P, r, undefined, undefined, true), links: C.LINKS, graces: "bach", passing: "bach", home: amount !== "none" }, W = M.world(P, r, {}, { ...how, counter: M.counters(P, how.stock, how, r)[0]?.id });
      for (const d of [1, 2]) { const x = M.filled(r, M.draw(W, H.random(d))); out[amount].push({ id: m.id, T: c.T, nuances: r.nuances.length, led: x.filling.filter((f) => f.kind === "figure").length, begin: begins(x.lines), two: x.filling.filter((f) => f.with).length, still: x.filling.filter((f) => f.id === "none").length, asked: led.told.reduce((s, t) => s + t.asked, 0), figures: figures(x.lines, c.T) }); }
    }
  }
  return out;
}
const files = process.argv[2] === "--read" ? process.argv.slice(3) : null;
const all = files ? files.map((f) => JSON.parse(readFileSync(f, "utf8"))).reduce((a, b) => ({ none: [...a.none, ...b.none], bach: [...a.bach, ...b.bach] })) : await pieces((process.argv[2] || "3/12").split("/").map(Number));
if (process.env.JSON_OUT) writeFileSync(process.env.JSON_OUT, JSON.stringify(all));
const pct = (a, b) => ((100 * a) / b).toFixed(1), median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
for (const [amount, ps] of Object.entries(all)) {
  let one = 0, ones = 0, two = 0, twos = 0; const top = [], four = [], frame = {}, all = ps.flatMap((p) => p.figures); let home = 0;
  ps.forEach((p, i) => {
    const x = p.figures, said = {}; for (const f of x) said[f.join(" ")] = (said[f.join(" ")] || 0) + 1; const n = Object.values(said).sort((a, b) => b - a); top.push((100 * n[0]) / x.length); four.push((100 * n.slice(0, 4).reduce((a, b) => a + b, 0)) / x.length);
    for (let a = 0; a < x.length; a++) for (let b = a + 1; b < x.length; b++) if (x[a][0] === x[b][0]) { ones += 1 / x.length; if (x[a].join() === x[b].join()) one += 1 / x.length; }
    ps.forEach((q, j) => { if (j > i && q.id !== p.id) for (const f of x) for (const g of q.figures) if (f[0] === g[0]) { twos++; if (f.join() === g.join()) two++; } });
  });
  for (const [, ...m] of all) { let s = 0, lo = 0, hi = 0; for (const d of m) { s += d; lo = Math.min(lo, s); hi = Math.max(hi, s); } frame[hi - lo] = (frame[hi - lo] || 0) + 1; if (!s) home++; }
  const sum = (k) => ps.reduce((s, p) => s + p[k], 0);
  console.log(`${amount === "none" ? "no figure leads" : "figures lead, as in Bach"}: ${new Set(ps.map((p) => p.id)).size} chorales, ${ps.length} draws, ${all.length} figures; they lead ${pct(sum("led"), sum("T"))} % of the beats (asked ${pct(sum("asked"), sum("T"))}); ${pct(sum("nuances"), sum("T"))} nuances every 100 beats
  two figures of one rhythm with the same intervals: in one piece ${pct(one, ones)} %, in two ${pct(two, twos)} %; the commonest is ${median(top).toFixed(0)} % of a piece's, the four commonest ${median(four).toFixed(0)} % (medians)
  from its lowest note to its highest, a 3rd ${pct(frame[2], all.length)} %, a 4th ${pct(frame[3], all.length)} %; back on the same note on the next beat ${pct(home, all.length)} %
  something begins on ${pct(sum("begin"), 4 * sum("T"))} % of the sixteenths; two voices move on ${pct(sum("two"), sum("T"))} % of the beats, none on ${pct(sum("still"), sum("T"))} %`);
}
