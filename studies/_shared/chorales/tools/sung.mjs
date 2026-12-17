// SPDX-License-Identifier: MPL-2.0
// A chorale phrase's soprano with the words Bach set under it, as a Kairotic tree (discussion #536, the lyrics layer):
// phrases.json's soprano line in its bars (each quarter's place in its bar, `beat`), lyrics.json's syllables on the
// notes that strike them, with what the prosody thread knows of each (its class of stress, the line's end).
//
//   sungTree(phrase, lyrics) → {tree (the :voice, as data: [":voice", {…}, [":measure", …]…]), edn (the same, as
//   text), syllables (how many were placed), missed (syllables with no note struck where they fall)}
//
// The tree: [:voice {:name "soprano" :lang "de"} [:measure {:meter [4 4]} …] …]. The phrase's first bar begins with a
// rest as long as the bar before its first quarter (the phrase is cut from its chorale: an upbeat stays an upbeat);
// a note across a barline is cut there and tied. A syllable goes on the note struck where it falls (its quarter, or
// the weak eighth after it, `off`): :syl, :wordpos (:i :m :t from begin, middle, end; none for a word of one),
// :accent (S S2 U Ue C F, the prosody thread's classes of German; none where the class is doubtful, "?"), and :lend
// on the phrase's last syllable (a phrase ends at a fermata: the end of a line of the hymn). The first text is verse
// 1; the others printed over the same music (a Stollen's second text, the other stanzas) are its :verses. The notes
// after a syllable with none sing it on (the melisma), as the lyrics layer reads them.

const WORDPOS = { begin: ":i", middle: ":m", end: ":t" };

/** EDN text of a JS value as the tree writes it (keywords where a string starts with ":"). */
export function toEdn(x) {
  if (Array.isArray(x)) return "[" + x.map(toEdn).join(" ") + "]";
  if (x && typeof x === "object") return "{" + Object.entries(x).map(([k, v]) => ":" + k + " " + toEdn(v)).join(" ") + "}";
  if (typeof x === "string") return x.startsWith(":") ? x : JSON.stringify(x);
  if (x === null || x === undefined) return "nil";
  return String(x);
}

/** A quarter's syllable as the lyrics layer has it, or null where none is struck on it. */
function syllableOf(q, last) {
  if (q.state !== "new" || !q.syl) return null;
  const a = { syl: q.syl };
  if (WORDPOS[q.kind]) a.wordpos = WORDPOS[q.kind];
  if (q.stress && q.stress !== "?") a.accent = ":" + q.stress;
  if (last) a.lend = true;
  return a;
}

/** The meter of a phrase as [p q], and how many quarters a bar holds. */
function meterOf(phrase) {
  const [p, q] = String(phrase.meter || "4/4").split("/").map(Number);
  return { meter: [p, q], len: (p * 4) / q };
}

export function sungTree(phrase, lyrics) {
  const { meter, len } = meterOf(phrase);
  const beat = phrase.beat || phrase.satb.map((_, i) => i % len);
  const texts = (lyrics && lyrics.texts) || [];
  // each text's syllables by where they fall (quarters from the phrase's start), the last one marked
  const placed = texts.map((t) => {
    const at = new Map();
    const lastNew = t.quarters.reduce((k, q, i) => (q.state === "new" && q.syl ? i : k), -1);
    t.quarters.forEach((q, i) => { const s = syllableOf(q, i === lastNew); if (s) at.set(i + (q.off ? 0.5 : 0), s); });
    return at;
  });
  // the soprano's notes (onset, MIDI, quarters, name), cut at the bars: a bar begins where a quarter's beat is 0
  const sop = phrase.lines.soprano;
  const end = Math.max(...sop.map(([s, , d]) => s + d));
  const barStarts = [];
  for (let i = 1; i < beat.length; i++) if (beat[i] === 0) barStarts.push(i);
  const cuts = barStarts;
  const pieces = [];
  let missed = 0, struck = 0;
  const used = placed.map(() => new Set());
  for (const [s, , d, name] of sop) {
    let from = s;
    const stop = s + d;
    while (from < stop - 1e-9) {
      const next = cuts.find((c) => c > from + 1e-9);
      const to = next !== undefined && next < stop - 1e-9 ? next : stop;
      const a = { pitch: name.toLowerCase(), dur: to - from };
      if (from === s) {
        const vs = placed.map((at, k) => { const x = at.get(s); if (x) used[k].add(s); return x || null; });
        if (vs[0]) Object.assign(a, vs[0]);
        const rest = vs.slice(1);
        while (rest.length && !rest[rest.length - 1]) rest.pop();
        if (rest.length) a.verses = rest;
        if (vs.some(Boolean)) struck++;
      }
      if (to < stop - 1e-9) a.tie = true;
      pieces.push({ at: from, note: [":note", a] });
      from = to;
    }
  }
  placed.forEach((at, k) => { for (const x of at.keys()) if (!used[k].has(x)) missed++; });
  // into bars: the first one led by a rest as long as the bar before the phrase's first quarter
  const bounds = [0, ...cuts, end];
  const bars = [];
  for (let b = 0; b + 1 < bounds.length; b++) {
    const lo = bounds[b], hi = bounds[b + 1];
    const kids = pieces.filter((p) => p.at >= lo - 1e-9 && p.at < hi - 1e-9).map((p) => p.note);
    if (b === 0 && beat[0] > 0) kids.unshift([":rest", { dur: beat[0] }]);
    bars.push([":measure", b === 0 ? { meter } : {}, ...kids]);
  }
  const tree = [":voice", { name: "soprano", lang: "de" }, ...bars];
  return { tree, edn: toEdn(tree), syllables: struck, missed };
}
