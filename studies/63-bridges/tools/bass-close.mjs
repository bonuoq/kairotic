// SPDX-License-Identifier: MPL-2.0
// Study 63 · the bass's last note by the kind of close (#353): how often it is the phrase's highest or lowest, reached by a
// rise, and the heights of the last two notes; ours (the bridge's draws, one generator) against his, held-out phrases.
//   node studies/63-bridges/tools/bass-close.mjs   env WEIGHTS (the bridge's, JSON)
import { readFileSync } from "node:fs";
const R = new URL("../../76-continuo/kairotic/", import.meta.url).href;
const { underBridge } = await import(R + "under.mjs"); const { isHeldOut, rng } = await import(R + "realize.mjs");
const Cn = await import(new URL("../../../packages/rules/assets/continuo.mjs", import.meta.url).href);
const W = JSON.parse(process.env.WEIGHTS || "{}");
const P = JSON.parse(readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter((p) => isHeldOut(p) && p.satb.length >= 4).slice(0, 150);
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, pcOf = (n) => (PC[n[0]] + (n.includes("♯") ? 1 : 0) - (n.includes("♭") ? 1 : 0) + 12) % 12, mod = (a) => ((a % 12) + 12) % 12;
const kind = (b, p) => { const n = b.length, t = pcOf((p.cadence || p.key).tonic), l = mod(b[n - 1] - t), q = mod(b[n - 2] - t);
  if (l === 0 && q === 7) return "V–I"; if (l === 0 && q === 5) return "IV–I"; if (l === 0) return "other–I"; if (l === 7) return "ends on V"; return "other"; };
const T = () => ({});
const add = (o, b, p) => { const k = kind(b, p), n = b.length, hi = Math.max(...b), lo = Math.min(...b), d = b[n - 1] - b[n - 2];
  const s = (o[k] ||= { n: 0, hi: 0, lo: 0, up: 0, hiUp: 0, pen: 0 }); s.n++; if (b[n - 1] === hi) { s.hi++; if (d > 0) s.hiUp++; } if (b[n - 1] === lo) s.lo++; if (d > 0) s.up++;
  if (b[n - 2] === hi) s.pen++; o.all = (o.all || 0) + 1; const mean = b.reduce((a, x) => a + x, 0) / n; s.last = (s.last || 0) + b[n - 1]; s.pen2 = (s.pen2 || 0) + b[n - 2]; s.mean = (s.mean || 0) + mean; };
const O = {}, B = {}; const r = rng(4242); r();
for (const p of P) { const U = underBridge({ soprano: p.satb.map((c) => c[0]), key: p.key, strong: p.strong, continuo: Cn, weights: W }); if (!U.possible) continue;
  for (let k = 0; k < 2; k++) { const y = U.draw(r); if (y) { add(O, y.bass, p); add(B, p.satb.map((c) => c[3]), p); } } }
const pc = (a, b) => (b ? (100 * a / b).toFixed(0) : "—").padStart(3);
console.log("kind          share         last highest   of those by a rise   last lowest    rises into the end   penult. highest");
for (const k of ["V–I", "IV–I", "other–I", "ends on V", "other"]) { const o = O[k] || { n: 0 }, b = B[k] || { n: 0 };
  console.log(`${k.padEnd(12)} ${pc(o.n, O.all)}/${pc(b.n, B.all)} %     ${pc(o.hi, o.n)}/${pc(b.hi, b.n)} %      ${pc(o.hiUp, o.hi)}/${pc(b.hiUp, b.hi)} %          ${pc(o.lo, o.n)}/${pc(b.lo, b.n)} %     ${pc(o.up, o.n)}/${pc(b.up, b.n)} %            ${pc(o.pen, o.n)}/${pc(b.pen, b.n)} %`); }
for (const k of ["V–I", "other–I", "other"]) { const o = O[k], b = B[k]; console.log(k, "ours last", (o.last / o.n).toFixed(1), "penult", (o.pen2 / o.n).toFixed(1), "mean", (o.mean / o.n).toFixed(1), "| his last", (b.last / b.n).toFixed(1), "penult", (b.pen2 / b.n).toFixed(1), "mean", (b.mean / b.n).toFixed(1)); }
