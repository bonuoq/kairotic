// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · a text's inner rhythm as a rhythm tree (discussion #536, step 4): what the prosody engine
// times — Greek's syllables in chronoi, grouped by feet; Japanese morae in Bekku's slots, grouped by beats, with its
// rests — written in the tree's own format: a :voice of :measure s, one a line, each holding an :rtm whose :shares
// are the units' durations (OpenMusic's rhythm trees: a number a share, a negative one a silence, [weight [shares…]]
// a share divided further), so that a tree box draws it as a score and plays it.
//
//   rhythmOf(E, text, {metre, lastLonger, pitches}) → {tree (the :voice, as data), edn (the same, as text), lines
//   [{text, meter, groups, shares, units, beats}]}
//
// The time unit is an eighth: a Greek short (one chronos) or a Japanese mora (one slot). A line's meter is its
// length in eighths, grouped as its feet, its reading's beats or its metre's :groups ("24/8[4+4+4+4+4+4]": a
// hexameter; "8/8[2+2+2+2]": a haiku line in Bekku's four beats; "12/8[6+6]": Seikilos's, where its syllables fall
// within the two); otherwise one group. The :rtm's :pitches are its notes, one a sung unit: its pitch from the
// melody given (cycled; one reciting note by default — the melody is aoidos's, step 5) and its syllable in the lyrics
// layer (:syl, :wordpos).

const sum = (xs) => xs.reduce((a, x) => a + x, 0);

/** A group of shares as one share: a single unit stays a number; a group of rests one rest; else [weight [shares]]. */
function groupShare(shares) {
  const total = sum(shares.map(Math.abs));
  if (shares.length === 1) return shares[0];
  if (shares.every((s) => s < 0)) return -total;
  return [total, shares];
}

/**
 * A line as the engine timed it → {meter, groups (eighths each), shares}. Groups: the feet of a scansion (their
 * units' beats), or the reading's beats (slots of :beat), or the whole line.
 */
export function lineRhythm(E, line, sc, { lastLonger = true } = {}) {
  const timed = E.timeOf(line, sc, { lastLonger });
  // (each unit's eighths, negative for a rest)
  const dur = timed.map((u) => (u.rest ? -u.beats : u.beats));
  let groups;
  if (sc.feet) {
    // the feet: from each foot's first unit to the next's
    const starts = sc.feet.map((f) => f.from);
    groups = starts.map((s, k) => dur.slice(s, k + 1 < starts.length ? starts[k + 1] : dur.length));
  } else {
    const beat = E.lang.unit === "mora" ? (((E.lang.lines || {}).readings || {})[sc.metre] || {}).beat || 1 : 0;
    if (beat > 1) {
      // the reading's beats: a rest of several slots cut into single slots, then the slots in beats
      const slots = dur.flatMap((d) => (d < 0 ? Array(-d).fill(-1) : [d]));
      groups = [];
      for (let i = 0; i < slots.length; i += beat) groups.push(slots.slice(i, i + beat));
    } else groups = [dur];
    // a metre's own :groups (Seikilos's 6+6), where the units fall within them; else as above
    const G = !sc.feet && E.lang.unit !== "mora" && (((E.lang.lines || {}).metres || {})[sc.metre] || {}).groups;
    if (G && sum(G) === sum(dur.map(Math.abs))) {
      const cut = [];
      let i = 0, ok = true;
      for (const g of G) { const part = []; let n = 0; while (n < g && i < dur.length) { part.push(dur[i]); n += Math.abs(dur[i]); i++; } if (n !== g) ok = false; cut.push(part); }
      if (ok) groups = cut;
    }
  }
  const sizes = groups.map((g) => sum(g.map(Math.abs)));
  const total = sum(sizes);
  const meter = sizes.length > 1 ? `${total}/8[${sizes.join("+")}]` : `${total}/8`;
  const shares = groups.length > 1 ? groups.map(groupShare) : groups[0];
  const sung = timed.filter((u) => !u.rest);
  return { text: line.text, meter, groups: sizes, shares, units: sung.map((u) => u.text), sung, beats: total };
}

/** EDN text of a JS value as the tree writes it (keywords where a string starts with ":"). */
export function toEdn(x) {
  if (Array.isArray(x)) return "[" + x.map(toEdn).join(" ") + "]";
  if (x && typeof x === "object") return "{" + Object.entries(x).map(([k, v]) => ":" + k + " " + toEdn(v)).join(" ") + "}";
  if (typeof x === "string") return x.startsWith(":") ? x : JSON.stringify(x);
  return String(x);
}

/**
 * The notes an :rtm takes in turn (its :pitches may be notes): each sung unit's note, its pitch from the melody given
 * (cycled), its syllable as the lyrics layer has it (:syl, :wordpos); a long vowel's second mora (R) sings on, no :syl.
 */
function notesOf(sung, melody, start) {
  return sung.map((u, i) => {
    const pitch = melody[(start + i) % melody.length];
    const a = { pitch };
    if (u.kind !== "R" && u.text && u.text !== "ː") {
      a.syl = u.text;
      if (!(u.first && u.last)) a.wordpos = u.first ? ":i" : u.last ? ":t" : ":m";
    }
    return [":note", a];
  });
}

/** A text's lines → a rhythm tree, one measure a line. */
export function rhythmOf(E, text, { metre, lastLonger = true, pitches = "b4" } = {}) {
  const lines = E.readText(text).map((line, i) => {
    const m = Array.isArray(metre) ? metre[i % metre.length] : metre;
    const sc = E.scan(line, m);
    if (!sc.ok) return { text: line.text, error: `does not fit ${m}` };
    return lineRhythm(E, line, sc, { lastLonger });
  });
  const melody = String(pitches).trim().split(/\s+/);
  let k = 0;
  const tree = [":voice", ...lines.filter((l) => !l.error).map((l) => {
    const notes = notesOf(l.sung, melody, k);
    k += l.sung.length;
    return [":measure", { meter: l.meter }, [":rtm", { shares: l.shares, pitches: notes }]];
  })];
  for (const l of lines) delete l.sung;
  return { tree, edn: toEdn(tree), lines };
}

export default { rhythmOf, lineRhythm, toEdn };
