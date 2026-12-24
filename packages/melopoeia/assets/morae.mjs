// SPDX-License-Identifier: MPL-2.0
// Kairotic · @kairotic/melopoeia (from Study 77) · the prosody engine for a language counted in morae (discussion #536, step 3): Japanese, from
// lang/ja.edn. A text in Hepburn romaji (or kana, read through the file's table) → its morae (the moraic nasal N,
// a geminate's first half Q and a long vowel's second half R among them), each word's pitch accent from the lexicon
// or from a mark in the text, the pitch of each mora as Tokyo's pattern gives it, the counts of a form (5-7-5) and a
// line's time in one of the file's readings (Bekku's eight slots, or the morae as they are).
//
//   moraProsodyOf(lang) → { readText, wordMorae, scan, timeOf, scansionText, form, METRES, lang }
//   readText's lines carry .units (the morae), as the syllable engine's carry .syllables; scan and timeOf take the
//   same arguments and give the same shapes, so that what reads a line's time (aoidos) can read either.

const asSet = (x) => new Set(Array.isArray(x) ? x : x == null ? [] : [x]);
const escape = (c) => c.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");

export function moraProsodyOf(lang) {
  const T = lang.text || {}, M = lang.morae || {}, A = lang.accent || {}, Ln = lang.lines || {};
  const VOWELS = new Set([...(M.vowels || "aeiou")]);
  const LONG = M["long-vowels"] || {};
  const ONSETS = [...(M.onsets || [])].sort((a, b) => b.length - a.length);
  const kanaT = (T.kana && T.kana.table) || {}, kanaDouble = asSet(T.kana && T.kana["double-next"]), kanaLong = asSet(T.kana && T.kana.lengthen);
  const kanaKeys = Object.keys(kanaT).sort((a, b) => b.length - a.length);
  const isKana = (c) => /[぀-ヿ]/.test(c);
  const MACRON = Object.fromEntries(Object.entries(LONG).filter(([k]) => "āīūēō".includes(k)).map(([k, v]) => [v, k]));
  const inline = A.inline || {}, KMARK = asSet(inline.kernel), FLAT = asSet(inline.flat);
  const lex = A.lexicon || {}, CUT = asSet(T.cut);
  const pause = [...asSet(T.pause)], strip = [...asSet(T.strip)];
  const PAUSE = new RegExp(`[${pause.map(escape).join("")}]`);
  const STRIP = new RegExp(`[${[...pause, ...strip].map(escape).join("")}]`, "g");
  const BREAK = new RegExp([...asSet(T["line-break"])].map(escape).join("|") || "\\n");
  const special = Object.fromEntries((M.special || []).map((r) => [r.is, r]));

  /** Kana → romaji (the file's table; っ doubles the next consonant, ー lengthens the vowel before it). */
  function fromKana(s) {
    let out = "", double = false;
    for (let i = 0; i < s.length;) {
      const c = s[i];
      if (kanaDouble.has(c)) { double = true; i++; continue; }
      if (kanaLong.has(c)) { const v = out[out.length - 1]; out = out.slice(0, -1) + (MACRON[v] || v + v); i++; continue; }
      const k = kanaKeys.find((key) => s.startsWith(key, i));
      if (!k) { out += c; i++; continue; }
      let r = kanaT[k];
      if (double) { r = (r.startsWith("ch") ? "t" : r[0]) + r; double = false; }
      out += r; i += k.length;
    }
    // (ん is written n' in the table; the ' kept only where a vowel or y follows, as Hepburn writes it)
    return out.replace(/n'(?![aeiouyāīūēō])/g, "n");
  }

  /**
   * A word → {text (romaji as read), morae [{text, kind: "CV" | "V" | "N" | "Q" | "R", onset, vowel}], kernel (from a
   * mark in the text: a mora count, 0 for none; undefined if not marked)}.
   */
  function wordMorae(word) {
    let w = String(word).normalize("NFC");
    if ([...w].some(isKana)) w = fromKana(w);
    w = (T.case === "keep" ? w : w.toLowerCase());
    const morae = [];
    let kernel, plain = "";
    const chars = [...w];
    for (let i = 0; i < chars.length;) {
      const c = chars[i], next = chars[i + 1];
      // an accent mark: after the mora where the pitch falls (n' before a vowel or y is the nasal's separator)
      if (KMARK.has(c) && !(c === "'" && chars[i - 1] === "n" && next && (VOWELS.has(next) || LONG[next] || next === "y"))) { kernel = morae.length; i++; continue; }
      if (FLAT.has(c)) { kernel = 0; i++; continue; }
      if (c === "'") { i++; continue; }
      if (LONG[c]) {
        morae.push({ text: c, kind: "V", onset: "", vowel: LONG[c] }, { text: "", kind: "R", onset: "", vowel: LONG[c] });
        plain += c; i++; continue;
      }
      if (VOWELS.has(c)) {
        const prev = morae[morae.length - 1];
        const isR = special.R && prev && prev.vowel === c && (prev.kind === "V" || prev.kind === "CV" || prev.kind === "R");
        morae.push(isR ? { text: c, kind: "R", onset: "", vowel: c } : { text: c, kind: "V", onset: "", vowel: c });
        plain += c; i++; continue;
      }
      // the moraic nasal: an n not before a vowel or y
      if (special.N && c === special.N.letter && !(next && (VOWELS.has(next) || LONG[next] || next === "y"))) {
        morae.push({ text: c, kind: "N", onset: "", vowel: "" }); plain += c; i++; continue;
      }
      // a geminate's first half: a doubled consonant, or t before ch
      if (special.Q && next && !VOWELS.has(c) && !LONG[c] && c !== "n" && (c === next || (c === "t" && next === "c" && chars[i + 2] === "h"))) {
        morae.push({ text: c, kind: "Q", onset: "", vowel: "" }); plain += c; i++; continue;
      }
      const rest = chars.slice(i).join("");
      const on = ONSETS.find((o) => rest.startsWith(o) && (VOWELS.has(rest[o.length]) || LONG[rest[o.length]]));
      if (!on) { i++; continue; }                             // (a letter that makes no mora: read past)
      const v = rest[on.length];
      if (LONG[v]) morae.push({ text: on + v, kind: "CV", onset: on, vowel: LONG[v] }, { text: "", kind: "R", onset: "", vowel: LONG[v] });
      else morae.push({ text: on + v, kind: "CV", onset: on, vowel: v });
      plain += on + v; i += on.length + 1;
    }
    return { text: plain, morae, kernel };
  }

  // ─── the accent: Tokyo's pattern over a word and the particles after it ───
  const P = A.pattern || {};
  /** A word's pitches (H/L, or null if its kernel is unknown) for n morae with the kernel k. */
  function pitches(n, k) {
    if (k === null || k === undefined) return Array(n).fill(null);
    return Array.from({ length: n }, (_, i) => {
      const m = i + 1;
      if (k === 1) return m === 1 ? "H" : "L";
      if (m === 1 && P["first-low-unless-kernel"]) return "L";
      if (k === 0) return "H";
      return m <= k ? "H" : "L";
    });
  }

  /**
   * A text in lines → [{text, words: [{text, morae, kernel, particle, source, status, pause, cut}], units (the morae
   * of the line: text, kind, onset, vowel, word, inWord, last, pitch (H/L/null), accent ("rise", "kernel", "rise-kernel" or null), kernel (the pitch falls after it),
   * pause, cut), count}].
   */
  function readText(text) {
    const lines = String(text).split(BREAK).map((s) => s.trim()).filter(Boolean);
    return lines.map((line) => {
      const words = [];
      // (two words written apart that the lexicon has as one — furu ike, furuike — read as one)
      const toks = line.split(/\s+/).filter(Boolean), keyOf = (t) => wordMorae(t.replace(STRIP, "")).text;
      for (let i = 0; i + 1 < toks.length; i++) {
        const a = keyOf(toks[i]), b = keyOf(toks[i + 1]);
        if (lex[a + b] && !lex[a] && !lex[b] && !PAUSE.test(toks[i])) { toks.splice(i, 2, toks[i] + toks[i + 1]); }
      }
      for (const tok of toks) {
        const clean = tok.replace(STRIP, "");
        const r = wordMorae(clean);
        if (!r.morae.length) continue;
        const entry = lex[r.text.normalize("NFD").replace(/\p{M}/gu, "")] || lex[r.text] || {};
        const particle = !!entry.particle;
        const kernel = r.kernel !== undefined ? r.kernel : particle ? undefined : entry.kernel ?? null;
        words.push({ text: r.text, morae: r.morae, kernel, particle, source: r.kernel !== undefined ? "the text" : entry.source || null,
                     status: r.kernel !== undefined ? "marked" : particle ? "particle" : entry.status || (entry.kernel === undefined ? "unknown" : null),
                     pause: PAUSE.test(tok), cut: CUT.has(r.text) });
      }
      // pitches: a word with its kernel; a particle after its host (high after a flat one, low after a kernel)
      let host = null;
      for (const w of words) {
        if (!w.particle) { w.pitches = pitches(w.morae.length, w.kernel); host = w; continue; }
        const p = !host ? "L" : host.kernel === null ? null : host.kernel === 0 ? (P["particle-after-flat"] === "high" ? "H" : "L") : "L";
        w.pitches = Array(w.morae.length).fill(p);
        if (w.cut || w.pause) host = null;
      }
      const units = [];
      words.forEach((w, wi) => {
        // the accent of each mora, by its place in Tokyo's pattern: "rise" where the word's pitch goes up (L → H),
        // "kernel" where it falls after, "rise-kernel" both (oto: o L, to H and the kernel) — :accent :kinds says
        // what each asks of a melody
        const rise = w.particle ? -1 : w.pitches.findIndex((p, i) => i >= 1 && p === "H" && w.pitches[i - 1] === "L");
        const ker = !w.particle && w.kernel > 0 ? w.kernel - 1 : -1;
        w.morae.forEach((m, mi) => units.push({
          ...m, word: wi, inWord: mi, last: mi === w.morae.length - 1, pitch: w.pitches[mi],
          accent: mi === rise && mi === ker ? "rise-kernel" : mi === rise ? "rise" : mi === ker ? "kernel" : null,
          kernel: mi === ker,
          pause: mi === w.morae.length - 1 && (w.pause || w.cut), cut: mi === w.morae.length - 1 && w.cut }));
      });
      for (const w of words) delete w.pitches;
      return { text: line, words, units, count: units.length };
    });
  }

  /** The lines of a text against a form's counts (haiku 5-7-5) → {ok, form, counts, expected, lines [{count, expected, diff}]}. */
  function form(lines, formId = "haiku") {
    const expected = (Ln.counts || {})[formId] || [];
    const counts = lines.map((l) => l.count);
    const rows = lines.map((l, i) => ({ count: l.count, expected: expected[i] ?? null, diff: expected[i] == null ? null : l.count - expected[i] }));
    return { ok: counts.length === expected.length && rows.every((r) => r.diff === 0), form: formId, counts, expected, lines: rows };
  }

  // ─── readings in time ───
  const READ = Ln.readings || {};
  const METRES = Object.fromEntries(Object.entries(READ).map(([id, r]) => [id, { name: r.name, feet: null, bar: r.slots || r.beat || 1 }]));
  const readingOf = (id) => (READ[id] ? id : Ln["default-reading"] || Object.keys(READ)[0]);

  /** A line in a reading → {ok, meter, feet: null, units [{syl: [i], q: "mora"}], all, count, slots}. */
  function scan(line, readingId) {
    const id = readingOf(readingId), R = READ[id];
    const ok = !R.slots || line.count <= R.slots;
    return { ok, meter: id, feet: null, all: ok ? 1 : 0, count: line.count, slots: R.slots || null,
             units: line.units.map((u, i) => ({ syl: [i], q: "mora" })), texts: line.units.map((u) => u.text || "ː") };
  }

  /**
   * A line's time: each mora a beat (its slot), strong where a beat begins (every :beat slots); in a reading with
   * slots, the slots not sung a rest after the line ({rest: true, beats}). Units as the syllable engine's, with the
   * pitch: {text, accent ("kernel" or null), pitch, word, first, last, pause, q, beats, at, strong}.
   */
  function timeOf(line, sc) {
    const R = READ[readingOf(sc.meter)], beat = R.beat || 1;
    const out = sc.units.map((u, i) => {
      const m = line.units[u.syl[0]];
      return { text: m.text || "ː", accent: m.accent, pitch: m.pitch, kind: m.kind, word: m.word, first: m.inWord === 0, last: m.last,
               pause: m.pause, q: "mora", beats: 1, at: i, strong: i % beat === 0, synizesis: false };
    });
    const rest = R.slots ? R.slots - out.length : 0;
    if (rest > 0 && (R.rests || "end") === "end") out.push({ text: "", rest: true, accent: null, pitch: null, word: null, first: false, last: false,
                                                             pause: false, q: "rest", beats: rest, at: out.length, strong: out.length % beat === 0, synizesis: false });
    return out;
  }

  /** The reading as text: the morae by beats, · a rest slot ("fu ru | i ke | ya · | · ·"). */
  function scansionText(sc) {
    const R = READ[readingOf(sc.meter)], beat = R.beat || 1;
    const slots = [...sc.texts, ...Array(Math.max(0, (R.slots || 0) - sc.texts.length)).fill("·")];
    if (beat === 1) return slots.join(" ");
    const groups = [];
    for (let i = 0; i < slots.length; i += beat) groups.push(slots.slice(i, i + beat).join(" "));
    return groups.join(" | ");
  }

  return { readText, wordMorae, scan, timeOf, scansionText, form, METRES, lang };
}

export default { moraProsodyOf };
