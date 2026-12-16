// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · haiku: how a mora sounds (discussions #536, #467) — a reading's morae (prosody.mjs's units:
// onset, vowel, kind, word) → their phonemes, {onset, nucleus, coda} in Study 75's symbols (ipa.edn), as Study 75's
// voice takes them from a language whose own engine reads them. The rules are the language file's :phonemes: a
// mora's onset and vowel, what changes before i and u, what softens within a word, and the special morae — N the
// moraic nasal, taking the place of what follows; Q holding the next consonant (a fricative sounding, a stop's
// closure silent); R holding the vowel before it; g within a word nasal (ŋ); and, as spoken ("tokyo-spoken"), a high
// vowel between voiceless consonants devoiced (:devoice) — sung ("tokyo"), every vowel voiced.

const STOPS = new Set(["p", "b", "t", "d", "k", "g", "ts", "dz", "tɕ", "dʑ"]);

/** A line's units (or a whole reading's, flattened) → [{onset, nucleus, coda}], one a mora. pron: the language's
 *  :phonemes (ja.edn's :tokyo). */
export function moraPhonemes(units, pron) {
  const P = pron;
  const vowel = (v) => (v ? P.vowels[v] || v : null);
  const out = units.map((u) => {
    if (u.kind === "N" || u.kind === "Q") return { onset: [], nucleus: [], coda: [], kind: u.kind };
    if (u.kind === "R") return { onset: [], nucleus: [vowel(u.vowel)], coda: [], kind: u.kind };
    let on = (u.onset && ((P["before-vowel"][u.onset] || {})[u.vowel] || P.onsets[u.onset])) || [];
    if (u.inWord > 0 && on.length) on = [P["within-word"][on[0]] || on[0], ...on.slice(1)];
    return { onset: [...on], nucleus: [vowel(u.vowel)], coda: [], kind: u.kind };
  });
  // N and Q by what follows (across a word's end too, not across a pause)
  out.forEach((m, k) => {
    const nx = out[k + 1], next = nx && !(units[k].pause || units[k].cut) ? nx.onset[0] || null : null;
    if (m.kind === "N") {
      const as = next && Object.entries(P.N.before).find(([, set]) => [].concat(set).includes(next));
      m.nucleus = [as ? as[0] : P.N.as];
    } else if (m.kind === "Q") m.nucleus = [!next || STOPS.has(next) ? P.Q.closure : next];
  });
  // as sung: a high vowel between voiceless consonants, or after one before a pause, devoiced (:devoice)
  const DV = P.devoice;
  if (DV) out.forEach((m, k) => {
    const v = m.nucleus[0], dv = DV.vowels[v], voiceless = (p) => DV.voiceless.includes ? DV.voiceless.includes(p) : DV.voiceless.has(p);
    if (!dv || m.kind === "R" || m.nucleus.length !== 1 || !m.onset.length || !m.onset.every(voiceless)) return;
    const nx = out[k + 1], atPause = !nx || units[k].pause || units[k].cut;
    const nextOn = nx && !atPause ? (nx.onset[0] || (nx.kind === "Q" ? nx.nucleus[0] : null)) : null;
    const bp = DV["before-pause"], beforePause = atPause && bp && (bp === true || (bp.includes ? bp.includes(v) : bp.has(v)));
    if ((nextOn && voiceless(nextOn)) || beforePause) m.nucleus = [dv];
  });
  return out.map(({ kind, ...m }) => m);
}

/** A text read by Study 77's engine (prosodyOf's readText) → its morae's phonemes, flattened, in order. */
export function textPhonemes(J, text, name = "tokyo") {
  return moraPhonemes(J.readText(text).flatMap((line) => line.units), pronunciation(J, name));
}

/** A pronunciation of the language's :phonemes by name, with what it extends: "tokyo" (sung, every vowel voiced) or
 *  "tokyo-spoken" (its high vowels devoiced). */
export function pronunciation(J, name = "tokyo") {
  const all = J.lang.phonemes, P = all[name];
  if (!P) throw new Error(`no pronunciation ${name}: ${Object.keys(all).join(", ")}`);
  const base = P.extends ? pronunciation(J, String(P.extends).replace(/^:/, "")) : {};
  const { extends: _, ...own } = P;
  return { ...base, ...own };
}

export default { moraPhonemes, textPhonemes, pronunciation };
