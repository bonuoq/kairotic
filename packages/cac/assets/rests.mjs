// SPDX-License-Identifier: MPL-2.0
// @kairotic/cac · voices that rest, judged (discussion #323): where a voice is silent, the ones that sound are read.
// The kernels of @kairotic/rules read voices that sound in every unit of the bass, so what cac judge was given stopped at
// the first silence. Here the same rules, in the same order, are asked of what sounds:
//
//   a voice over the bass    from where it enters to where it rests: what it does there looks back to its entrance, never
//                            across a silence (no parallels, no leap, no note held from before it)
//   between the voices       every rule of the style, from the last entrance on, where all of them sound
//   where some of them rest  only what two sounding voices do with each other: their order, a 2nd or a 7th, what they
//                            double, their parallels. A chord is not asked to be whole of the voices that rest
//
// The rules for the beginning of a piece are asked of a voice that begins with it, and those for its end of one that ends
// with it. With no silence the verdict is the kernel's own (tests/rests.mjs compares them).

const FIGURE = [8, 2, 3, 4, 5, 6, 7];
const FOUR_TONES = { "6/5/3": "6/5", "6/4/3": "6/4/3", "6/4/2": "4/2", "7": "7" };
// what is asked of the voices that sound together while another rests: of one unit, and of two voices as they go
const AT_ONCE = ["order", "doubling", "leading-tone-doubled", "seconds"];

const none = (c) => c === null || c === undefined;
const listOf = (ob, R) => (ob.voices === 2 ? [R.top] : ob.names.map((n) => R[n]));

/** Does any voice of R rest in a unit of the bass? */
export const rests = (ob, R) => listOf(ob, R).some((U) => U.some(none));

/** The kernels of ob (fromNotes's) over its bass from unit a on, made once each. style: as fromNotes was given it (what
 *  ob.style says is resolved: resolved again, the rules it turned off would come back); without it, by its name. */
function kernels(rules, ob, units, figured, style = (rules.STYLES && rules.STYLES[ob.style.style]) || ob.style) {
  const made = new Map();
  return (a) => {
    if (!made.has(a)) {
      const spec = { key: ob.key, bass: units.slice(a), figured, ro: true, style };
      const P = ob.voices >= 4 ? rules.fourOverBass(spec) : ob.voices === 3 ? rules.partsOverBass(spec)
        : rules.overBass({ ...spec, voice: "top", lo: 7, hi: 21 });
      made.set(a, { P, voices: ob.voices >= 4 ? P.voices : ob.voices === 3 ? [P.top, P.middle] : [P] });
    }
    return made.get(a);
  };
}

// where the stretch voice U sounds in at unit t began
const entrance = (U, t) => { let a = t; while (a > 0 && !none(U[a - 1])) a--; return a; };

// what voice i, U, does at unit t over the bass: the first rule that refuses it, {rule, why}, or null
function ownFault(kernel, i, U, t) {
  const a = entrance(U, t), v = kernel(a).voices[i], x = v.world.at(U.slice(a, t), t - a, U[t]);
  for (const r of v.rules) {
    // (a voice that comes in later does not begin the piece)
    if (r.id === "edges" && a > 0 && t === a && t < U.length - 1) continue;
    const why = r.check(x);
    if (why) return { rule: r.id, why };
  }
  return null;
}

/** Every unit where voice i of ob, U (codes, null where it rests), breaks a rule of its own: [{unit, rule, why}]; style: ob's, as data. */
export function ownFaults(rules, ob, i, U, style) {
  const kernel = kernels(rules, ob, ob.units, ob.figured, style);
  return U.flatMap((c, t) => { const f = none(c) ? null : ownFault(kernel, i, U, t); return f ? [{ unit: t, ...f }] : []; });
}

/**
 * R ({soprano, alto, tenor}, {top, middle} or {top}: a code a unit, null where the voice rests) judged by ob, fromNotes's.
 * given: the soprano's own rules are not asked (four voices, a melody given: as the kernel judges it).
 * → {why: the first fault ("unit 3: …") or null, unit, rule, chords: [figures of what sounds, null where only the bass
 * does], silent: {voice: [the units it rests in, from 0]}}.
 */
export function judge(rules, ob, R, { given = false } = {}) {
  const V = listOf(ob, R), n = ob.units.length, k = V.length;
  const long = V.find((U) => U.length !== n);
  if (long) return { why: `${long.length} units, the bass has ${n}`, unit: null, rule: null, chords: null, silent: {} };
  const first = kernels(rules, ob, ob.units, ob.figured)(0);
  const soundingAt = (t) => V.map((_, i) => i).filter((i) => !none(V[i][t]));
  // the chords, as figures: what sounds over each unit's bass, written as the kernel writes them
  const figuresAt = (t) => {
    const on = soundingAt(t);
    if (!on.length) return null;
    const fs = [...new Set(on.map((i) => FIGURE[first.voices[i].vertical(t, V[i][t]).cls]))].sort((a, b) => b - a);
    const above = fs.filter((f) => f !== 8);
    return !above.length ? "8" : above.length === 1 && above[0] === 3 ? "(5)/3" : above[0] === 7 && fs.includes(3) && above.every((f) => [7, 5, 3].includes(f)) && k === 3 ? "7" : above.join("/");
  };
  const chords = k === 1 ? null : V[0].map((_, t) => figuresAt(t));
  // (four voices without figures: the chords of four tones they make are asked of them, as the kernel does)
  const reads = !ob.figured && k === 3;
  const units = reads ? ob.units.map((u, t) => ({ ...u, chord: (soundingAt(t).length === k && FOUR_TONES[chords[t]]) || null })) : ob.units;
  const figured = ob.figured || reads, kernel = kernels(rules, ob, units, figured);
  const styled = (ob.style.between || []).map(([id, p]) => [id, p || {}]);

  // some of the voices, over the bass from unit a on, as the rules between voices read them
  const world = (a, on) => {
    const { P, voices } = kernel(a), W = on.map((i) => voices[i].world), w = W[0], B = P.bass;
    return { K: P.key, B, D: w.D, A: w.A, semi: w.semiU, V: W, names: on.map((i) => ob.names[i]), loc: w.loc, keys: w.LOC,
             ltOf: (t, c) => rules.isLeadingTone(w.loc(t, c), w.LOC[t].key.mode), figured, ro: true,
             asked: (t) => (figured && B[t].chord ? rules.CHORDS4[B[t].chord] : null), sevenths: () => null };
  };
  const context = (a, on, t) => {
    const W = on.map((i) => V[i].slice(a)), s = t - a;
    return { W, t: s, x: W.map((U) => U[s]), p: s >= 1 ? W.map((U) => U[s - 1]) : null };
  };
  const ask = (id, more, a, on, t) => {
    const p = styled.find(([x]) => x === id);
    return p ? rules.BETWEEN[id](world(a, on), { ...p[1], ...more }).check(context(a, on, t)) : null;
  };

  function faultAt(t) {
    const on = soundingAt(t), all = on.length === k;
    for (const i of on) {
      const f = given && k === 3 && i === 0 ? null : ownFault(kernel, i, V[i], t);
      if (f) return f;
    }
    const since = on.map((i) => entrance(V[i], t)), from = Math.max(...since);
    if (all && k > 1) for (const r of kernel(from).P.between) { const why = r.check(context(from, on, t)); if (why) return { rule: r.id, why }; }
    if (k < 3) return null;
    if (!all && on.length > 1) for (const id of AT_ONCE) {
      // (an octave at most between neighbours: not between voices with one that rests in the middle)
      const why = ask(id, id === "order" && on[on.length - 1] - on[0] > on.length - 1 ? { within: null } : {}, t, on, t);
      if (why) return { rule: id, why };
    }
    // two voices that go on together while another came in, or rests
    for (let a = 0; a < on.length; a++) for (let b = a + 1; b < on.length; b++) {
      const together = Math.max(since[a], since[b]);
      if (all && together === from) continue;
      const why = ask("parallels-upper", {}, together, [on[a], on[b]], t);
      if (why) return { rule: "parallels-upper", why };
    }
    if (on[0] === 0 && (!all || since[0] < from)) {
      const why = ask("outer-octaves", {}, since[0], [0], t);
      if (why) return { rule: "outer-octaves", why };
    }
    return null;
  }

  const silent = Object.fromEntries(V.map((U, i) => [ob.names[i], U.flatMap((c, t) => (none(c) ? [t] : []))]).filter(([, ts]) => ts.length));
  for (let t = 0; t < n; t++) {
    const f = faultAt(t);
    if (f) return { why: `unit ${t + 1}: ${f.why}`, unit: t, rule: f.rule, chords, silent };
  }
  return { why: null, unit: null, rule: null, chords, silent };
}

// (a box loads the module's default export: api/import-module)
export default { rests, judge, ownFaults };
