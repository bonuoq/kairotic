// SPDX-License-Identifier: MPL-2.0
// The chorales' words: the text Bach set, a quarter at a time, on the phrases of phrases.json (the prosody thread).
// From the Chorale Corpus' edition of Breitkopf's 389 Choralgesänge (Chorale-Corpus/Bach_JS, "Beyond Ba(t)ch",
// Gerhardt, Hentschel, Phan, Kirsch, Kirsch & Gotham, TISMIR 2026; CC BY-NC-SA 4.0), its TSV tables (ms3's, read
// from the MuseScore sources):
//   node studies/_shared/chorales/tools/lyrics.mjs <Bach_JS dir> [out file]
// → out file (default studies/_shared/chorales/lyrics.json): {source, license, phrases: {id: entry}}, an entry
//   {piece, transpose, kind: "cantata" | "choralsatz", bachFound, texts: [text]}, a text
//   {stanza, bach, quarters: [quarter]} and a quarter
//   {state: "new" (a syllable struck on it) | "melisma" (a note struck, no syllable) | "held" (the soprano held),
//    syl, kind ("single" | "begin" | "middle" | "end"), stress, fermata?,
//    off?: {syl, kind, stress} (a syllable on the weak eighth of the quarter, rare)}.
// - A phrase is found in its chorale by the soprano (staff 1, voice 1): the same notes a quarter at a time, transposed
//   alike (the editions transpose some chorales), at least 85 % of the quarters; the chorale by its BWV number (the
//   movement too: "BWV 48/3"), the piece whose soprano matches best among those of the same number or work.
// - The lyrics lines are grouped in stanzas: a line beginning "N." opens stanza N, an unnumbered line after it is the
//   second text of its Stollen (the repeated first half, printed once with two texts). Where a note lacks the line,
//   another line of the same stanza is read (the Abgesang after a Stollen), never another stanza's.
// - `bach`: in a cantata's (or passion's, oratorio's) chorale, the stanza whose words the title's incipit gives — the
//   words Bach set (true), the other stanzas the edition prints over his music (false; a control: the same music,
//   words he did not set); null in a Choralsatz (no text of its own: the edition prints the hymn's first stanza).
//   `bachFound` false where the edition does not print his stanza (5 chorales, as BWV 18/5).
// - `stress`, a syllable's class (German stress, not pitch): "S" a polysyllable's stressed syllable, "S2" the secondary
//   stress of a heavy suffix (-keit, -lich, -ung…), "U" unstressed, "Ue" an unstressed final schwa (-e, -en, -er…), "C"
//   a lexical monosyllable (Gott, Herz), "F" a grammatical one (der, und, in, ich), "?" doubtful (da-/dar- adverbs).
//   Stress on the root: unstressed prefixes be- ge- er- ver- zer- ent- emp- miss- (with the roots that look like them,
//   Erde, geben, beten…), compounds and the rest on the first syllable, a few known exceptions (allein, lebendig,
//   Halleluja, eleison…), -ieren on its "ie", a final -ei of three syllables or more. 90 % of the "S" fall on a strong
//   beat (the hymns are metric).
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dir = process.argv[2];
if (!dir) throw new Error("usage: node lyrics.mjs <Chorale-Corpus/Bach_JS dir> [out file]");
const outFile = process.argv[3] || join(here, "..", "lyrics.json");
const { phrases } = JSON.parse(readFileSync(join(here, "..", "phrases.json"), "utf8"));

// ─── the TSV tables ───
const tsv = (path) => {
  const [head, ...rows] = readFileSync(path, "utf8").split("\n").filter((l) => l.length);
  const h = head.split("\t");
  // a quoted field (the titles: "Kantate, BWV 48 ""…"": III. Choral ""…""") is unquoted, its doubled quotes made one
  const field = (x = "") => (x.length > 1 && x.startsWith('"') && x.endsWith('"') ? x.slice(1, -1).replace(/""/g, '"') : x);
  return rows.map((r) => { const c = r.split("\t"), o = {}; h.forEach((k, i) => (o[k] = field(c[i]))); return o; });
};
const frac = (x) => { if (x === "" || x == null) return null; const [a, b] = String(x).split("/"); return b ? Number(a) / Number(b) : Number(a); };
const syllabic = (t) => { const b = t.startsWith("-"), e = t.endsWith("-"), s = t.replace(/^-+|-+$/g, "");
  return [s, b && e ? "middle" : b ? "end" : e ? "begin" : "single"]; };

/** The soprano's notes: [onset, midi, quarters, fermata, {line: [syllable, kind]}], ties joined. */
function soprano(piece) {
  const notes = tsv(join(dir, "notes", `${piece}.notes.tsv`)).filter((r) => r.staff === "1" && r.voice === "1");
  const lyr = {};
  for (const r of tsv(join(dir, "chords", `${piece}.chords.tsv`))) {
    if (r.staff !== "1" || r.voice !== "1" || !r.chord_id) continue;
    const d = {};
    for (let k = 1; k <= 6; k++) if (r[`lyrics_${k}`]) d[k] = syllabic(r[`lyrics_${k}`]);
    if (Object.keys(d).length) lyr[r.chord_id] = d;
  }
  const at = (r) => frac(r.quarterbeats_all_endings || r.quarterbeats);
  const ev = [];
  for (const r of notes.filter((r) => at(r) !== null).sort((a, b) => at(a) - at(b) || Number(b.midi) - Number(a.midi))) {
    const o = at(r), m = Number(r.midi), d = frac(r.duration_qb);
    const last = ev[ev.length - 1];
    if (last && Math.abs(last[0] - o) < 1e-6) continue; // a chord in the voice: its top note
    if ((r.tied === "-1" || r.tied === "0") && last && last[1] === m) { last[2] += d; continue; }
    ev.push([o, m, d, false, lyr[r.chord_id] || {}]);
  }
  return ev;
}

// ─── a phrase in its chorale ───
/** A quarter at a time from `phase`: [midi sounding, struck on it, event index, time]. */
function grid(ev, phase) {
  if (!ev.length) return [];
  const end = ev[ev.length - 1][0] + ev[ev.length - 1][2], g = [];
  let i = 0;
  for (let t = phase; t < end - 1e-6; t += 1) {
    while (i + 1 < ev.length && ev[i + 1][0] <= t + 1e-6) i++;
    const [o, m, d] = ev[i];
    g.push(o <= t + 1e-6 && t + 1e-6 < o + d ? [m, Math.abs(o - t) < 1e-6, i, t] : [null, false, null, t]);
  }
  return g;
}
/** The best place of a phrase's soprano in a grid: [share of quarters alike, after `start`, −distance], k, transposition. */
function match(p, g, start) {
  const s = p.satb.map((q) => q[0]), held = p.held.map((h) => h[0]), n = s.length;
  let best = null;
  for (let k = 0; k + n <= g.length; k++) {
    if (g[k][0] === null) continue;
    const tr = s[0] - g[k][0];
    let ok = 0;
    for (let j = 0; j < n; j++) { const [m, on] = g[k + j]; if (m !== null && m + tr === s[j] && (on !== held[j] || j === 0)) ok++; }
    const key = [ok / n, k >= start ? 1 : 0, -Math.abs(k - start)];
    if (!best || cmp(key, best[0]) > 0) best = [key, k, tr];
  }
  return best;
}
const cmp = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };

/** A phrase's quarters read in one lyrics line (another of the same stanza where a note lacks it). */
function readQuarters(ev, g, k, n, line, stanzaLines) {
  const lyricOf = (e) => { const ly = e[4]; if (ly[line]) return ly[line]; for (const l of stanzaLines) if (ly[l]) return ly[l]; return null; };
  const qs = [];
  for (let j = 0; j < n; j++) {
    const [, on, i, t] = g[k + j];
    const q = { state: "held", syl: null, kind: null };
    if (i !== null && on) {
      const l = lyricOf(ev[i]);
      q.state = l ? "new" : "melisma";
      if (l) [q.syl, q.kind] = l;
      if (ev[i][3]) q.fermata = true;
    }
    const nx = i === null ? null : i + 1;
    if (nx !== null && nx < ev.length && Math.abs(ev[nx][0] - (t + 0.5)) < 1e-6) { const l = lyricOf(ev[nx]); if (l) q.off = { syl: l[0], kind: l[1] }; }
    qs.push(q);
  }
  return qs;
}

// ─── stanzas, and the one Bach set ───
const NORM = (t) => t.toLowerCase().replace(/^\d+\.\s*/, "").replace(/['’]/g, "").replace(/[^a-zäöüß ]/g, "");
const SPELL = (t) => t.replace(/ /g, "").replace(/ß/g, "ss").replace(/th/g, "t").replace(/dt/g, "t").replace(/y/g, "i")
  .replace(/ie/g, "i").replace(/ö/g, "o").replace(/(.)\1/g, "$1");
function stanzas(ev) {
  const lines = [...new Set(ev.flatMap((e) => Object.keys(e[4]).map(Number)))].sort((a, b) => a - b), groups = [];
  for (const l of lines) {
    const sy = ev.filter((e) => e[4][l]).map((e) => e[4][l][0]);
    const m = /^(\d+)\./.exec(sy[0] || "");
    if (m || !groups.length) groups.push({ lines: [l], stanza: m ? Number(m[1]) : null, text: NORM(sy.join(" ")) });
    else { const gr = groups[groups.length - 1]; gr.lines.push(l); gr.text += " " + NORM(sy.join(" ")); }
  }
  return groups;
}
const incipit = (title) => { const m = /Chora(?:l|le)\s*"([^"]+)"/.exec(title); return m ? NORM(m[1]) : null; };
/** The stanza whose words hold the incipit's first three words, as spelt alike (a similarity of 0.8 at least). */
function bachStanza(groups, inc) {
  if (!inc) return null;
  const key = SPELL(inc.split(" ").filter(Boolean).slice(0, 3).join(""));
  if (!key) return null;
  let best = 0, bi = null;
  groups.forEach((g, i) => { const t = SPELL(g.text);
    for (let a = 0; a <= Math.max(0, t.length - key.length); a++) { const r = ratio(key, t.slice(a, a + key.length)); if (r > best) [best, bi] = [r, i]; } });
  return best >= 0.8 ? bi : null;
}
/** Ratcliff–Obershelp similarity (difflib's ratio): 2·matches / (|a| + |b|). */
function ratio(a, b) {
  const m = (a, b) => { if (!a.length || !b.length) return 0;
    let bi = 0, bj = 0, bk = 0;
    for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) { let k = 0; while (i + k < a.length && j + k < b.length && a[i + k] === b[j + k]) k++; if (k > bk) [bi, bj, bk] = [i, j, k]; }
    return bk ? bk + m(a.slice(0, bi), b.slice(0, bj)) + m(a.slice(bi + bk), b.slice(bj + bk)) : 0; };
  return a.length + b.length ? (2 * m(a, b)) / (a.length + b.length) : 0;
}

// ─── German stress ───
const PREFIXES = ["be", "ge", "er", "ver", "zer", "ent", "emp", "miss"];
const ROOT_FIRST = new Set("erde erden geben gebe gebt geber beste besten bester bestes beten betet gehen gehet gehn erben erbe ernte gestern gegend gerne ernstlich ehre ehren engel engeln erste ersten bethlehem beter gebet".split(" "));
const FIXED = { allein: 1, alleine: 1, lebendig: 1, lebendge: 1, barmherzig: 1, barmherzigkeit: 1, barmherzgen: 1, maria: 1, marien: 1,
  jerusalem: 1, halleluja: 2, hallelujah: 2, alleluja: 2, eleison: 1, eleis: 1, umfangen: 1, umgeben: 1, umringt: 1, herausgerissen: 1,
  vorhanden: 1, dadurch: 1, vollbracht: 1, vollenden: 1, vollendet: 1, unendlich: 1, unsterblich: 1, wiewohl: 1, hosianna: 2,
  immanuel: 1, emanuel: 1, kreatur: 2, natur: 1, person: 1, majestät: 2, regiment: 2, sakrament: 2, element: 2, prophet: 1,
  propheten: 1, melodei: 2, arznei: 1, jehova: 2, messias: 1, trompeten: 1, posaunen: 1, apostel: 1, triumph: 1, triumphieren: 2,
  regieren: 1, regiert: 1, regierst: 1, studieren: 1, marter: 0, jesu: 0, jesus: 0, jesum: 0, hinfort: 1, fürwahr: 1, vielleicht: 1,
  zuvor: 1, empor: 1, hinweg: 1, hernach: 1, sobald: 1, alsbald: 1, wohlan: 1, warum: 1, woher: 1, wohin: 1, hervor: 1, herab: 1,
  hinab: 1, hinauf: 1, heraus: 1, hinein: 1, herein: 1, voran: 1, vorbei: 1, zurück: 1, zusammen: 1, zugleich: 1, zuletzt: 1,
  zumal: 1, zuvorn: 1, daher: 1, dahin: 1, davon: 1, dafür: 1, dabei: 1, dazu: 1, damit: 1, darauf: 1, daraus: 1, darin: 1,
  darein: 1, darnach: 1, danach: 1, darob: 1, hiemit: 1, hiermit: 1, wofür: 1, womit: 1, worauf: 1, überall: 2, jedoch: 1,
  obgleich: 1, obschon: 1 };
const AMBIG = new Set("darum drum dennoch also ohne aber oder unter über wider gegen nach durch gebenedeiet eben ehe allzeit herzliebster herzlieber".split(" "));
const FUNCTION = new Set(`der die das den dem des ein eine einen einem einer eines kein ich du er sie es wir ihr mich dich sich mir dir
 uns euch ihm ihn ihnen mein dein sein meim deim in an auf aus bei mit nach von vor zu zum zur für durch um ob bis gen ins im am
 vom beim aufs und oder doch denn daß dass wenn als wie so ob weil da wo noch schon nur auch ist sind bin bist war hat hab hast hatt wird
 wirst will soll kann mag muss muß nicht nit s ja nun`.split(/\s+/));
const SECONDARY = /^(keit|heit|schaft|tum|sam|bar|nis|niss|lich|ung|ungen|reich|zeit|los|haft)$/;
const SCHWA = /^(e|en|er|el|es|et|em|ern|eln|est|ens|ers|elt|ert)$/;
const norm = (w) => w.toLowerCase().replace(/['’]/g, "").replace(/[^a-zäöüßéè]/g, "");
function stressIndex(word, syls) {
  const w = norm(word), s = syls.map(norm);
  if (AMBIG.has(w)) return null;
  if (w in FIXED) return FIXED[w] < s.length ? FIXED[w] : null;
  if (/i(e)?r(en|et|t|st|te|ten)$/.test(w)) for (let k = s.length - 1; k >= 0; k--) if (s[k].includes("ie") || s[k].endsWith("i")) return k;
  if (w.endsWith("ei") && s.length >= 3 && s[s.length - 1].endsWith("ei")) return s.length - 1;
  if (PREFIXES.includes(s[0]) && !ROOT_FIRST.has(w) && s.length >= 2) return 1;
  return 0;
}
function classify(word, syls) {
  const w = norm(word);
  if (syls.length === 1) return [FUNCTION.has(w) || FUNCTION.has(norm(syls[0])) ? "F" : "C"];
  const k = stressIndex(word, syls);
  if (k === null) return syls.map(() => "?");
  return syls.map((x, i) => {
    if (i === k) return "S";
    if (i > k && SECONDARY.test(norm(x))) return "S2";
    const body = norm(x).replace(/^[^aeiouäöüy]+/, "");
    return i === syls.length - 1 && SCHWA.test(body || "x") ? "Ue" : "U";
  });
}
const clean = (s) => s.replace(/ /g, " ").trim().replace(/^\d+\.\s*/, "").replace(/[^\p{L}'’-]/gu, "").replace(/’/g, "'").replace(/^-+|-+$/g, "");
/** Each syllable of a phrase's text (on the quarter or its weak eighth) given its word's stress class. */
function stress(qs) {
  const slots = [];
  qs.forEach((q) => { if (q.syl) slots.push([q, q.syl, q.kind, "syl"]); if (q.off) slots.push([q.off, q.off.syl, q.off.kind, "syl"]); });
  let cur = null;
  const flush = () => { if (!cur) return; const w = cur.map((x) => x[1]).join(""); if (w) classify(w, cur.map((x) => x[1])).forEach((c, i) => (cur[i][0].stress = c)); cur = null; };
  for (const [o, syl, kind] of slots) {
    const s = clean(syl);
    if (!s) continue;
    if (kind === "single" || kind === "begin" || !kind) { flush(); cur = [[o, s]]; if (kind !== "begin") flush(); }
    else { (cur ||= []).push([o, s]); if (kind === "end") flush(); }
  }
  flush();
  return qs;
}

// ─── the chorales ───
const ROMAN = (r) => { const v = { I: 1, V: 5, X: 10, L: 50 }; let n = 0; for (let i = 0; i < r.length; i++) n += v[r[i]] < (v[r[i + 1]] || 0) ? -v[r[i]] : v[r[i]]; return n; };
const meta = tsv(join(dir, "metadata.tsv"));
const pieces = meta.map((r) => { const m = /BWV\s*(\d+[a-z]?)/.exec(r.workTitle), mv = /":\s*([IVXL]+)\./.exec(r.workTitle);
  return { piece: r.piece, title: r.workTitle, work: m ? m[1] : null, mv: mv ? ROMAN(mv[1]) : null }; });
const unescape = (s) => s.replace(/&uuml;/g, "ü").replace(/&ouml;/g, "ö").replace(/&auml;/g, "ä").replace(/&amp;/g, "&");
const byChorale = new Map();
for (const p of phrases) { if (!byChorale.has(p.chorale)) byChorale.set(p.chorale, []); byChorale.get(p.chorale).push(p); }
const cache = new Map(), soprOf = (pc) => { if (!cache.has(pc)) cache.set(pc, soprano(pc)); return cache.get(pc); };
const out = {};
const report = { chorales: 0, phrases: 0, aligned: 0, missing: [], weak: 0 };
for (const [num, phs] of byChorale) {
  report.chorales++; report.phrases += phs.length;
  const nums = [];
  for (let part of unescape(phs[0].bwv).replace("BWV", "").split(/&|;/)) {
    part = part.replace(/\(\d+\)/g, "").trim();
    const m = /^(\d+[a-z]?)(?:\/([\d,]+))?/.exec(part);
    if (!m) continue;
    const mvs = (m[2] || "").split(",").filter(Boolean);
    if (mvs.length) mvs.forEach((x) => nums.push(`${m[1]}/${Number(x)}`)); else nums.push(`${m[1]}/null`);
  }
  const works = new Set(nums.map((n) => n.split("/")[0]));
  let cands = pieces.filter((p) => nums.includes(`${p.work}/${p.mv}`));
  if (!cands.length) cands = pieces.filter((p) => works.has(p.work));
  let best = -1, chosen = null;
  for (const pc of cands) {
    const ev = soprOf(pc.piece);
    if (!ev.some((e) => Object.keys(e[4]).length)) continue;
    const gs = [grid(ev, 0), grid(ev, 0.5)];
    const m = phs.reduce((a, p) => a + Math.max(...gs.map((g) => (match(p, g, 0) || [[0]])[0][0])), 0) / phs.length;
    if (m > best) [best, chosen] = [m, pc];
  }
  if (!chosen) { report.missing.push(num); continue; }
  const ev = soprOf(chosen.piece), grids = { 0: grid(ev, 0), 0.5: grid(ev, 0.5) }, start = { 0: 0, 0.5: 0 };
  const groups = stanzas(ev), inc = incipit(chosen.title), bg = bachStanza(groups, inc);
  for (const p of phs) {
    const res = [];
    for (const ph of [0, 0.5]) { const b = match(p, grids[ph], start[ph]); if (b) res.push([b[0][0], ph, b[1], b[2]]); }
    res.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    if (!res.length || res[0][0] < 0.85) { report.weak++; continue; }
    const [, ph, k, tr] = res[0], n = p.satb.length;
    start[ph] = k + n;
    const texts = [];
    groups.forEach((gr, gi) => {
      for (const l of gr.lines) {
        const qs = readQuarters(ev, grids[ph], k, n, l, gr.lines);
        const same = texts.some((t) => t.group === gi && JSON.stringify(t.quarters) === JSON.stringify(qs));
        if (qs.some((q) => q.state === "new") && !same) texts.push({ group: gi, stanza: gr.stanza, bach: inc ? bg === gi : null, quarters: qs });
      }
    });
    if (!texts.length) { report.weak++; continue; }
    // the main text first: Bach's stanza where it is known, the first printed otherwise
    texts.sort((a, b) => (b.bach === true) - (a.bach === true));
    out[p.id] = { piece: chosen.piece, transpose: tr, kind: inc ? "cantata" : "choralsatz", bachFound: inc ? bg !== null : null,
      texts: texts.map(({ group, ...t }) => ({ ...t, quarters: stress(t.quarters) })) };
    report.aligned++;
  }
}
writeFileSync(outFile, JSON.stringify({
  source: "The Chorale Corpus' digital edition of Bach's 389 Choralgesänge (Breitkopf & Härtel, ed. no. 3765; digitised by Gertim Alberda), https://github.com/Chorale-Corpus/Bach_JS (Gerhardt, Hentschel, Phan, Kirsch, Kirsch & Gotham, Beyond Ba(t)ch, TISMIR 9(1), 2026), aligned to phrases.json",
  license: "CC BY-NC-SA 4.0 (https://creativecommons.org/licenses/by-nc-sa/4.0/): adapted from the Chorale Corpus' edition and from phrases.json",
  phrases: out }));
console.log(JSON.stringify({ ...report, missing: report.missing.length }));
