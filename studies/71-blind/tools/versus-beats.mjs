// SPDX-License-Identifier: MPL-2.0
// Study 71 · versus-beats.mjs (#353; node studies/71-blind/tools/versus-beats.mjs answers.json [DECK=path]; SHOW=1 lists main's 2nds and 7ths reached by step and left upward).
// deck-versus: the on-beat 2nds and 7ths by class, on both arms, and which side he preferred.
// Per beat, each pair of voices a 2nd or 7th (or 9th) apart; the dissonant note is the one that leaves down by step
// (else the upper of a 7th, the lower of a 2nd). Its class:
//   suspension     — the same pitch in that voice the beat before (held or struck again), left down by step;
//   prepared       — so held, not left down by step;
//   passing 7th    — reached by step, left down by step (as the 7th of a V7 by 8–7 across the bar);
//   by step        — reached by step, left otherwise;
//   free           — reached by leap.
// And whether the beat's four tones make a 7th chord (four pitch classes in stacked 3rds).
import fs from "fs";
const R = new URL("../../../", import.meta.url).pathname;
const D = JSON.parse(fs.readFileSync(process.env.DECK || R + "studies/_shared/chorales/deck-versus.json")), T = Object.fromEntries(D.trials.map((t) => [t.id, t]));
const A = JSON.parse(fs.readFileSync(process.argv[2])).answers.filter((a) => a.kind === "versus");
const SHOWN = [];
const E = 1e-6, mod = (a, m) => ((a % m) + m) % m, VS = ["soprano", "alto", "tenor", "bass"];
const idx = (L, t) => L.findIndex(([on, , d]) => on <= t + E && on + d > t + E);
const seventhChord = (pcs) => { const s = [...new Set(pcs)]; if (s.length !== 4) return false; return s.some((r) => { const iv = s.map((z) => mod(z - r, 12)).sort((a, b) => a - b); return [3, 4].includes(iv[1]) && [6, 7, 8].includes(iv[2]) && [9, 10, 11].includes(iv[3]) && iv[2] - iv[1] >= 3 && iv[2] - iv[1] <= 4; }); };
function classes(it) {
  const n = it.satb.length, m = {}, inc = (k) => (m[k] = (m[k] || 0) + 1);
  for (let k = 1; k < n; k++) {
    const c = it.satb[k], chord7 = seventhChord(c.map((z) => mod(z, 12)));
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
      const iv = mod(c[i] - c[j], 12); if (![1, 2, 10, 11].includes(iv)) continue; // i above j
      const info = [i, j].map((v) => { const L = it.lines[VS[v]], x = idx(L, k); const cur = L[x], prev = L[x - 1], next = L[x + 1];
        const held = cur && cur[0] < k - E; const prevPitch = held ? cur[1] : prev && prev[0] < k - E + E && prev[0] + prev[2] > k - 1 - E ? (L[idx(L, k - 0.5)] || [])[1] : null;
        const before = (L[idx(L, k - 0.5)] || [])[1]; // what this voice sounded the eighth before
        const downStep = next && cur && cur[1] - next[1] >= 1 && cur[1] - next[1] <= 2;
        const out = !next || !cur ? "end" : next[1] === cur[1] ? "held on" : next[1] > cur[1] ? (next[1] - cur[1] <= 2 ? "up by step" : "up by leap") : (cur[1] - next[1] <= 2 ? "down by step" : "down by leap");
        return { held, before, cur: cur && cur[1], downStep, out }; });
      const d = info[0].downStep && !info[1].downStep ? info[0] : info[1].downStep && !info[0].downStep ? info[1] : [10, 11].includes(iv) ? info[0] : info[1];
      const prepared = d.held || d.before === d.cur, byStep = d.before != null && Math.abs(d.cur - d.before) <= 2;
      const cls = prepared ? (d.downStep ? "suspension" : "prepared") : byStep ? (d.downStep ? "passing 7th" : "by step") : "free";
      inc("all"); inc(cls); if (cls === "by step" || cls === "prepared") inc(cls + ", left " + d.out);
      if (process.env.SHOW && cls === "by step" && d.out === "up by step") SHOWN.push([it.id || "", k, VS[i], VS[j], c[i], c[j], d === info[0] ? VS[i] : VS[j], d.before, d.cur, c.join(" ")]); inc((chord7 ? "7th chord · " : "no 7th chord · ") + cls);
    }
  }
  for (const k in m) m[k] /= (n - 1) / 100; // a 100 quarters
  return m;
}
const tally = {};
if (process.env.SHOW) for (const t of D.trials) { t.a.id = t.id.split("/")[0] + " " + t.labels[0]; t.b.id = t.id.split("/")[0] + " " + t.labels[1]; } let decided = 0;
for (const a of A) {
  if (a.preferred !== "continuo" && a.preferred !== "continuo-before") continue;
  const t = T[a.id]; decided++;
  const ma = classes(t.a), mb = classes(t.b), pref = a.preferred === t.labels[0] ? ma : mb, other = pref === ma ? mb : ma;
  for (const k of new Set([...Object.keys(ma), ...Object.keys(mb)])) { const x = pref[k] || 0, y = other[k] || 0; if (Math.abs(x - y) < 1e-9) continue; const c = (tally[k] ||= [0, 0]); x < y ? c[0]++ : c[1]++; }
}
const mean = (arm) => { const s = {}; for (const t of D.trials) { const m = classes(t.labels[0] === arm ? t.a : t.b); for (const k in m) s[k] = (s[k] || 0) + m[k] / D.trials.length; } return s; };
const MA = mean("continuo-before"), MB = mean("continuo");
// his, on the held-out phrases
const { isHeldOut } = await import(R + "studies/76-continuo/kairotic/realize.mjs");
const H = JSON.parse(fs.readFileSync(R + "studies/_shared/chorales/phrases.json")).phrases.filter((p) => isHeldOut(p) && p.lines), MH = {};
for (const p of H) { const m = classes(p); for (const k in m) MH[k] = (MH[k] || 0) + m[k] / H.length; }
const lab = "before / main / his";
console.log(`${decided} decided pairs · a 100 quarters · ${lab}`);
console.log("".padEnd(30), "prefers less / more".padEnd(22), "means before / main / his");
for (const k of Object.keys({ ...MA, ...MB }).sort()) console.log(k.padEnd(30), `${(tally[k] || [0, 0])[0]} / ${(tally[k] || [0, 0])[1]}`.padEnd(22), `${(MA[k] || 0).toFixed(1)} / ${(MB[k] || 0).toFixed(1)} / ${(MH[k] || 0).toFixed(1)}`);

if (process.env.SHOW) for (const r of SHOWN.filter((r) => / continuo$/.test(r[0]))) console.log(r.join("  "));
