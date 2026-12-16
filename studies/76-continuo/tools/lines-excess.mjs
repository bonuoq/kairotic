// SPDX-License-Identifier: MPL-2.0
// Study 76 · the lines' table (#353): where "a few strange melodic turns, in every voice" sit. The engine as it stands
// on the held-out phrases (the screen's draw: rng(300 + i), its eighths rng(900 + i)) against Bach's own lines on the
// same phrases: for alto, tenor and bass, the bits a note under the judge of lines (line.mjs), and the pairs of
// consecutive moves — each move's class (unison, step, 3rd, 4th–5th, wider) and direction — ours makes more often
// than his: the rate a move of each, ours and his, the excess, and the bits ours pays for it.
//   node studies/76-continuo/tools/lines-excess.mjs [phrases] [out.json]   env WEIGHTS (the bridge's, JSON)
import fs from "fs";
import { realize, eighthsOf, rng, isHeldOut } from "../kairotic/realize.mjs";
import { lineEvents, moveBits, LINE_VOICES } from "../kairotic/line.mjs";
const N = +(process.argv[2] || 150), out = process.argv[3], W = JSON.parse(process.env.WEIGHTS || "{}");
const P = JSON.parse(fs.readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter((p) => isHeldOut(p) && p.lines).slice(0, N);
const cut = (L, n) => L.filter(([on]) => on < n - 1e-6).map(([on, m, d]) => [on, m, Math.min(d, n - on)]);
const cls = (d) => { const a = Math.abs(d), c = a === 0 ? "unison" : a <= 2 ? "step" : a <= 4 ? "3rd" : a <= 7 ? "4th-5th" : "wider"; return a === 0 ? c : `${c}${d > 0 ? "↑" : "↓"}`; };
const T = Object.fromEntries(LINE_VOICES.map((v) => [v, { ours: { bits: 0, moves: 0, ctx: {} }, his: { bits: 0, moves: 0, ctx: {} } }]));
const take = (who, v, L, n) => {
  const e = lineEvents(L, n), t = T[v][who];
  for (let i = 1; i < e.length; i++) {
    const k = `${cls(+e[i - 1].split("|")[0])} → ${cls(+e[i].split("|")[0])}`, b = i >= 2 ? moveBits(v, e[i - 2], e[i - 1], e[i]) : null;
    const c = (t.ctx[k] ||= { n: 0, bits: 0, nb: 0 }); c.n++; if (b !== null) { c.bits += b; c.nb++; }
    t.moves++; if (b !== null) { t.bits += b; t.nb = (t.nb || 0) + 1; }
  }
};
let done = 0;
P.forEach((p, i) => {
  const x = realize(p, { r: rng(300 + i), weights: W }); if (!x.satb) return;
  const e = eighthsOf(p, x, { r: rng(900 + i) }); if (!e) return;
  const n = p.satb.length; done++;
  for (const v of LINE_VOICES) { take("ours", v, cut(e.lines[v], n), n); take("his", v, cut(p.lines[v], n), n); }
  if (done % 10 === 0) process.stderr.write(`\r${done} phrases`);
});
process.stderr.write("\n");
const res = { phrases: done, weights: W, voices: {} };
for (const v of LINE_VOICES) {
  const o = T[v].ours, h = T[v].his, keys = new Set([...Object.keys(o.ctx), ...Object.keys(h.ctx)]);
  const rows = [...keys].map((k) => {
    const a = o.ctx[k] || { n: 0, bits: 0, nb: 0 }, b = h.ctx[k] || { n: 0, bits: 0, nb: 0 };
    return { context: k, ours: a.n / o.moves, his: b.n / h.moves, excess: a.n / o.moves - b.n / h.moves, n: a.n, bitsOurs: a.nb ? a.bits / a.nb : null, bitsHis: b.nb ? b.bits / b.nb : null };
  }).sort((x, y) => y.excess - x.excess);
  res.voices[v] = { bitsOurs: o.bits / o.nb, bitsHis: h.bits / h.nb, movesOurs: o.moves, movesHis: h.moves, excess: rows.slice(0, 10), deficit: rows.slice(-5).reverse() };
  console.log(`${v}: ${(o.bits / o.nb).toFixed(2)} bits a note ours, ${(h.bits / h.nb).toFixed(2)} his`);
  for (const r of rows.slice(0, 10)) console.log(`  ${r.context.padEnd(22)} ours ${(100 * r.ours).toFixed(1)}%  his ${(100 * r.his).toFixed(1)}%  +${(100 * r.excess).toFixed(1)}  bits ${r.bitsOurs === null ? "—" : r.bitsOurs.toFixed(2)}`);
}
if (out) fs.writeFileSync(out, JSON.stringify(res, null, 1));
