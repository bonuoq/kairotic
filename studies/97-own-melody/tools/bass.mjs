// SPDX-License-Identifier: MPL-2.0
// Study 97 · which of its notes a chord has in the bass, and how the bass goes on from it: counted into bass.edn, in Bach's
// chorales (but every fifth, kept out to measure against) and in the chorale preludes of his Orgelbüchlein whose melody lies on top in
// long notes.
//   node studies/97-own-melody/tools/bass.mjs --check            fails if what is kept of the chorales is not what is counted
//   node studies/97-own-melody/tools/bass.mjs <little-organ-analyses>    writes it all, from a copy of
//                                                                https://github.com/yui-u/little-organ-analyses (not kept here)
import { readFileSync, writeFileSync } from "node:fs";
import { LABELS, tonicOf, chordOf, corpus } from "./steps.mjs";

const mod = (a, n) => ((a % n) + n) % n;
/** A chord as the bass sees it: the dominant of a degree is a dominant. */
export const role = (id) => (id.includes("/") ? id.split("/")[0] : id);
const NOTE = { M: { 0: 0, 4: 1, 7: 2 }, m: { 0: 0, 3: 1, 7: 2 }, d: { 0: 0, 3: 1, 6: 2 }, s: { 0: 0, 4: 1, 7: 2, 10: 3 } };
/** How a bass goes on, whatever its octave. */
export const motion = (a, b) => ["same", "up-step", "up-step", "up-3rd", "up-3rd", "4th-5th", "tritone", "4th-5th", "down-3rd", "down-3rd", "down-step", "down-step"][mod(b - a, 12)];

/** The chorales' phrases as [{mode, chords: [{id, note, bass, leaves}]}]; null cuts a phrase. */
export const chorales = (phrases) => phrases.map((p) => {
  const { pc, mode } = tonicOf(p.keys.at(-1)), out = [];
  p.satb.forEach((v) => {
    const c = chordOf(v); if (!c) return; const id = LABELS[mode][mod(c.r - pc, 12) + c.q], note = NOTE[c.q][mod(v[3] - c.r, 12)];
    if (id === undefined || note === undefined) { if (out.at(-1)) out.push(null); return; }
    const had = out.at(-1); if (had && had.id === id) { had.leaves = v[3]; return; }
    out.push({ mode, id: role(id), was: id, note, bass: v[3], leaves: v[3] });
  });
  return out;
});

/** Those of the Orgelbüchlein with the melody on top in long notes; not here BWV 611, 614, 615, 618, 622 and 641. */
const PRELUDES = Array.from({ length: 46 }, (_, i) => 599 + i).filter((n) => ![611, 614, 615, 618, 622, 634, 641].includes(n));
const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, DEG = { i: 0, ii: 2, iii: 4, iv: 5, v: 7, vi: 9, vii: 11 }, BEAT = { "4/4": 1, "3/4": 1, "3/2": 2, "2/2": 2, "12/8": 1.5 };
function score(xml) {
  const notes = []; let L = 4, end = 0, ts = "";
  xml.split(/<part /).slice(1).forEach((part, pi) => {
    let div = 1; const tied = new Map();
    for (const m of part.split(/<measure /).slice(1)) {
      const num = Number(m.match(/number="(\d+)"/)[1]), evs = []; let t = 0, prev = 0, len = 0;
      for (const [e] of m.matchAll(/<(attributes|note|backup|forward)\b[\s\S]*?<\/\1>/g)) {
        const say = (tag) => e.match(new RegExp(`<${tag}[^>]*>([^<]*)</${tag}>`))?.[1], d = Number(say("duration") || 0) / div;
        if (e.startsWith("<attributes")) { if (say("divisions")) div = Number(say("divisions")); if (say("beats")) { ts = `${say("beats")}/${say("beat-type")}`; L = (Number(say("beats")) * 4) / Number(say("beat-type")); } }
        else if (e.startsWith("<backup")) t -= d;
        else if (e.startsWith("<forward")) t += d;
        else if (!e.includes("<grace")) {
          const s = e.includes("<chord") ? prev : t; if (!e.includes("<chord")) { prev = t; t += d; } len = Math.max(len, t);
          if (say("step")) evs.push({ s, d, midi: 12 * (Number(say("octave")) + 1) + PC[say("step").toLowerCase()] + Number(say("alter") || 0), voice: `${pi}/${say("voice")}`, stop: /<tie [^>]*type="stop"/.test(e) });
        }
      }
      const base = (num - 1) * L + (num === 0 ? L - len : 0);
      for (const { s, d, midi, voice, stop } of evs) { const k = voice + midi, had = tied.get(k); if (stop && had && Math.abs(had.off - base - s) < 1e-3) had.off = base + s + d; else { const n = { on: base + s, off: base + s + d, midi }; notes.push(n); tied.set(k, n); } }
      end = Math.max(end, base + len);
    }
  });
  return { notes, end, ts, L };
}
function analysis(text, L, beat) {
  const out = []; let key = null;
  for (const line of text.split("\n")) {
    const m = line.trim().match(/^m(\d+)\s+(.*)$/); if (!m) continue; let b = 1;
    for (const w of m[2].split(/\s+/)) {
      if (/^b[\d.]+$/.test(w)) b = Number(w.slice(1)); else if (/^[A-Ga-g][#b]*:$/.test(w)) key = w.slice(0, -1);
      else out.push({ at: (Number(m[1]) - 1) * L + (b - 1) * beat, label: w, key });
    }
  }
  return out;
}
const degree = (d, minor) => { const r = d.replace(/o$/, ""), low = r.toLowerCase(), up = r !== low; if (!(low in DEG)) return null; return { s: DEG[low] - (minor && (low === "iii" || (up && (low === "vi" || low === "vii"))) ? 1 : 0), up }; };
export function preludes(dir) {
  return PRELUDES.map((n) => {
    const { notes, end, ts, L } = score(readFileSync(`${dir}/little-organ-book-mxl/BWV${n}_v2_score.musicxml`, "utf8")), said = analysis(readFileSync(`${dir}/little-organ-book-rntxt/BWV${n}_v2_analysis.rntxt`, "utf8"), L, BEAT[ts]), out = [];
    said.forEach(({ at, label, key }, i) => {
      const z = said[i + 1]?.at ?? end, here = notes.filter((x) => x.on < z - 1e-6 && x.off > at + 1e-6), first = here.filter((x) => x.on <= at + 1e-6);
      if (z - at < 1e-6) return; if (!here.length || !key) { out.push(null); return; }
      const [d, of] = label.split("/"), home = { t: mod(PC[key[0].toLowerCase()] + (key.match(/#/g) || []).length - (key.slice(1).match(/b/g) || []).length, 12), minor: key[0] === key[0].toLowerCase() };
      const o = of && degree(of, home.minor), k = o ? { t: mod(home.t + o.s, 12), minor: !o.up } : home, x = degree(d, k.minor); if (!x || (of && !o)) { out.push(null); return; }
      let r = mod(k.t + x.s, 12); const has = (iv, ns = here) => ns.some((y) => mod(y.midi - r, 12) === iv), low = (ns) => Math.min(...ns.map((y) => y.midi)), bass = low(first.length ? first : here), last = here.filter((y) => y.off >= z - 1e-6);
      const maj = has(4), dominant = maj && /^v/i.test(d) && x.s === 7, seventh = dominant && has(10, first.length ? first : here);
      // a V without its root is a vii
      let id = dominant ? (seventh ? "V7" : "V") : d.replace(/o$/, ""), note = { 0: 0, 3: 1, 4: 1, 6: 2, 7: 2, 10: 3 }[mod(bass - r, 12)]; if (note === 3 && !seventh) note = undefined;
      if (dominant && !has(0) && has(10)) { id = "vii"; note = { 4: 0, 7: 1, 10: 2 }[mod(bass - r, 12)]; }
      if (note === undefined) { out.push(null); return; }
      const mode = k.minor ? "minor" : "major", was = `${r} ${id}`, had = out.at(-1);
      if (had && had.r === r && (had.id === id || (had.id === "V" && id === "V7"))) { had.leaves = low(last.length ? last : here); return; }
      // the 6/4 of a cadence is its V's
      if (had && had.note === 2 && /^i$/i.test(had.id) && id[0] === "V" && mod(had.bass - r, 12) === 0 && note === 0) out.pop();
      out.push({ mode, id, was, r, note, bass, leaves: low(last.length ? last : here) });
    });
    return out;
  });
}

/** {notes: {mode {chord [root 3rd 5th 7th]}}, last: the same, of the chord before the last, moves: {"a 7th chord's or a triad's note, the last in the bass" {motion [how often, by chance]}}} */
export function count(pieces) {
  const T = { notes: { major: {}, minor: {} }, last: {}, moves: {} }, pairs = [];
  const put = (m, c) => { (m[c.id] ??= [0, 0, 0, 0])[c.note]++; };
  for (const cs of pieces) cs.forEach((c, i) => { if (!c) return; put(T.notes[c.mode], c); if (i === cs.length - 2 && cs[i + 1]) put(T.last, c); if (cs[i + 1]) pairs.push([c, cs[i + 1]]); });
  // by chance: the same two chords, each with a note in the bass as often as that chord has it
  const tones = { M: [0, 4, 7], m: [0, 3, 7], d: [0, 3, 6], s: [0, 4, 7, 10] };
  const quality = (id) => (id === "V7" ? "s" : id === "vii" || id === "ii*" ? "d" : /^[iv]+(-dorian)?$/.test(id) ? "m" : "M");
  for (const [a, b] of pairs) {
    // the note it is left from, which a bass that moves has changed; one that is not the chord's says nothing here
    const own = tones[quality(a.id === "ii" && a.mode === "minor" ? "ii*" : a.id)], left = own.indexOf(mod(a.leaves - a.bass + own[a.note], 12)); if (left < 0) continue;
    const k = (a.id === "V7" ? "7th-chord " : "triad ") + left, m = (T.moves[k] ??= {}), add = (w, n, v) => { (m[w] ??= [0, 0])[n] += v; };
    add(motion(a.leaves, b.bass), 0, 1);
    const ts = tones[quality(b.id === "ii" && b.mode === "minor" ? "ii*" : b.id)], root = b.bass - ts[b.note], w = T.notes[b.mode][b.id], all = w.reduce((x, y) => x + y, 0);
    ts.forEach((s, j) => add(motion(a.leaves, root + s), 1, w[j] / all));
  }
  return T;
}
const edn = (m) => "{" + Object.entries(m).sort((a, b) => b[1].reduce((x, y) => x + y) - a[1].reduce((x, y) => x + y) || (a[0] < b[0] ? -1 : 1)).map(([k, v]) => `"${k}" [${v.map((n) => Math.round(n)).join(" ")}]`).join(" ") + "}";
const table = (name, T, n, why) => ` :${name} {:pieces ${n}
  :why "${why}"
  :notes {"major" ${edn(T.notes.major)}
          "minor" ${edn(T.notes.minor)}}
  :last ${edn(T.last)}
  :moves {${Object.keys(T.moves).sort().map((k) => `"${k}" ${edn(T.moves[k])}`).join("\n          ")}}}`;
const inChorales = () => { const ps = corpus().filter((p) => p.chorale % 5); return table("chorales", count(chorales(ps)), ps.length, "Bach's chorales"); };

if (process.argv[1]?.endsWith("97-own-melody/tools/bass.mjs")) {
  const at = new URL("../bass.edn", import.meta.url), dir = process.argv[2];
  if (dir === "--check") { const ok = readFileSync(at, "utf8").includes(inChorales()); console.log(ok ? "✓ 97-own-melody/bass.edn: the chorales are what is counted" : "✗ 97-own-melody/bass.edn is stale: see studies/97-own-melody/tools/bass.mjs"); process.exit(ok ? 0 : 1); }
  if (!dir) { console.log("say where little-organ-analyses is, or --check"); process.exit(1); }
  const ps = preludes(dir);
  writeFileSync(at, `;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · bass: which of its notes a chord has in the bass, and how the bass goes on. GENERATED by
;; tools/bass.mjs: do not edit.
;;   :notes  {mode {chord [root 3rd 5th 7th]}}, where it starts; the dominant of a degree counts with V, V7 or vii
;;   :last   the same, for the chord before a phrase's (or a piece's) last
;;   :moves  {the note its bass is left from {how it goes on [how often, how often by chance with the same two chords]}}
;; Sources of the counts, which include none of their content (THIRD_PARTY.md, "Tables counted from Bach's chorales"):
;;   :chorales  Craig Stuart Sapp's digital edition of the 370 chorales, © 2009, CC BY-NC-SA 4.0,
;;              https://github.com/craigsapp/bach-370-chorales; all but one in five, a chord a quarter
;;   :preludes  Little Organ Book Dataset, © Les Éditions Outremontaises 2008, © H. Asai, Y. Gao, S. Shimosaka, S. Tojo and
;;              Y. Uehara 2022, CC BY-NC 3.0, https://github.com/yui-u/little-organ-analyses; its chords are organists'
{${table("preludes", count(ps), ps.length, "Bach's Orgelbüchlein").slice(1)}
${inChorales()}}
`); console.log("97-own-melody: wrote bass.edn");
}
