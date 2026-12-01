// SPDX-License-Identifier: MPL-2.0
// Study 63 · bridges: the eighths over Bach's own quarters (kairotic/diminish.mjs) measured against his `lines`, on the
// phrases the tables left out (chorales numbered a multiple of 5): his soprano kept as he wrote it, the bass, the
// tenor and the alto diminished —
//   node studies/63-bridges/tools/diminution-measure.mjs [how many phrases] [temp] [seed] [leapDissonance]
// How many of each voice's quarters are diminished, the figures most drawn, parallel 5ths and octaves between any two
// voices, false relations at one time (F♯ against F), the bass's moves note to note (steps, leaps), and the dissonances
// on an off-beat note not reached and left by step (per 10 quarters; anticipations, escape tones, leaps in and out).
import { readFileSync } from "node:fs";
import { diminish, VOICES, parallels, falseRelation, dissonantAgainst } from "../kairotic/diminish.mjs";
import { keyOfName } from "../kairotic/outer.mjs";

const N = Number(process.argv[2] || 1e9), temp = Number(process.argv[3] || 1), seed = Number(process.argv[4] || 1), leapDissonance = process.argv[5] !== undefined ? Number(process.argv[5]) : undefined;
let x = seed * 7919 + 13;
const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646;
const P = JSON.parse(readFileSync("studies/_shared/chorales/phrases.json", "utf8")).phrases.filter((p) => Number(p.chorale) % 5 === 0 && p.satb.length >= 3).slice(0, N);
const st = () => ({ dim: Object.fromEntries(VOICES.map((v) => [v, [0, 0]])), par: 0, fr: 0, unj: 0, ant: 0, esc: 0, lea: 0, qs: 0, steps: 0, leaps: 0, held: 0, figs: {} });
const ours = st(), bach = st();
const count = (s, lines, n, keys) => {
  s.qs += n;
  for (const v of VOICES) {
    const L = lines[v], others = VOICES.filter((w) => w !== v).map((w) => lines[w]);
    for (let i = 1; i < L.length; i++) {
      const x = L[i]; if (Math.abs(x[0] - Math.round(x[0])) < 1e-9) continue;
      const a = x[1] - L[i - 1][1], b = i + 1 < L.length ? L[i + 1][1] - x[1] : null, st = (d) => d !== null && Math.abs(d) >= 1 && Math.abs(d) <= 2;
      if ((st(a) && st(b)) || !dissonantAgainst(x, others)) continue;
      s.unj++; if (b === 0) s.ant++; else if (st(a)) s.esc++; else if (!st(b)) s.lea++;
    }
  }
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) for (const x of lines[VOICES[i]]) if (falseRelation(x, lines[VOICES[j]], keyOfName(keys[Math.min(keys.length - 1, Math.floor(x[0]))]))) s.fr++;
  for (const v of VOICES) for (let q = 0; q < n - 1; q++) { const k = lines[v].filter(([on]) => on >= q - 1e-9 && on < q + 1 - 1e-9).length; s.dim[v][1]++; if (k > 1) s.dim[v][0]++; }
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) for (let q = 1; q < n; q++) if (parallels(lines[VOICES[i]], lines[VOICES[j]], q - 1, q) !== null) s.par++;
  const B = lines.bass;
  for (let i = 1; i < B.length; i++) { const d = Math.abs(B[i][1] - B[i - 1][1]); if (!d) s.held++; else if (d <= 2) s.steps++; else s.leaps++; }
};
const t0 = Date.now();
for (const p of P) {
  const n = p.satb.length, L = Object.fromEntries(VOICES.map((v) => [v, p.lines[v].map((e) => e.slice(0, 3))]));
  count(bach, L, n, p.keys);
  const d = diminish({ satb: p.satb, strong: p.strong, keys: p.keys, lines: { soprano: L.soprano }, temp, r, leapDissonance });
  count(ours, d.lines, n, p.keys);
  for (const v of ["bass", "tenor", "alto"]) d.figures[v].forEach((f) => { if (f !== "-") ours.figs[f] = (ours.figs[f] || 0) + 1; });
}
const pc = (a, b) => (100 * a / Math.max(1, b)).toFixed(1) + "%";
console.log(`${P.length} phrases held out, temp ${temp}, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
for (const [k, s] of [["ours", ours], ["Bach", bach]]) {
  console.log(`  ${k}: diminished ${VOICES.map((v) => `${v} ${pc(...s.dim[v])}`).join(", ")} · parallel 5ths/8ves ${s.par} · false relations ${s.fr} · unjustified off-beat dissonances ${(10 * s.unj / s.qs).toFixed(2)}/10 quarters (anticipations ${s.ant}, escape tones ${s.esc}, leaps ${s.lea}) · bass note to note: held ${pc(s.held, s.held + s.steps + s.leaps)}, steps ${pc(s.steps, s.held + s.steps + s.leaps)}, leaps ${pc(s.leaps, s.held + s.steps + s.leaps)}`);
}
console.log("  our figures: " + Object.entries(ours.figs).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([f, c]) => `${f} ${c}`).join(" · "));
