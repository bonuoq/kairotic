// SPDX-License-Identifier: MPL-2.0
// Kairotic · @kairotic/melopoeia (from Study 77) · a text's inner rhythm as a rhythm tree (discussion #536, step 4): what the prosody engine
// times — Greek's syllables in chronoi, grouped by feet; Japanese morae in Bekku's slots, grouped by beats, with its
// rests — written in the tree's own format: a :voice of :measure s, one a line, each holding an :rtm whose :shares
// are the units' durations (OpenMusic's rhythm trees: a number a share, a negative one a silence, [weight [shares…]]
// a share divided further), so that a tree box draws it as a score and plays it.
//
//   rhythmOf(E, text, {meter, lastLonger, pitches}) → {tree (the :voice, as data), edn (the same, as text), lines
//   [{text, meter, groups, shares, units, beats}]}
//
// The time unit is an eighth: a Greek short (one chronos) or a Japanese mora (one slot). A line's meter is its
// length in eighths, grouped as its feet, its reading's beats or its meter's :groups ("24/8[4+4+4+4+4+4]": a
// hexameter; "8/8[2+2+2+2]": a haiku line in Bekku's four beats; "12/8[6+6]": Seikilos's, where its syllables fall
// within the two); otherwise one group. The :rtm's :pitches are its notes, one a sung unit: its pitch from the
// melody given (cycled; one reciting note by default — the melody is aoidos's, step 5) and its syllable in the lyrics
// layer (:syl, :wordpos, and its :accent, :qty and :lend; the voice's :lang).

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
    const beat = (E.lang || E.LANGUAGE).unit === "mora" ? ((((E.lang || E.LANGUAGE).lines || {}).readings || {})[sc.meter] || {}).beat || 1 : 0;
    if (beat > 1) {
      // the reading's beats: a rest of several slots cut into single slots, then the slots in beats
      const slots = dur.flatMap((d) => (d < 0 ? Array(-d).fill(-1) : [d]));
      groups = [];
      for (let i = 0; i < slots.length; i += beat) groups.push(slots.slice(i, i + beat));
    } else groups = [dur];
    // a meter's own :groups (Seikilos's 6+6), where the units fall within them; else as above
    const G = !sc.feet && (E.lang || E.LANGUAGE).unit !== "mora" && ((((E.lang || E.LANGUAGE).lines || {}).meters || {})[sc.meter] || {}).groups;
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
 * A unit's accent as the lyrics layer has it (#536): its class in the language's own words. Greek: the mark on it
 * (:acute, :grave, :circumflex), none where it has none. Japanese: the mora's pitch in Tokyo (:L, :H), the accent
 * kernel's mora (the high one before the fall) :kernel; none where the lexicon gives the word none.
 */
function accentOf(u) {
  if (u.q === "mora") return u.accent === "kernel" || u.accent === "rise-kernel" ? ":kernel" : u.pitch ? ":" + u.pitch : null;
  return u.accent ? ":" + u.accent : null;
}

/**
 * A unit's syllable as the lyrics layer has it (:syl, :wordpos, and what prosody knows of it: :accent, :qty — a
 * Greek syllable's :long or :short; a mora is one —, :lend where the line ends); a long vowel's second mora (R) sings
 * on: none.
 */
function lyricOf(u, lend) {
  const a = {};
  if (u.kind !== "R" && u.text && u.text !== "ː") {
    a.syl = u.text;
    if (!(u.first && u.last)) a.wordpos = u.first ? ":i" : u.last ? ":t" : ":m";
    const ac = accentOf(u);
    if (ac) a.accent = ac;
    if (u.q === "long" || u.q === "short") a.qty = ":" + u.q;
    if (lend) a.lend = true;
  }
  return a;
}

/** The index of the last unit of a line that has a syllable of its own (where :lend goes). */
const lastSyllable = (sung) => {
  for (let i = sung.length - 1; i >= 0; i--) if (lyricOf(sung[i]).syl) return i;
  return -1;
};

/**
 * The notes an :rtm takes in turn (its :pitches may be notes), one a sung unit — or, with a melody's notes for each
 * unit (notes: [[{pitch, cents?, beats}…]…], as aoidos sings them), each of them, the unit's syllable on its first.
 */
function notesOf(sung, melody, start, notes) {
  const end = lastSyllable(sung);
  return sung.flatMap((u, i) => {
    const ns = notes ? notes[start + i] : [{ pitch: melody[(start + i) % melody.length] }];
    return ns.map((n, j) => [":note", { pitch: n.pitch, ...(n.cents ? { cents: n.cents } : {}), ...(j === 0 ? lyricOf(u, i === end) : {}) }]);
  });
}

/** A line's shares with each sung unit sung on several notes divided: [beats [each note's beats]]. */
function divide(shares, notes, k) {
  return shares.map((x) => {
    if (Array.isArray(x)) return [x[0], divide(x[1], notes, k)];
    if (x < 0) return x;
    const ns = notes[k.i++];
    return ns && ns.length > 1 ? [x, ns.map((n) => n.beats)] : x;
  });
}

/** A text's lines → a rhythm tree, one measure a line. */
export function rhythmOf(E, text, { meter, lastLonger = true, pitches = "b4", notes = null } = {}) {
  const lines = E.readText(text).map((line, i) => {
    const m = Array.isArray(meter) ? meter[i % meter.length] : meter;
    const sc = E.scan(line, m);
    if (!sc.ok) return { text: line.text, error: `does not fit ${m}` };
    return lineRhythm(E, line, sc, { lastLonger });
  });
  const melody = String(pitches).trim().split(/\s+/);
  let k = 0;
  // (the voice says its language, as the lyrics layer has it: "ja", "grc")
  const id = String(((E.lang || E.LANGUAGE) || {})["language/id"] || "").replace(/^:/, "");
  const tree = [":voice", ...(id ? [{ lang: id }] : []), ...lines.filter((l) => !l.error).map((l) => {
    const ns = notesOf(l.sung, melody, k, notes);
    if (notes) l.shares = divide(l.shares, notes, { i: k });
    k += l.sung.length;
    return [":measure", { meter: l.meter }, [":rtm", { shares: l.shares, pitches: ns }]];
  })];
  for (const l of lines) delete l.sung;
  return { tree, edn: toEdn(tree), lines };
}

/**
 * A melody aoidos sang (its engine A on this text, the melody U, a code a beat) as a rhythm tree: rhythmOf's, each unit
 * on the notes A gives it, their pitches spelled as A names them (a church mode), or as MIDI notes and their cents
 * (a Greek system), the reading's rests in place.
 */
export function melodyTree(E, text, { meter, lastLonger = true } = {}, A, U) {
  const pc = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];
  const pitchOf = (c) => {
    // (a system that spells its own notes: a tetrachordal scale, its letters and its cents)
    if (A.S && A.S.spell) { const sp = A.S.spell(c); return { pitch: sp.pitch, ...(sp.cents ? { cents: sp.cents } : {}) }; }
    const m = A.midi(c);
    const nm = String(A.name(c));
    // (a church mode's name, spelled: F♯3 → f#3; a Greek note's name has no octave: by its MIDI note instead)
    if (Number.isInteger(m) && /^[A-G][♯♭𝄪]*-?\d$/.test(nm)) return { pitch: nm.replace(/♯/g, "#").replace(/♭/g, "b").replace(/𝄪/g, "##").toLowerCase() };
    const r = Math.round(m), cents = Math.round((m - r) * 100);
    return { pitch: pc[((r % 12) + 12) % 12] + (Math.floor(r / 12) - 1), ...(cents ? { cents } : {}) };
  };
  const per = A.syllables.map(() => []);
  for (const x of A.notesOf(U)) per[x.syl].push({ ...pitchOf(x.code), beats: x.beats });
  return rhythmOf(E, text, { meter, lastLonger, notes: per });
}

export default { rhythmOf, lineRhythm, melodyTree, toEdn };
