// SPDX-License-Identifier: MPL-2.0
// Kairotic · @kairotic/melopoeia (from Study 77) · the prosody engine (discussion #536, step 2): a language file (lang/<id>.edn, read by
// language.mjs) → what a singer reads in a text: its units (syllables), the weight of each, its accent, a line's
// scansion in a meter and its time. Everything about the language is in the file; here are only the kinds of rule
// the schema (lang/schema.edn) lists, each read the way its comment says.
//
//   prosodyOf(lang) → { readText, wordSyllables, scan, timeOf, scansionText, METRES }, the same functions and
//   results as Study 74's prosody.mjs had for Greek (tests/engine.mjs checks them against it, kept unchanged in
//   tests/reference/).
//
// (:unit :syllable with :weight :quantity is read here — Greek; :unit :mora by morae.mjs — Japanese, step 3)
import { moraProsodyOf } from "./morae.mjs";

const asSet = (x) => new Set(Array.isArray(x) ? x : x == null ? [] : [x]);
const charsOf = (x) => new Set(typeof x === "string" ? [...x] : Array.isArray(x) ? x : []);
const escape = (c) => c.replace(/[\\\]\[^\-]/g, "\\$&");

export function prosodyOf(lang) {
  if (lang.unit === "mora") return moraProsodyOf(lang);
  if (lang.unit !== "syllable") throw new Error(`the engine reads syllables and morae, not :${lang.unit}`);
  const T = lang.text || {}, Y = lang.syllabify || {}, W = lang.weight || {}, Ln = lang.lines || {};
  if (W.kind !== "quantity") throw new Error(`a language of syllables is weighed by quantity, not :${W.kind}`);

  // ─── the text: classes of letters, marks, punctuation ───
  const classes = Object.fromEntries(Object.entries(T.classes || {}).map(([k, v]) => [k, charsOf(v)]));
  const inClass = (c, name) => !!(classes[name] && classes[name].has(c));
  const nucleusClass = Y.nucleus || "vowel";
  const isVowel = (c) => inClass(c, nucleusClass);
  const isLetter = (c) => isVowel(c) || inClass(c, "consonant");
  const MARK = T.marks || {};
  const groups = Object.fromEntries(Object.entries(T["mark-groups"] || {}).map(([k, v]) => [k, asSet(v)]));
  // (a mark named in a rule: one mark, or a group of them)
  const hasMark = (marks, m) => (groups[m] ? [...groups[m]].some((x) => marks.has(x)) : marks.has(m));
  const fold = T.fold || {};
  const norm = (s) => (T.normalize === "nfc" ? s.normalize("NFC") : T.normalize === "nfd" ? s.normalize("NFD") : s);
  const lower = (c) => (T.case === "keep" ? c : c.toLowerCase());
  const elision = [...asSet(T.elision)], pause = [...asSet(T.pause)], strip = [...asSet(T.strip)];
  const ELISION = new RegExp(`[${elision.map(escape).join("")}]`);
  const ELISION_ALL = new RegExp(ELISION.source, "g");
  const PAUSE = new RegExp(`[${pause.map(escape).join("")}]`);
  const STRIP = new RegExp(`[${[...pause, ...strip].map(escape).join("")}]`, "g");
  const BREAK = new RegExp([...asSet(T["line-break"])].map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") || "\\n");

  /** A word's letters, each {ch (the base letter as the text section folds it), marks (a set of names), raw}. */
  function letters(word) {
    const out = [];
    for (const ch of norm(word)) {
      if (MARK[ch] || /\p{M}/u.test(ch)) { if (out.length) { if (MARK[ch]) out[out.length - 1].marks.add(MARK[ch]); out[out.length - 1].raw += ch; } continue; }
      const l = lower(ch), c = fold[l] || l;
      if (isLetter(c)) out.push({ ch: c, marks: new Set(), raw: ch });
    }
    return out;
  }

  // ─── syllables ───
  const prefer = (Y["accent-of"] && Y["accent-of"].prefer) || [];
  const accentOf = (marks) => prefer.find((m) => marks.has(m)) || null;
  const DIPH = asSet(Y.diphthongs);
  // :part-if — {:on :first|:second, :mark m}: the two vowels stay apart if that one carries m
  const parted = (a, b) => (Y["part-if"] || []).some((r) => hasMark((r.on === "second" ? b : a).marks, r.mark));

  /** A word's nuclei: [{from, to (letter indices), v (the vowel or diphthong), marks (merged)}]. */
  function nuclei(L) {
    const out = [];
    for (let i = 0; i < L.length; i++) {
      if (!isVowel(L[i].ch)) continue;
      const a = L[i], b = L[i + 1];
      const pair = b && isVowel(b.ch) ? a.ch + b.ch : null;
      if (pair && DIPH.has(pair) && !parted(a, b)) {
        out.push({ from: i, to: i + 1, v: pair, marks: new Set([...a.marks, ...b.marks]) });
        i++;
      } else out.push({ from: i, to: i, v: a.ch, marks: new Set(a.marks) });
    }
    return out;
  }

  // :between — the consonants between two nuclei: {:count [n…]} (how many there are), {:pattern [class…]} (exactly
  // these classes, in order), {:else true}; :close how many close the first syllable; :flag a name set on it
  const fitsPattern = (cs, pat) => cs.length === pat.length && pat.every((cl, j) => inClass(cs[j], cl));
  function between(cs) {
    for (const r of Y.between || []) {
      if (r.else || (r.count && r.count.includes(cs.length)) || (r.pattern && fitsPattern(cs, r.pattern))) return r;
    }
    return { close: Math.min(1, cs.length) };
  }

  // :weight :nature — {:diphthong true}, {:mark #{…}} (any of them), {:letter #{…}}, {:else true} → :is
  function nature(v, marks) {
    for (const r of W.nature || []) {
      if (r.else || (r.diphthong && v.length === 2) || (r.mark && [...asSet(r.mark)].some((m) => marks.has(m))) ||
          (r.letter && asSet(r.letter).has(v))) return r.is;
    }
    return "doubtful";
  }

  const fields = Object.entries(Y.fields || {});

  /** One word's syllables, each with the flags the rules set on it (for readText's rules). */
  function cut(word) {
    const L = letters(word), N = nuclei(L);
    if (!N.length) return [];
    const syl = N.map((n) => ({ from: n.from, to: n.to, vowel: n.v, marks: n.marks, flags: new Set() }));
    syl[0].from = 0;
    for (let i = 0; i < syl.length - 1; i++) {
      const a = syl[i].to + 1, z = syl[i + 1].from;
      const cs = L.slice(a, z).map((x) => x.ch);
      const r = between(cs), split = Math.min(r.close || 0, cs.length);
      if (r.flag) syl[i].flags.add(r.flag);
      syl[i].to = a + split - 1 >= syl[i].to ? a + split - 1 : syl[i].to;
      syl[i + 1].from = a + split;
    }
    syl[syl.length - 1].to = L.length - 1;
    return syl.map((s) => {
      const ls = L.slice(s.from, s.to + 1);
      const vAt = ls.findIndex((x) => isVowel(x.ch));
      const onset = ls.slice(0, vAt).map((x) => x.ch).join("");
      let vEnd = vAt; while (vEnd + 1 < ls.length && isVowel(ls[vEnd + 1].ch)) vEnd++;
      const coda = ls.slice(vEnd + 1).map((x) => x.ch).join("");
      const out = { text: ls.map((x) => x.raw).join("").normalize("NFC"), vowel: s.vowel, nature: nature(s.vowel, s.marks), accent: accentOf(s.marks), onset, coda };
      for (const [name, f] of fields) out[name] = f.flag ? s.flags.has(f.flag) : f.mark ? s.marks.has(f.mark) : false;
      Object.defineProperty(out, "flags", { value: s.flags, enumerable: false });
      return out;
    });
  }

  /** One word's syllables: [{text, vowel, nature, accent, onset, coda, and the :fields}]. */
  const wordSyllables = (word) => cut(word);

  // :weight :laws — {:name, :if {place {:accent a :nature n}…}, :then {place quantity}}, the places :antepenult,
  // :penult, :ultima; tried in order, each on the word as the ones before left it
  const PLACE = { antepenult: 3, penult: 2, ultima: 1 };
  function accentLaws(S) {
    const n = S.length, at = (p) => (n >= PLACE[p] ? S[n - PLACE[p]] : null);
    for (const law of W.laws || []) {
      const ok = Object.entries(law.if || {}).every(([p, c]) => {
        const s = at(p);
        return s && (c.accent === undefined || s.accent === c.accent) && (c.nature === undefined || s.nature === c.nature);
      });
      if (!ok) continue;
      for (const [p, q] of Object.entries(law.then || {})) { const s = at(p); s.nature = q; s.law = law.name; }
    }
    return S;
  }

  const P = W.position || {}, countOf = (P.count || {});
  const weightOf = (c) => (inClass(c, "double") && countOf.double !== undefined ? countOf.double : countOf.else ?? 1);
  // :position :rules — {:flag f} (the syllable has it), {:next-onset [class…]} (the next syllable's onset is exactly
  // these), {:no-coda true}, {:consonants-after n} (at least n, counted by :count) → :is
  function position(s, next, count) {
    for (const r of P.rules || []) {
      if (r.flag !== undefined && !s.flags.has(r.flag)) continue;
      if (r["next-onset"] !== undefined && !(next && fitsPattern([...next.onset], r["next-onset"]))) continue;
      if (r["no-coda"] && s.coda) continue;
      if (r["consonants-after"] !== undefined && count < r["consonants-after"]) continue;
      return r.is;
    }
    return null;
  }
  const C = W.correption;
  // :quantity — {:position p} {:correption true} {:nature n} {:else true} together → :is
  function quantity(s) {
    for (const r of W.quantity || []) {
      if (r.else) return r.is;
      if (r.position !== undefined && s.position !== r.position) continue;
      if (r.correption !== undefined && s.correption !== r.correption) continue;
      if (r.nature !== undefined && s.nature !== r.nature) continue;
      return r.is;
    }
    return s.nature;
  }

  /**
   * A text in lines → [{text, words: [{text, syllables, pause, elided}], syllables (all of the line, each with its
   * word and its place in it, its quantity: nature and position together)}].
   */
  function readText(text) {
    const lines = String(text).split(BREAK).map((s) => s.trim()).filter(Boolean);
    return lines.map((line) => {
      const words = [];
      for (const tok of line.split(/\s+/)) {
        const clean = tok.replace(STRIP, "");
        const syllables = accentLaws(cut(clean.replace(ELISION_ALL, "")));
        if (!syllables.length) continue;
        words.push({ text: clean, syllables, pause: PAUSE.test(tok), elided: ELISION.test(tok) });
      }
      const syl = [];
      words.forEach((w, wi) => w.syllables.forEach((s, si) => {
        const x = { ...s, word: wi, inWord: si, wordLength: w.syllables.length, last: si === w.syllables.length - 1, pause: si === w.syllables.length - 1 && w.pause };
        Object.defineProperty(x, "flags", { value: s.flags, enumerable: false });
        syl.push(x);
      }));
      for (let i = 0; i < syl.length; i++) {
        const s = syl[i], next = syl[i + 1];
        const after = s.coda + (P["across-words"] || (next && next.word === s.word) ? (next ? next.onset : "") : "");
        const count = [...after].reduce((a, c) => a + weightOf(c), 0);
        s.position = position(s, next, count);
        // (false, or undefined at a line's end: as Study 74 had it)
        s.correption = !!C && (!C["word-final"] || s.last) && next && (!C["no-coda"] || !s.coda) &&
                       (C["next-onset"] !== "none" || !next.onset) && (C.nature === undefined || s.nature === C.nature);
        s.quantity = quantity(s);
      }
      return { text: line, words, syllables: syl };
    });
  }
  // ─── meters ───
  const RAW = Ln.meters || {};
  const METRES = Object.fromEntries(Object.entries(RAW).map(([id, m]) => [id, { name: m.name, feet: m.feet ?? null, bar: m.bar, ...(m.fill ? { fill: true } : {}) }]));
  const free = RAW.free ? "free" : Object.keys(RAW).find((k) => RAW[k].feet == null);
  const meterOf = (id) => (RAW[id] ? id : free);
  const fits = (q, p) => p === "X" || q === "doubtful" || (p === "L" ? q === "long" : q === "short");
  const merges = Ln.merges || [];
  // :merges — {:vowel v :before :vowel :in-word true :no-coda true :is :long}: two syllables sung as one
  const canMerge = (syl, i) => i + 1 < syl.length && merges.some((m) =>
    (!m["in-word"] || syl[i + 1].inWord > 0) && (m.before !== "vowel" || !syl[i + 1].onset) && (!m["no-coda"] || !syl[i].coda) &&
    (m.vowel === undefined || syl[i].vowel === m.vowel));
  // :prefer — {:fewer :merges}, {:more :feet :pattern [...] :bonus {:foot n :by b}}: the order of a line's scansions
  const sameP = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const scoreOf = (pref, w) => {
    if (pref.fewer === "merges") return -w.merges;
    if (pref.more === "feet") {
      const n = w.feet.filter((f) => sameP(f.pattern, pref.pattern)).length;
      const b = pref.bonus, f = b && w.feet[b.foot - 1];
      return n + (f && sameP(f.pattern, pref.pattern) ? b.by : 0);
    }
    return 0;
  };

  /** A line's scansion in a meter → {ok, meter, units [{syl, q}], feet [{pattern, from}], all} or {ok: false}. */
  function scan(line, meterId = "hexameter") {
    const id = meterOf(meterId), M = RAW[id], syl = line.syllables, n = syl.length;
    if (!M.feet) return { ok: true, meter: meterId, feet: null, all: 1,
                          units: syl.map((s, i) => ({ syl: [i], q: s.quantity === "doubtful" ? (M.doubtful === "by-nature" && s.nature === "long" ? "long" : "short") : s.quantity })) };
    const ways = [];
    const go = (f, i, feet, units, merges) => {
      if (ways.length > 256) return;
      if (f === M.feet.length) { if (i === n) ways.push({ feet, units, merges }); return; }
      for (const pat of M.feet[f]) {
        const fill = (j, k, us, m) => {
          if (j === pat.length) { go(f + 1, k, [...feet, { pattern: pat, from: units.length }], [...units, ...us], merges + m); return; }
          if (k >= n) return;
          const p = pat[j], s = syl[k];
          if (fits(s.quantity, p)) fill(j + 1, k + 1, [...us, { syl: [k], q: p === "L" ? "long" : p === "S" ? "short" : s.quantity === "doubtful" ? "long" : s.quantity }], m);
          if (p !== "S" && canMerge(syl, k)) fill(j + 1, k + 2, [...us, { syl: [k, k + 1], q: "long", synizesis: true }], m + 1);
        };
        fill(0, i, [], 0);
      }
    };
    go(0, 0, [], [], 0);
    if (!ways.length) return { ok: false, meter: meterId, all: 0 };
    const prefs = M.prefer || [{ fewer: "merges" }];
    ways.sort((a, b) => { for (const p of prefs) { const d = scoreOf(p, b) - scoreOf(p, a); if (d) return d; } return 0; });
    return { ok: true, meter: meterId, feet: ways[0].feet, units: ways[0].units, all: ways.length };
  }

  const END = Ln.end || {};
  /**
   * A line's time: each sung unit's beats (:weight :beats; the line's last as :fill or :end say) and whether it
   * falls on a strong beat (a foot's first element; in a free line as :strong says).
   */
  function timeOf(line, sc, { lastLonger = true } = {}) {
    const M = RAW[meterOf(sc.meter)], beatsOf = (q) => (W.beats || {})[q] ?? 1;
    const strongAt = new Set(sc.feet ? sc.feet.map((f) => f.from)
      : M.strong === "long" ? sc.units.map((u, i) => (u.q === "long" ? i : -1)).filter((i) => i >= 0) : []);
    const bar = M.bar, plain = sc.units.reduce((a, u) => a + beatsOf(u.q), 0), last = sc.units.length - 1;
    const add = sc.units.map(() => 0);
    if (lastLonger && M.fill) {
      // :fill — the beats missing to the bar given out in order: :last one to the last unit (all that are left, as
      // the last step), :longs-from-end one to each long unit from the end backwards
      let extra = (bar - (plain % bar)) % bar;
      M.fill.forEach((step, k) => {
        const final = k === M.fill.length - 1;
        if (step === "last") { const g = final ? extra : Math.min(1, extra); add[last] += g; extra -= g; }
        else if (step === "longs-from-end") for (let i = last - 1; i >= 0 && extra; i--) if (sc.units[i].q === "long") { add[i]++; extra--; }
      });
    } else if (lastLonger) {
      const how = sc.feet ? END.feet : END.free;
      add[last] = how === "to-bar" ? (bar - (plain % bar)) % bar : how === "one-then-bar" ? 1 + ((bar - ((plain + 1) % bar)) % bar) : 0;
    }
    let at = 0;
    return sc.units.map((u, i) => {
      const ss = u.syl.map((k) => line.syllables[k]), s0 = ss[0], s1 = ss[ss.length - 1];
      const beats = beatsOf(u.q) + add[i];
      const r = { text: ss.map((s) => s.text).join(""), accent: ss.map((s) => s.accent).find(Boolean) || null, word: s0.word,
                  first: s0.inWord === 0, last: s1.last, pause: s1.pause, q: u.q, beats, at, strong: strongAt.has(i), synizesis: !!u.synizesis };
      at += beats;
      return r;
    });
  }

  /** The scansion as text: – long, ⏑ short, | between feet. */
  function scansionText(sc) {
    const mark = (u) => (u.q === "long" ? "–" : "⏑");
    if (!sc.feet) return sc.units.map(mark).join(" ");
    return sc.feet.map((f) => sc.units.slice(f.from, f.from + f.pattern.length).map(mark).join(" ")).join(" | ");
  }

  return { readText, wordSyllables, scan, timeOf, scansionText, METRES, lang };
}

export default { prosodyOf };
