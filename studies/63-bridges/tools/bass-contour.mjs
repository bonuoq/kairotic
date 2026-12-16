// SPDX-License-Identifier: MPL-2.0
// Study 63 · the bass's contour over the phrase (#353, "a line as a line"): ours against Bach's on the held-out phrases,
// read on the quarters — how it reaches an authentic close (up a 4th or down a 5th), whether the last and the first note
// are the phrase's lowest or highest, the height by thirds of the phrase from its mean, the slope, the opening tonic.
//   node studies/63-bridges/tools/bass-contour.mjs   env N (phrases, 150), DRAWS (2), SEED (300), WEIGHTS (the bridge's,
//   JSON), REAL=1 (Study 76's realize instead of the bridge's draws: rng(300 + i) a phrase, its first value thrown away,
//   since a small seed's first value is ~0.002 and pins the first quarter to the lowest state — WARM=0 keeps it)
import { readFileSync, writeFileSync } from "node:fs";
const R = new URL("../../76-continuo/kairotic/", import.meta.url).href;
const { underBridge } = await import(R + "under.mjs");
const { isHeldOut, rng, realize } = await import(R + "realize.mjs");
const Cn = await import(new URL("../../../packages/rules/assets/continuo.mjs", import.meta.url).href);
const N = +(process.env.N || 150), D = +(process.env.DRAWS || 2), W = JSON.parse(process.env.WEIGHTS || "{}");
const P = JSON.parse(readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter((p) => isHeldOut(p) && p.satb.length >= 4).slice(0, N);
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, pcOf = (n) => (PC[n[0]] + (n.includes("♯") ? 1 : 0) - (n.includes("♭") ? 1 : 0) + 12) % 12;
const mod = (a) => ((a % 12) + 12) % 12;
const T = () => ({ n: 0, auth: 0, up4: 0, dn5: 0, other: 0, lastLow: 0, lastHigh: 0, firstLow: 0, firstHigh: 0, firstDev: 0, third: [0, 0, 0], thirdN: [0, 0, 0], tonOpen: 0, tonDev: 0, last: {}, slope: 0, hiAt: [0, 0, 0], loAt: [0, 0, 0] });
const add = (t, b, p) => {
  const n = b.length, mean = b.reduce((s, x) => s + x, 0) / n, hi = Math.max(...b), lo = Math.min(...b);
  t.n++;
  const cad = p.cadence || p.key, ton = pcOf(cad.tonic);
  const d = b[n - 1] - b[n - 2]; t.last[d] = (t.last[d] || 0) + 1;
  if (mod(b[n - 1]) === ton && mod(b[n - 2]) === mod(ton + 7)) { t.auth++; if (d === 5) t.up4++; else if (d === -7) t.dn5++; else t.other++; }
  if (b[n - 1] === lo) t.lastLow++; if (b[n - 1] === hi) t.lastHigh++;
  if (b[0] === lo) t.firstLow++; if (b[0] === hi) t.firstHigh++;
  t.firstDev += b[0] - mean;
  { const ms = []; for (const m of b) if (ms.at(-1) !== m) ms.push(m); const th = (i) => (ms.length < 3 ? 1 : Math.min(2, Math.floor((3 * i) / ms.length))); t.hiAt[th(ms.indexOf(Math.max(...ms)))]++; t.loAt[th(ms.indexOf(Math.min(...ms)))]++; }
  b.forEach((m, i) => { const k = Math.min(2, Math.floor(3 * i / n)); t.third[k] += m - mean; t.thirdN[k]++; });
  // least-squares slope of height against position (0..1), semitones over the phrase
  const xs = b.map((_, i) => i / (n - 1)), mx = xs.reduce((s, x) => s + x, 0) / n;
  t.slope += xs.reduce((s, x, i) => s + (x - mx) * (b[i] - mean), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  if (mod(b[0]) === pcOf(p.key.tonic)) { t.tonOpen++; t.tonDev += b[0] - mean; }
};
const O = T(), B = T(), O2 = T(), B2 = T(); const r = rng(+(process.env.SEED || 300)); let fail = 0;
for (const p of P) {
  const his = p.satb.map((c) => c[3]);
  const U = underBridge({ soprano: p.satb.map((c) => c[0]), key: p.key, strong: p.strong, continuo: Cn, weights: W });
  if (!U.possible) { fail++; continue; }
  if (process.env.REAL) { const x = realize(p, { r: (() => { const q = rng(300 + P.indexOf(p)); if (process.env.WARM !== "0") q(); return q; })(), weights: W }); if (x.satb) { add(O, x.satb.map((c) => c[3]), p); add(B, his, p); } continue; }
  for (let k = 0; k < D; k++) { const y = U.draw(r); if (y) { add(O, y.bass, p); add(B, his, p); } }
}
const pct = (a, b) => (b ? (100 * a / b).toFixed(1) : "—");
const row = (l, f) => console.log(`  ${l.padEnd(44)} ${String(f(O)).padEnd(16)} ${f(B)}`);
console.log(`${P.length} held-out phrases, ${D} draws each (${fail} impossible) · ours / his`);
row("authentic close (V→I in the cadence key, %)", (t) => pct(t.auth, t.n));
row("  of those: up a 4th / down a 5th / other", (t) => `${pct(t.up4, t.auth)}/${pct(t.dn5, t.auth)}/${pct(t.other, t.auth)}`);
row("last note the phrase's lowest (%)", (t) => pct(t.lastLow, t.n));
row("last note the phrase's highest (%)", (t) => pct(t.lastHigh, t.n));
row("first note the lowest / highest (%)", (t) => `${pct(t.firstLow, t.n)}/${pct(t.firstHigh, t.n)}`);
row("first note above the phrase mean (st)", (t) => (t.firstDev / t.n).toFixed(2));
row("height by thirds, from the mean (st)", (t) => t.third.map((x, k) => (x / t.thirdN[k]).toFixed(2)).join(" "));
row("slope over the phrase (st, first→last)", (t) => (t.slope / t.n).toFixed(2));
row("highest in 1st/2nd/3rd third (%)", (t) => t.hiAt.map((x) => pct(x, t.n)).join("·"));
row("lowest in 1st/2nd/3rd third (%)", (t) => t.loAt.map((x) => pct(x, t.n)).join("·"));
row("opens on the tonic (%), its height (st)", (t) => `${pct(t.tonOpen, t.n)}, ${(t.tonDev / t.tonOpen).toFixed(2)}`);
const ks = [...new Set([...Object.keys(O.last), ...Object.keys(B.last)])].map(Number).sort((a, b) => (B.last[b] || 0) - (B.last[a] || 0)).slice(0, 8);
console.log("  last move (st): " + ks.map((k) => `${k > 0 ? "+" : ""}${k} ${pct(O.last[k] || 0, O.n)}/${pct(B.last[k] || 0, B.n)}`).join("  "));
