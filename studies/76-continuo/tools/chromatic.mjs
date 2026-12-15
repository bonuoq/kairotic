// SPDX-License-Identifier: MPL-2.0
// Study 76 · chromatic.mjs (#353, step 5; from the repository root: node studies/76-continuo/tools/chromatic.mjs [phrases: 150]).
// The chromatic eighths by class: an off-beat note of alto, tenor or bass out of its quarter's scale.
//   next chord — left by a semitone to a tone of the next quarter's chord (an applied leading note or its flat counterpart);
//   next key   — in the next quarter's key's scale (the key changes there), not so led;
//   neither.
// And for each: the unaltered letter sounded in another voice in the quarter before, the same or the next (a cross relation),
// and a diminished 3rd in the line (the altered note to or from the note two letters off, a whole tone away).
import fs from "fs";
const R = await import("../kairotic/realize.mjs");
const P = JSON.parse(fs.readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url))).phrases.filter((p) => R.isHeldOut(p) && p.lines).slice(0, +process.argv[2] || 150);
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, mod = (a, m) => ((a % m) + m) % m, E = 1e-6;
const tonic = (k) => { const m = /^([A-G])([#♯b♭]*)/.exec(k); return mod(PC[m[1]] + [...m[2]].reduce((s, a) => s + ("#♯".includes(a) ? 1 : -1), 0), 12); };
// scale degree (0–6) of each in-scale pitch class
const degs = (k) => { const t = tonic(k), M = /minor/.test(k) ? { 0: 0, 2: 1, 3: 2, 5: 3, 7: 4, 8: 5, 9: 5, 10: 6, 11: 6 } : { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 }; const o = {}; for (const [i, d] of Object.entries(M)) o[mod(t + +i, 12)] = d; return o; };
const T = { ours: {}, his: {} }, inc = (who, k) => (T[who][k] = (T[who][k] || 0) + 1);
const at = (lines, v, q) => lines[v].filter(([on, , d]) => on < q + 1 - E && on + d > q + E).map(([, m]) => mod(m, 12));
P.forEach((p, i) => {
  const x = R.realize(p, { r: R.rng(300 + i) }); if (!x.satb) return; const e = R.eighthsOf(p, x, { r: R.rng(900 + i) }); if (!e) return;
  const n = p.satb.length;
  for (const [who, lines, keys, sat] of [["ours", e.lines, x.keys, x.satb], ["his", p.lines, p.keys, p.satb]]) for (const v of ["alto", "tenor", "bass"]) {
    const L = lines[v].filter(([on]) => on < n - 1 + E);
    for (let j = 0; j < L.length; j++) {
      const [on, m] = L[j], q = Math.floor(on + E);
      if (Math.abs(on - Math.round(on)) < E) continue; inc(who, "off-beat notes");
      const D = degs(keys[q]), pc = mod(m, 12); if (pc in D) continue;
      inc(who, "out of scale");
      const nx = L[j + 1], pv = L[j - 1];
      const up = nx ? nx[1] > m : true, raised = (mod(pc - 1, 12) in D) && (up || !(mod(pc + 1, 12) in D));
      const plain = raised ? mod(pc - 1, 12) : mod(pc + 1, 12), deg = D[plain];
      const q2 = nx ? Math.floor(nx[0] + E) : n;
      const cls = nx && Math.abs(nx[1] - m) === 1 && q2 < n && sat[q2].some((z) => mod(z, 12) === mod(nx[1], 12)) ? "next chord"
        : q + 1 < n && keys[q + 1] !== keys[q] && pc in degs(keys[q + 1]) ? "next key" : "neither";
      inc(who, cls); inc(who, (raised ? "raised" : "lowered") + " · " + cls);
      const others = ["soprano", "alto", "tenor", "bass"].filter((w) => w !== v);
      const cross = [q - 1, q, q + 1].filter((r) => r >= 0 && r < n).some((r) => others.some((w) => at(lines, w, r).includes(plain)));
      if (cross) { inc(who, "cross relation"); inc(who, "cross relation · " + cls); }
      const dim3 = [pv, nx].some((z) => z && Math.abs(z[1] - m) === 2 && (mod(z[1], 12) in D) && D[mod(z[1], 12)] === mod(deg + (z[1] > m ? 2 : -2), 7));
      if (dim3) { inc(who, "diminished 3rd in the line"); inc(who, "dim 3rd · " + cls); }
    }
  }
});
const pct = (o, k, b) => `${(100 * (o[k] || 0) / (o[b] || 1)).toFixed(1).padStart(5)}% (${o[k] || 0}/${o[b] || 0})`;
console.log("".padEnd(36), "ours".padEnd(18), "his");
console.log("out of scale, of the off-beat notes".padEnd(36), pct(T.ours, "out of scale", "off-beat notes").padEnd(18), pct(T.his, "out of scale", "off-beat notes"));
for (const k of ["next chord", "next key", "neither", "raised · next chord", "lowered · next chord", "raised · next key", "lowered · next key", "raised · neither", "lowered · neither", "cross relation", "cross relation · next chord", "cross relation · next key", "cross relation · neither", "diminished 3rd in the line", "dim 3rd · next chord", "dim 3rd · next key", "dim 3rd · neither"])
  console.log(k.padEnd(36), pct(T.ours, k, "out of scale").padEnd(18), pct(T.his, k, "out of scale"));
