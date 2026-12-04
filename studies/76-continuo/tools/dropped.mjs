// SPDX-License-Identifier: MPL-2.0
// Kairotic — Study 76: why the voices leave out a tone the bridge asks (#353, the review thread). For each 3rd, and
// each 7th, of a chord asked that the voices do not sound: could a live voicing at that quarter have sounded it (the
// engine chose otherwise: cheaper, or drawn), only one with no way on, or none — and then, had the quarter before been
// voiced otherwise, could it. Usage: node tools/dropped.mjs [phrases].
import fs from "fs";
import { realize, rng, isHeldOut } from "../kairotic/realize.mjs";
const N = +(process.argv[2] || 150);
const P = JSON.parse(fs.readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url))).phrases.filter(isHeldOut).slice(0, N);
const r = rng(5), mod = (a) => ((a % 12) + 12) % 12;
const probe = (ob, W) => {
  const raw = ob.names.map((nm) => W[nm]), n = raw[0].length, out = [];
  for (let t = 0; t < n; t++) {
    const pre = raw.map((U) => U.slice(0, t)), pcsOf = (x) => new Set(x.map((c) => mod(ob.midi(c))));
    const fan = ob.P.fan(pre, true), chosen = raw.map((U) => U[t]);
    const ch = fan.find((c) => c.x.every((v, i) => v === chosen[i]));
    // (and with the quarter before free: could any live choice there have let a tone asked sound here?)
    const reach = (pc) => { if (t === 0) return false; const pre1 = raw.map((U) => U.slice(0, t - 1));
      return ob.P.fan(pre1, true).filter((y) => y.futures > 0n).some((y) => ob.P.fan(pre1.map((U, i) => [...U, y.x[i]]), true).some((c) => c.futures > 0n && pcsOf(c.x).has(pc))); };
    out.push({ pcs: ob.units[t].pcs, chosen: [...pcsOf(chosen)], chosenCost: ch ? ch.cost : null, reach,
               cands: fan.map((c) => ({ p: [...pcsOf(c.x)], ok: c.futures > 0n, cost: c.cost })) });
  }
  return out;
};
const C = {}; const add = (k) => (C[k] = (C[k] || 0) + 1); const gaps = { 7: [], 3: [] };
let fail = 0, asked7 = 0, asked3 = 0;
for (const p of P) {
  const x = realize(p, { r, probe });
  if (!x.satb) { fail++; continue; }
  x.probe.forEach((u, t) => {
    if (!u.pcs) return;
    const bassPc = mod(x.satb[t][3]), sounding = new Set([...u.chosen, bassPc]);
    const tones = [[1, 3], ...(u.pcs.length === 4 ? [[3, 7]] : [])];
    for (const [i, name] of tones) {
      if (name === 7) asked7++; else asked3++;
      const pc = u.pcs[i]; if (sounding.has(pc)) continue;
      const withIt = u.cands.filter((c) => c.p.includes(pc) || bassPc === pc);
      const live = withIt.filter((c) => c.ok);
      const why = live.length ? "could sound: cheaper without, or drawn" : withIt.length ? "sounds now, no way on (refused later)" : "refused now (no legal voicing with it)";
      add(`${name === 7 ? "7th" : "3rd"} · ${why}`);
      if (!live.length) add(`${name === 7 ? "7th" : "3rd"} · not live here · ${u.reach(pc) ? "reachable had the quarter before been voiced otherwise" : "unreachable even so"}`);
      if (live.length && u.chosenCost !== null) gaps[name].push(Math.min(...live.map((c) => c.cost)) - u.chosenCost);
    }
  });
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)].toFixed(2) : "—"; };
console.log(JSON.stringify({ phrases: P.length, fail, asked7, asked3, ...C, medianCostGap7: med(gaps[7]), medianCostGap3: med(gaps[3]) }, null, 1));
