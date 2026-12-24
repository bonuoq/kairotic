// SPDX-License-Identifier: MPL-2.0
// Kairotic · @kairotic/melopoeia · a language whose accent is a word's stress, found by rules (German, lang/de.edn):
// a text → its lines → its words → their syllables, each with its class (:S stressed, :S2 a heavy suffix's
// secondary stress, :U unstressed, :Ue a final schwa, :C a lexical monosyllable, :F a grammatical one, :? doubtful).
// Everything about the language is in its file (:text, :syllabify, :stress); here are only the kinds of rule.
//
//   const S = stressOf(lang)
//   S.syllabify("Morgenstunde")   → ["mor", "gen", "stun", "de"]
//   S.classify("Morgenstunde", ["mor", "gen", "stun", "de"]) → ["S", "U", "U", "Ue"]
//   S.readText("Ein feste Burg ist unser Gott / ein gute Wehr und Waffen")
//     → [{text, words: [{word, syls: [{text, class, first, last}]}], pause}]

const asSet = (x) => new Set(Array.isArray(x) ? x : x ? [...x] : []);
const asList = (x) => (Array.isArray(x) ? x : x ? [...x] : []);

export function stressOf(lang) {
  const T = lang.text || {}, Y = lang.syllabify || {}, R = lang.stress || {};
  const nuclei = asList(Y.nuclei).slice().sort((a, b) => b.length - a.length);
  const vowels = new Set(nuclei.join(""));
  const isV = (c) => vowels.has(c);
  const units = asList(Y.units).slice().sort((a, b) => b.length - a.length);
  const afterConsonant = asList(Y["units-after-consonant"]);
  const onsets = asSet(Y.onsets);
  const sharp = asList(Y["sharp-s"]);
  const prefixes = asList(Y.prefixes), particles = asList(Y.particles);
  const suffixes = asList(Y.suffixes);
  const rootFirst = asSet(R["root-first"]);
  const wordOnsets = new Set(["", ...onsets, ...units]);

  // a word's letters as units: a nucleus, or a consonant (one letter, or a group read as one)
  function unitsOf(w) {
    const ss = new Set();
    for (const r of sharp) { const i = w.indexOf(r); if (i >= 0) ss.add(i + r.length - 2); }
    const u = [];
    for (let i = 0; i < w.length;) {
      let t;
      if (isV(w[i])) t = nuclei.find((n) => w.startsWith(n, i)) || w[i];
      else if (ss.has(i)) t = "ss";
      else t = (i > 0 && !isV(w[i - 1]) && afterConsonant.find((n) => w.startsWith(n, i))) || units.find((n) => w.startsWith(n, i)) || w[i];
      u.push({ t, v: isV(w[i]), at: i });
      i += t.length;
    }
    return u;
  }

  // a word without prefixes cut: the last consonant before a nucleus begins its syllable — or two that are an
  // onset, after a third; a suffix begins one wherever it stands after a consonant
  function cut(w) {
    const u = unitsOf(w);
    const vi = u.map((x, i) => (x.v ? i : -1)).filter((i) => i >= 0);
    if (vi.length <= 1) return [w];
    const suf = new Set();
    for (const s of suffixes) for (let i = w.indexOf(s, 1); i > 0; i = w.indexOf(s, i + 1)) if (!isV(w[i - 1])) suf.add(i);
    const out = [];
    let start = 0;
    for (let k = 0; k < vi.length - 1; k++) {
      const a = vi[k], b = vi[k + 1], between = b - a - 1;
      let c = between === 0 ? b : b - 1;
      if (between >= 3 && onsets.has(u[b - 2].t + u[b - 1].t)) c = b - 2;
      for (let j = a + 1; j < b; j++) if (suf.has(u[j].at)) c = j;
      out.push(u.slice(start, c).map((x) => x.t).join(""));
      start = c;
    }
    out.push(u.slice(start).map((x) => x.t).join(""));
    return out;
  }

  const norm = (word) => {
    let w = word;
    if (T.case !== "keep") w = w.toLowerCase();
    return w.replace(/['’]/g, "");
  };

  /** A word → its syllables (prefixes and particles apart, then the rest cut). */
  function syllabify(word) {
    const w = norm(word);
    if (!rootFirst.has(w)) for (const p of [...prefixes, ...particles]) {
      if (!w.startsWith(p) || w.length <= p.length + 1) continue;
      const rest = w.slice(p.length);
      if (![...rest].some(isV)) continue;
      // a particle stands apart before a consonant only (ei-ner, da-rin); a prefix's vowel and the next one may be one nucleus (ge|ist)
      if (particles.includes(p) && isV(rest[0])) continue;
      if (isV(p[p.length - 1]) && nuclei.includes(p[p.length - 1] + rest[0])) continue;
      const onset = rest.match(new RegExp(`^[^${[...vowels].join("")}]*`))[0];
      if (onset.length <= 1 || wordOnsets.has(onset)) return [p, ...syllabify(rest)];
    }
    return cut(w);
  }

  // does a rule's condition fit a word and its syllables?
  const fits = (cond, w, syls) => {
    if (cond.matches && !new RegExp(cond.matches).test(w)) return false;
    if (cond["syllables-at-least"] && syls.length < cond["syllables-at-least"]) return false;
    if (cond["first-in"] && !asSet(cond["first-in"]).has(syls[0])) return false;
    if (cond["not-in"] && asSet(R[cond["not-in"]]).has(w)) return false;
    return true;
  };
  const place = (on, syls) => {
    if (typeof on === "number") return on;
    if (on === "last") return syls.length - 1;
    if (on && on["last-matching"]) {
      const re = new RegExp(on["last-matching"]);
      for (let k = syls.length - 1; k >= 0; k--) if (re.test(syls[k])) return k;
    }
    return 0;
  };

  /** The syllable stressed (from 0), or null where the sense decides. */
  function stressIndex(word, syls) {
    const w = norm(word), s = syls.map(norm);
    if (asSet(R.ambiguous).has(w)) return null;
    const fixed = R.fixed || {};
    if (w in fixed) return fixed[w] < s.length ? fixed[w] : null;
    for (const r of asList(R.rules)) if (r.else || fits(r.if || {}, w, s)) return place(r.on, s);
    return 0;
  }

  const schwa = asSet(R.schwa), secondary = asSet(R.secondary), fn = asSet(R.function);
  /** A word and its syllables → each syllable's class. */
  function classify(word, syls) {
    const w = norm(word);
    if (syls.length === 1) return [fn.has(w) ? "F" : "C"];
    const k = stressIndex(word, syls);
    if (k === null) return syls.map(() => "?");
    return syls.map((x, i) => {
      const s = norm(x);
      if (i === k) return "S";
      if (i > k && secondary.has(s)) return "S2";
      const rhyme = s.replace(new RegExp(`^[^${[...vowels].join("")}]+`), "");
      return i === syls.length - 1 && schwa.has(rhyme || "x") ? "Ue" : "U";
    });
  }

  const lineBreaks = asList(T["line-break"] || ["\n", "/"]);
  const pauses = asSet(T.pause), strip = asSet(T.strip);
  const esc = (c) => c.replace(/[.*+?^${}()|[\]\\/-]/g, "\\$&");

  /** A text → its lines, each with its words and their syllables, classed. */
  function readText(text) {
    const lines = String(text).split(new RegExp(lineBreaks.map(esc).join("|"))).map((l) => l.trim()).filter(Boolean);
    return lines.map((line) => {
      const words = [];
      for (const raw of line.split(/\s+/)) {
        const pause = [...raw].some((c) => pauses.has(c));
        const clean = [...raw].filter((c) => !strip.has(c) && !pauses.has(c)).join("");
        if (!clean || ![...norm(clean)].some(isV)) continue;
        const syls = syllabify(clean);
        // the syllables as written (their case kept), for the lyrics
        let at = 0;
        const shown = syls.map((s) => { const piece = clean.replace(/['’]/g, "").slice(at, at + s.length); at += s.length; return piece || s; });
        const cls = classify(clean, syls);
        words.push({ word: clean, pause, syls: shown.map((t, i) => ({ text: t, class: cls[i], first: i === 0, last: i === syls.length - 1 })) });
      }
      return { text: line, words };
    });
  }

  return { lang, syllabify, classify, stressIndex, readText };
}

export default { stressOf };
