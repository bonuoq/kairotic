// SPDX-License-Identifier: MPL-2.0
// Study 63 · bridges: the 7ths, by how they come, asked by the bridge and sounded by Study 76's voices, against Bach's
// (step 3, measuring only). "Sounded": the 7th the bridge asked is among the voices' notes; "read": ours read by chordOf
// as his are, a new 7th chord each — the one to compare with his (#353: 1.03 against 0.79 a phrase was the two readers). A new 7th is classed by the quarter before: the soprano is the 7th, resolving by step down
// or not; held where an inner voice or a held bass can keep it; held only in the soprano or a bass that moves away; a
// step from the chord before, on a weak or a strong quarter; neither. Bach's are classed by the same rules from his notes.
//   node studies/63-bridges/tools/sevenths-sounded.mjs [phrases: 150]      (held out; WEIGHTS='{…}' for the bridge's)
import fs from "node:fs";
import { realize, rng, isHeldOut } from "../../76-continuo/kairotic/realize.mjs";
import { chordOf } from "../kairotic/functions.mjs";
import { KIND_INTERVALS } from "../kairotic/under.mjs";

const N = +(process.argv[2] || 150), W = JSON.parse(process.env.WEIGHTS || "{}");
const P = JSON.parse(fs.readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter(isHeldOut).slice(0, N);
const mod = (a) => ((a % 12) + 12) % 12, inc = (o, k) => (o[k] = (o[k] || 0) + 1);
const KS = ["sopRes", "sopFree", "heldInner", "heldOuterOnly", "stepW", "stepS", "neither"];
/** (a new 7th's class, from the chord before, the voices before and the soprano around it) */
export function seventhClass(sv, prevPcs, prev, cur, next, strong) {
  if (mod(cur[0]) === sv) { const d = next ? cur[0] - next[0] : 0; return d === 1 || d === 2 ? "sopRes" : "sopFree"; }
  if (prevPcs.some((q) => q === sv && (q !== mod(prev[3]) || prev[3] === cur[3]))) return "heldInner";
  if (mod(prev[0]) === sv || mod(prev[3]) === sv) return "heldOuterOnly";
  return [...prevPcs, mod(prev[0])].some((q) => [1, 2, 10, 11].includes(mod(sv - q))) ? (strong ? "stepS" : "stepW") : "neither";
}
const A = {}, S = {}, B = {}, RD = {}; let ph = 0;
const probe = (ob) => ob.units.map((u) => ({ pcs: u.pcs }));
const r = rng(5);
for (const p of P) {
  const bc = p.satb.map((c) => chordOf(c));
  for (let t = 1; t < p.satb.length; t++) { const z = bc[t], a = bc[t - 1]; if (!z || !a) continue; const iv = KIND_INTERVALS[z.kind]; if (iv.length < 4) continue;
    if (a.root === z.root && a.kind === z.kind && p.satb[t - 1][3] === p.satb[t][3]) continue;
    inc(B, seventhClass(mod(z.root + iv[3]), KIND_INTERVALS[a.kind].map((q) => mod(a.root + q)), p.satb[t - 1], p.satb[t], p.satb[t + 1], p.strong[t])); }
  const x = realize(p, { r, probe, weights: W }); if (!x.satb) continue; ph++;
  // (ours read as his are: chordOf on the four voices, a new 7th chord each — the reader to compare with his)
  const oc = x.satb.map((c) => chordOf(c));
  for (let t = 1; t < x.satb.length; t++) { const z = oc[t], a = oc[t - 1]; if (!z || !a) continue; const iv = KIND_INTERVALS[z.kind]; if (!iv || iv.length < 4) continue;
    if (a.root === z.root && a.kind === z.kind && x.satb[t - 1][3] === x.satb[t][3]) continue;
    inc(RD, seventhClass(mod(z.root + iv[3]), KIND_INTERVALS[a.kind].map((q) => mod(a.root + q)), x.satb[t - 1], x.satb[t], x.satb[t + 1], p.strong[t])); }
  x.probe.forEach((u, t) => { if (!t || !u.pcs || u.pcs.length < 4) return; const v = x.probe[t - 1]; if (!v.pcs) return;
    if (v.pcs.join() === u.pcs.join() && x.satb[t - 1][3] === x.satb[t][3]) return;
    const sv = u.pcs[3], k = seventhClass(sv, v.pcs, x.satb[t - 1], x.satb[t], x.satb[t + 1], p.strong[t]);
    inc(A, k); if (x.satb[t].some((m) => mod(m) === sv)) inc(S, k); });
}
const tot = (o) => KS.reduce((s, k) => s + (o[k] || 0), 0);
console.log(`${JSON.stringify(W)} · ours: ${ph} of ${P.length} phrases realized, 7ths asked ${tot(A)}, sounded ${tot(S)} (${(tot(S) / ph).toFixed(2)} a phrase), read as his ${tot(RD)} (${(tot(RD) / ph).toFixed(2)} a phrase) · Bach ${tot(B)} (${(tot(B) / P.length).toFixed(2)} a phrase)`);
for (const k of KS) console.log(`  ${k.padEnd(14)} asked ${String(A[k] || 0).padStart(4)}  sounded ${String(S[k] || 0).padStart(4)}  read ${String(RD[k] || 0).padStart(4)}  Bach ${String(B[k] || 0).padStart(4)}`);
