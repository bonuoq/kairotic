// SPDX-License-Identifier: MPL-2.0
// Kairotic — Study 76: the 7ths the bridge asks and the voices drop (#353, step 4, the review thread's count). For each
// new 7th of the bridge's held class (an inner voice or a held bass can keep the tone before: Study 63's seventhClass,
// "heldInner") and of the weak passing class ("stepW") that the voices do not sound: was there, at that quarter, a live
// voicing (one with a way on) that sounds it — for the held, one where the inner voice that had the preparing tone keeps
// it —, and if so which of bach-4's costs made the chosen voicing the cheaper (the parts where it is cheaper than the
// cheapest such voicing, the largest first). Measuring only. node studies/76-continuo/tools/dropped-sevenths.mjs [150]
import fs from "node:fs";
import { realize, rng, isHeldOut } from "../kairotic/realize.mjs";

const mod = (a) => ((a % 12) + 12) % 12, inc = (o, k, d = 1) => (o[k] = (o[k] || 0) + d);
// (Study 63's sevenths-sounded.mjs' classes, the same rules: that tool runs its count when imported)
function seventhClass(sv, prevPcs, prev, cur, next, strong) {
  if (mod(cur[0]) === sv) { const d = next ? cur[0] - next[0] : 0; return d === 1 || d === 2 ? "sopRes" : "sopFree"; }
  if (prevPcs.some((q) => q === sv && (q !== mod(prev[3]) || prev[3] === cur[3]))) return "heldInner";
  if (mod(prev[0]) === sv || mod(prev[3]) === sv) return "heldOuterOnly";
  return [...prevPcs, mod(prev[0])].some((q) => [1, 2, 10, 11].includes(mod(sv - q))) ? (strong ? "stepS" : "stepW") : "neither";
}
const N = +(process.argv[2] || 150), W = JSON.parse(process.env.WEIGHTS || "{}");
const P = JSON.parse(fs.readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter(isHeldOut).slice(0, N);
// (the probe: at each quarter, the pitch classes asked, and every candidate after the voices as drawn — its MIDI, whether
// it has a way on, its cost by part — with the chosen one marked)
const probe = (ob, Wv) => {
  // (no voices drawn — the phrase failed —: nothing to look at; realize gives null as W then)
  if (!Wv) return null;
  const raw = ob.names.map((nm) => Wv[nm]), n = raw[0].length;
  return Array.from({ length: n }, (_, t) => {
    const pre = raw.map((U) => U.slice(0, t)), chosen = raw.map((U) => U[t]);
    const fan = ob.P.fan(pre, true).map((c) => ({ m: c.x.map((v) => ob.midi(v)), ok: c.futures > 0n, parts: c.parts, cost: c.cost, chosen: c.x.every((v, i) => v === chosen[i]) }));
    // (why voice i cannot keep its note from t − 1: its own rule, or — every other voice tried — the first rule between them)
    const why = (i) => {
      const c0 = raw[i][t - 1], codes = (j) => (ob.P.voices[j].solver || ob.P.voices[j]).codes;
      const R = {}, go = (j, x) => { if (j === raw.length) { const e = ob.P.check(pre, t, x); R[e ? String(e) : "legal"] = (R[e ? String(e) : "legal"] || 0) + 1; return; }
        for (const c of j === i ? [c0] : j === 0 ? [chosen[0]] : codes(j)) go(j + 1, [...x, c]); };
      go(0, []);
      // (none legal: the reason refusing the most of them)
      return R.legal ? "legal" : Object.entries(R).sort((a, b) => b[1] - a[1])[0][0];
    };
    return { pcs: ob.units[t].pcs, fan, why };
  });
};
const out = { heldInner: { asked: 0, dropped: 0, prepInner: 0, keepLive: 0, keepDead: 0, keepNone: 0, drawn: 0, top: {} }, stepW: { asked: 0, dropped: 0, live: 0, dead: 0, none: 0, drawn: 0, top: {} } };
const gaps = { heldInner: [], stepW: [] }, cases = [];
const r = rng(5); let ph = 0;
for (const p of P) {
  const x = realize(p, { r, probe, weights: W }); if (!x.satb || !x.probe) continue; ph++;
  x.probe.forEach((u, t) => {
    if (!t || !u.pcs || u.pcs.length < 4) return; const v = x.probe[t - 1]; if (!v.pcs) return;
    if (v.pcs.join() === u.pcs.join() && x.satb[t - 1][3] === x.satb[t][3]) return;
    const sv = u.pcs[3], k = seventhClass(sv, v.pcs, x.satb[t - 1], x.satb[t], x.satb[t + 1], p.strong[t]);
    if (k !== "heldInner" && k !== "stepW") return;
    const O = out[k]; O.asked++;
    if (x.satb[t].some((m) => mod(m) === sv)) return;
    O.dropped++;
    const ch = u.fan.find((c) => c.chosen);
    let want;
    if (k === "heldInner") {
      // (the inner voice that had the preparing tone, alto or tenor, at its pitch)
      const prep = [1, 2].filter((i) => mod(x.satb[t - 1][i]) === sv);
      if (prep.length) O.prepInner++;
      want = u.fan.filter((c) => prep.some((i) => c.m[i] === x.satb[t - 1][i]));
    } else want = u.fan.filter((c) => c.m.slice(1).some((m) => mod(m) === sv));
    const live = want.filter((c) => c.ok);
    const tag = k === "heldInner" ? "keep" : "";
    if (live.length) O[tag ? "keepLive" : "live"]++; else if (want.length) O[tag ? "keepDead" : "dead"]++; else O[tag ? "keepNone" : "none"]++;
    if (!want.length && k === "heldInner") { const i = [1, 2].find((j) => mod(x.satb[t - 1][j]) === sv);
      if (i !== undefined) { const w = String(u.why(i)); inc(O.noneWhy ||= {}, w.replace(/\d+/g, "#")); cases.push({ phrase: p.id, t, k, none: w, figure: x.figures ? x.figures[t] : null }); }
      // (no inner voice had the preparing tone: the 7th was prepared in the soprano or the bass, or not sounded before at all)
      else { const where = ["soprano", "alto", "tenor", "bass"].filter((_, j) => mod(x.satb[t - 1][j]) === sv); const w = where.length ? `prepared in the ${where.join(" and ")}, not an inner voice` : "its tone not sounded the quarter before";
        inc(O.noneWhy ||= {}, w); cases.push({ phrase: p.id, t, k, none: w, figure: x.figures ? x.figures[t] : null }); } }
    if (!live.length || !ch) return;
    const best = live.reduce((a, b) => (b.cost < a.cost ? b : a));
    const gap = best.cost - ch.cost; gaps[k].push(gap);
    if (gap <= 0) { O.drawn++; return; }
    const ids = new Set([...Object.keys(best.parts), ...Object.keys(ch.parts)]);
    const d = [...ids].map((id) => [id, (best.parts[id] || 0) - (ch.parts[id] || 0)]).filter(([, g]) => g > 1e-9).sort((a, b) => b[1] - a[1]);
    if (d.length) inc(O.top, d[0][0]);
    cases.push({ phrase: p.id, t, k, gap: +gap.toFixed(2), against: d.slice(0, 3).map(([id, g]) => `${id} ${g.toFixed(2)}`) });
  });
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? +s[Math.floor(s.length / 2)].toFixed(2) : null; };
console.log(JSON.stringify({ weights: W, phrases: P.length, realized: ph, ...out, medianGap: { heldInner: med(gaps.heldInner), stepW: med(gaps.stepW) } }, null, 1));
if (process.env.CASES) fs.writeFileSync(process.env.CASES, JSON.stringify(cases, null, 1));
