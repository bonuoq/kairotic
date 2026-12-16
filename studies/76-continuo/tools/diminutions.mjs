// SPDX-License-Identifier: MPL-2.0
// Study 76 · the diminutions' table (#353): what each off-beat note of alto, tenor and bass does, ours against Bach's,
// on the held-out phrases (the screen's draw: rng(300 + i), its eighths rng(900 + i)). For every note that starts off
// the beat: is it a tone of the quarter's chord (ours: the chord the bridge decided, and the chord the four voices
// sound on the beat; his: the chord his four voices sound on the beat), how it is reached and left (step, leap,
// repeat), its figure (passing, neighbour, anticipation, a chord tone by leap, a non-chord tone reached or left by
// leap), and whether a non-chord tone is consonant with the bass (a 6th that turns a 5/3 into a 6/3: a chord changed,
// not ornamented). And where two voices start an off-beat note together: the interval between them.
// With ANSWERS (Study 71's exports, comma-separated): the same classes on deck-heard's engine sides, and how often a
// note of each class sits on a quarter the listener marked in that voice.
//   node studies/76-continuo/tools/diminutions.mjs [phrases] [out.json]   env WEIGHTS, ANSWERS
import fs from "fs";
import { realize, eighthsOf, rng, isHeldOut, pcsOf } from "../kairotic/realize.mjs";
const N = +(process.argv[2] || 150), out = process.argv[3], W = JSON.parse(process.env.WEIGHTS || "{}");
const VOICES = ["alto", "tenor", "bass"], E = 1e-6, mod = (a, m) => ((a % m) + m) % m;
const P = JSON.parse(fs.readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter((p) => isHeldOut(p) && p.lines).slice(0, N);
const cut = (L, n) => L.filter(([on]) => on < n - E).map(([on, m, d]) => [on, m, Math.min(d, n - on)]);
const sounding = (L, t) => { const x = L.find(([on, , d]) => on <= t + E && on + d > t + E); return x ? x[1] : null; };
const move = (d) => (d === 0 ? "repeat" : Math.abs(d) <= 2 ? "step" : "leap");

// the off-beat notes of one item (lines, satb, chord pcs a quarter) → [{voice, quarter, cls, chordTone, …}]
function offbeats({ lines, satb, chordAt }) {
  const n = satb.length, res = [];
  for (const v of VOICES) {
    const L = lines[v];
    for (let i = 0; i < L.length; i++) {
      const [on, m] = L[i]; if (Math.abs(on - Math.round(on)) < E || on >= n - 1 + E) continue;
      const q = Math.floor(on + E), prev = L[i - 1], next = L[i + 1]; if (!prev) continue;
      const pcs = chordAt(q), ct = pcs.includes(mod(m, 12));
      const inn = move(m - prev[1]), outm = next ? move(next[1] - m) : "end";
      const b = sounding(lines.bass, on), bassIv = b === null || v === "bass" ? null : mod(m - b, 12);
      const consBass = bassIv !== null && [0, 3, 4, 7, 8, 9].includes(bassIv);
      let cls;
      if (ct) cls = inn === "leap" ? "chord tone by leap" : inn === "step" ? "chord tone by step" : "chord tone repeated";
      else if (inn === "step" && outm === "step") cls = Math.sign(m - prev[1]) === Math.sign(next[1] - m) ? "passing" : "neighbour";
      else if (next && next[1] === m && q + 1 < n && chordAt(q + 1).includes(mod(m, 12))) cls = "anticipation";
      else if (inn === "leap") cls = "non-chord, reached by leap";
      else if (outm === "leap") cls = "non-chord, left by leap";
      else cls = "non-chord, other";
      // (the other voices sounding with it: a 2nd, 7th or tritone against any — a rub)
      const rub = ["soprano", ...VOICES].filter((u) => u !== v).some((u) => { const s = u === "soprano" ? satb[q][0] : sounding(lines[u], on); return s !== null && [1, 2, 6, 10, 11].includes(mod(m - s, 12)); });
      res.push({ voice: v, quarter: q, on, cls, ct, consBass: !ct && consBass, rub, inn, outm });
    }
  }
  return res;
}
// two voices starting an off-beat note together: the interval between them (perfect, imperfect, dissonant)
function together(lines) {
  const c = { perfect: 0, imperfect: 0, dissonant: 0 };
  for (let i = 0; i < VOICES.length; i++) for (let j = i + 1; j < VOICES.length; j++) for (const [on, m] of lines[VOICES[i]]) {
    if (Math.abs(on - Math.round(on)) < E) continue;
    const o = lines[VOICES[j]].find(([on2]) => Math.abs(on2 - on) < E); if (!o) continue;
    const iv = mod(m - o[1], 12); c[[0, 7].includes(iv) ? "perfect" : [3, 4, 8, 9].includes(iv) ? "imperfect" : "dissonant"]++;
  }
  return c;
}
const tally = () => ({ quarters: 0, notes: 0, byVoice: Object.fromEntries(VOICES.map((v) => [v, { notes: 0, cls: {}, consBass: 0, rub: 0, nct: 0 }])), together: { perfect: 0, imperfect: 0, dissonant: 0 } });
const add = (T, obs, tg, quarters) => {
  T.quarters += quarters;
  for (const o of obs) { const t = T.byVoice[o.voice]; t.notes++; T.notes++; t.cls[o.cls] = (t.cls[o.cls] || 0) + 1; if (o.consBass) t.consBass++; if (o.rub) t.rub++; if (!o.ct) t.nct++; }
  for (const k in tg) T.together[k] += tg[k];
};
const satbChord = (satb) => (q) => [...new Set(satb[q].map((m) => mod(m, 12)))];
const T = { his: tally(), ours: tally(), oursSatb: tally() };
let done = 0;
P.forEach((p, i) => {
  const x = realize(p, { r: rng(300 + i), weights: W }); if (!x.satb) return;
  const e = eighthsOf(p, x, { r: rng(900 + i) }); if (!e) return;
  const n = p.satb.length, his = Object.fromEntries(Object.entries(p.lines).map(([v, L]) => [v, cut(L, n)])), ours = Object.fromEntries(Object.entries(e.lines).map(([v, L]) => [v, cut(L, n)]));
  add(T.his, offbeats({ lines: his, satb: p.satb, chordAt: satbChord(p.satb) }), together(his), n - 1);
  add(T.ours, offbeats({ lines: ours, satb: x.satb, chordAt: (q) => pcsOf(x.chords && x.chords[q]) || satbChord(x.satb)(q) }), together(ours), n - 1);
  add(T.oursSatb, offbeats({ lines: ours, satb: x.satb, chordAt: satbChord(x.satb) }), { perfect: 0, imperfect: 0, dissonant: 0 }, n - 1);
  done++; if (done % 10 === 0) process.stderr.write(`\r${done} phrases`);
});
process.stderr.write("\n");
const pct = (a, b) => (b ? (100 * a / b).toFixed(1) : "—");
const CLS = ["chord tone by step", "chord tone by leap", "chord tone repeated", "passing", "neighbour", "anticipation", "non-chord, reached by leap", "non-chord, left by leap", "non-chord, other"];
console.log(`${done} phrases · off-beat notes a quarter: ours ${(T.ours.notes / T.ours.quarters).toFixed(2)}, his ${(T.his.notes / T.his.quarters).toFixed(2)}`);
for (const v of VOICES) {
  const o = T.ours.byVoice[v], s = T.oursSatb.byVoice[v], h = T.his.byVoice[v];
  console.log(`\n${v}: off-beat notes ours ${o.notes} (${(o.notes / T.ours.quarters).toFixed(2)} a quarter), his ${h.notes} (${(h.notes / T.his.quarters).toFixed(2)})`);
  console.log(`  ${"class (share of off-beat notes)".padEnd(30)} ours·bridge's chord  ours·sounding chord  his`);
  for (const c of CLS) console.log(`  ${c.padEnd(30)} ${pct(o.cls[c] || 0, o.notes).padStart(8)}  ${pct(s.cls[c] || 0, s.notes).padStart(18)}  ${pct(h.cls[c] || 0, h.notes).padStart(8)}`);
  console.log(`  ${"non-chord, consonant w/ bass".padEnd(30)} ${pct(o.consBass, o.notes).padStart(8)}  ${pct(s.consBass, s.notes).padStart(18)}  ${pct(h.consBass, h.notes).padStart(8)}`);
  console.log(`  ${"rubs (2nd, 7th, tritone)".padEnd(30)} ${pct(o.rub, o.notes).padStart(8)}  ${pct(s.rub, s.notes).padStart(18)}  ${pct(h.rub, h.notes).padStart(8)}`);
}
const tg = (t) => { const s = t.perfect + t.imperfect + t.dissonant; return `${s} · perfect ${pct(t.perfect, s)}, imperfect ${pct(t.imperfect, s)}, dissonant ${pct(t.dissonant, s)} %`; };
console.log(`\ntwo voices starting an off-beat note together: ours ${tg(T.ours.together)}; his ${tg(T.his.together)}`);

// the marks: deck-heard's engine sides, each off-beat note's class, and whether its quarter was marked in its voice
let marks = null;
if (process.env.ANSWERS) {
  const D = JSON.parse(fs.readFileSync(new URL("../../_shared/chorales/deck-heard.json", import.meta.url), "utf8"));
  const items = Object.fromEntries([...D.trials, ...(D.controls || [])].map((t) => [t.id, t]));
  const A = process.env.ANSWERS.split(",").flatMap((f) => JSON.parse(fs.readFileSync(f, "utf8")).answers).filter((a) => a.marks && a.marks.length);
  const M = {};
  for (const a of A) {
    const t = items[a.id]; if (!t) continue;
    const sides = a.kind === "pair" ? [[a.bachFirst ? 1 : 0, t.bridge]] : [[a.swap ? 1 : 0, t.a], [a.swap ? 0 : 1, t.b]];
    for (const [k, it] of sides) {
      const n = it.satb.length, lines = Object.fromEntries(Object.entries(it.lines).map(([v, L]) => [v, cut(L, n)]));
      for (const o of offbeats({ lines, satb: it.satb, chordAt: satbChord(it.satb) })) {
        const hit = a.marks.some((m) => m.side === k && m.quarter === o.quarter && (m.voice === o.voice || m.voice === null));
        const c = (M[o.cls] ||= { notes: 0, marked: 0 }); c.notes++; if (hit) c.marked++;
      }
    }
  }
  marks = M;
  console.log(`\nthe marks (${A.length} answers with marks; deck-heard's engine sides, the chord as sounded): marked share by class`);
  for (const c of CLS) if (M[c]) console.log(`  ${c.padEnd(30)} ${String(M[c].marked).padStart(3)} of ${String(M[c].notes).padStart(3)}  ${pct(M[c].marked, M[c].notes)} %`);
}
if (out) fs.writeFileSync(out, JSON.stringify({ phrases: done, weights: W, ...T, marks }, null, 1));
