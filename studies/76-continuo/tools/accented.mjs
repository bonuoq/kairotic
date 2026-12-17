// SPDX-License-Identifier: MPL-2.0
// Study 76 · the accented dissonances (#353): a note of alto, tenor or bass on the beat, an eighth long, dissonant with
// a voice sounding with it (a 2nd, 7th or tritone, or a 4th over the bass), left by step on the eighth to a consonance —
// the dissonance on the beat and the quarter's own note after it. Ours against Bach's on the held-out phrases, over
// the whole phrase, by figure (how it is reached: held — a suspension; by step the same way — an accented passing note;
// by step from the note it resolves to — an accented neighbour; by leap — an appoggiatura, from above or below), and
// where (strong or weak quarter, the voice, its interval over the bass). And the final cadence's V: its 7th on the beat,
// or passing on the eighth (8–7).
//   node studies/76-continuo/tools/accented.mjs [phrases] [out.json]   env WEIGHTS (the bridge's, JSON)
import fs from "fs";
import { realize, eighthsOf, rng, isHeldOut } from "../kairotic/realize.mjs";
const N = +(process.argv[2] || 150), out = process.argv[3], W = JSON.parse(process.env.WEIGHTS || "{}");
const VOICES = ["alto", "tenor", "bass"], E = 1e-6, mod = (a, m) => ((a % m) + m) % m;
const P = JSON.parse(fs.readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter((p) => isHeldOut(p) && p.lines).slice(0, N);
const snd = (L, t) => { const x = L.find(([on, , d]) => on <= t + E && on + d > t + E); return x ? x[1] : null; };
const IV = ["1", "♭2", "2", "♭3", "3", "4", "♯4", "5", "♭6", "6", "7", "♮7"];

export function accentedOf({ satb, lines, strong }) {
  const n = satb.length, res = [], sop = lines.soprano || satb.map((c, q) => [q, c[0], 1]);
  const others = (v, t) => ["soprano", ...VOICES].filter((u) => u !== v).map((u) => [u, snd(u === "soprano" ? sop : lines[u], t)]).filter(([, m]) => m !== null);
  for (const v of VOICES) {
    const L = lines[v];
    for (let i = 1; i + 1 < L.length; i++) {
      const [on, m, d] = L[i], [on2, m2] = L[i + 1], prev = L[i - 1][1];
      if (Math.abs(on - Math.round(on)) > E || on >= n - 1 + E || d > 0.5 + E || Math.abs(on2 - on - 0.5) > E) continue;
      const step = Math.abs(m2 - m); if (step < 1 || step > 2) continue;
      const bass = v === "bass" ? null : snd(lines.bass, on + E);
      const diss = (x, at) => others(v, at).some(([u, s]) => { const iv = mod(x - s, 12); return [1, 2, 6, 10, 11].includes(iv) || (u === "bass" && iv === 5); });
      if (!diss(m, on + E) || diss(m2, on2 + E)) continue;
      const fig = prev === m ? "suspension (held)" : Math.abs(m - prev) <= 2 ? (Math.sign(m - prev) === Math.sign(m2 - m) ? "accented passing" : "accented neighbour") : m2 < m ? "appoggiatura from above" : "appoggiatura from below";
      const q = Math.round(on);
      res.push({ voice: v, q, fig, strong: !!(strong && strong[q]), over: bass === null ? "—" : IV[mod(m - bass, 12)] });
    }
  }
  return res;
}
// the final cadence's V (bass ⑤ → ①): an upper voice's 7th (the 4th above the final tonic) on the beat, or on the eighth
function cadentialSeventh({ satb, lines }) {
  const n = satb.length; if (mod(satb[n - 2][3] - satb[n - 1][3], 12) !== 7) return null;
  const rt = mod(satb[n - 1][3], 12), t = n - 2, sev = (m) => mod(m - rt, 12) === 5;
  const onBeat = ["soprano", "alto", "tenor"].some((v, k) => sev(satb[t][k]));
  const onEighth = ["alto", "tenor"].some((v) => lines[v].some(([on, m]) => on > t + E && on < t + 1 - E && sev(m)));
  return onBeat ? "on the beat" : onEighth ? "on the eighth (8–7)" : "none";
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  const T = { ours: { q: 0, n: 0, fig: {}, where: {}, cad: {} }, his: { q: 0, n: 0, fig: {}, where: {}, cad: {} } }, inc = (o, k) => (o[k] = (o[k] || 0) + 1);
  let done = 0;
  P.forEach((p, i) => {
    const x = realize(p, { r: rng(300 + i), weights: W }); if (!x.satb) return;
    const e = eighthsOf(p, x, { r: rng(900 + i) }); if (!e) return;
    const n = p.satb.length, cut = (L) => L.filter(([on]) => on < n - E);
    for (const [who, satb, lines] of [["ours", x.satb, e.lines], ["his", p.satb, p.lines]]) {
      const Ls = Object.fromEntries(Object.entries(lines).map(([v, L]) => [v, cut(L)])), t = T[who]; t.q += n - 1;
      for (const a of accentedOf({ satb, lines: Ls, strong: p.strong })) { t.n++; inc(t.fig, a.fig); inc(t.where, `${a.voice} · ${a.strong ? "strong" : "weak"}`); inc(t.where, `over the bass: ${a.over}`); }
      const c = cadentialSeventh({ satb, lines: Ls }); if (c) inc(t.cad, c);
    }
    done++; if (done % 10 === 0) process.stderr.write(`\r${done} phrases`);
  });
  process.stderr.write("\n");
  const per = (t, k) => (100 * k / t.q).toFixed(2);
  console.log(`${done} phrases · accented dissonances a 100 quarters: ours ${per(T.ours, T.ours.n)}, his ${per(T.his, T.his.n)}`);
  for (const sec of ["fig", "where"]) { const ks = [...new Set([...Object.keys(T.ours[sec]), ...Object.keys(T.his[sec])])].sort((a, b) => (T.his[sec][b] || 0) - (T.his[sec][a] || 0));
    for (const k of ks) console.log(`  ${k.padEnd(32)} ours ${String(T.ours[sec][k] || 0).padStart(4)} (${per(T.ours, T.ours[sec][k] || 0)})   his ${String(T.his[sec][k] || 0).padStart(4)} (${per(T.his, T.his[sec][k] || 0)})`); }
  console.log("the final cadence's V7:", JSON.stringify({ ours: T.ours.cad, his: T.his.cad }));
  if (out) fs.writeFileSync(out, JSON.stringify({ phrases: done, ...T }, null, 1));
}
