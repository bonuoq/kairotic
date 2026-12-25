// SPDX-License-Identifier: MPL-2.0
// Study 89 · how Bach's bass goes on across a fermata (discussion #731): from each phrase's last bass to the next
// phrase's first, by kind of leap, against chance (the same phrase end against the starts of the other phrases of its
// chorale), on the calibration chorales; and how many final chords are inverted. Writes nothing: step 2's join-costs
// (engine/bass.cljc) are these numbers, -ln(joins / chance) over the most favoured.
//   node studies/89-elaboration/tools/joins.mjs
import { readFileSync } from "node:fs";
import { join_class, chord_of_pcs } from "../kairotic/bass.mjs";
const j = JSON.parse(readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url)));
const pc = (m) => ((m % 12) + 12) % 12;
const byCh = {}; for (const p of j.phrases) (byCh[p.chorale] ||= []).push(p);
const adj = {}, ind = {}; let na = 0, ni = 0, fin = 0, inv = 0;
for (const [c, ps] of Object.entries(byCh)) {
  for (const p of ps) { const q = p.satb.at(-1); if (q.some((x) => x == null)) continue; const ch = chord_of_pcs(q.map(pc)); if (ch) { fin++; if (pc(q[3]) !== ch.root) inv++; } }
  if (Number(c) % 5 === 0) continue;   // held out
  for (let i = 0; i + 1 < ps.length; i++) {
    const a = ps[i].satb.at(-1)[3]; if (a == null) continue;
    for (let k = 1; k < ps.length; k++) {
      const b = ps[k].satb[0][3]; if (b == null || k === i) continue;
      const x = join_class(a, b);
      if (k === i + 1) { adj[x] = (adj[x] || 0) + 1; na++; } else { ind[x] = (ind[x] || 0) + 1; ni++; }
    }
  }
}
const pmi = Object.fromEntries(Object.keys(adj).map((k) => [k, Math.log((adj[k] / na) / (ind[k] / ni))])), top = Math.max(...Object.values(pmi));
console.log(`${na} joins (calibration); kind: joins % / chance % → cost`);
for (const k of Object.keys(adj).sort((a, b) => pmi[b] - pmi[a])) console.log(`  ${k.padEnd(14)} ${((100 * adj[k]) / na).toFixed(1).padStart(5)} / ${((100 * ind[k]) / ni).toFixed(1).padStart(5)} → ${(top - pmi[k]).toFixed(2)}`);
console.log(`final chords read: ${fin}, inverted ${inv} (${((100 * inv) / fin).toFixed(1)} %)`);
