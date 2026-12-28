// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 100 · gesture: a gesture heard, described and named. The frames of the ear (ear.mjs) are cut into
// gestures; a gesture is a few numbers that can be read (its traits); a sign (signs.edn) is known by the takes the player
// taught it with. No neural network: the name of a gesture is the sign whose takes it lies nearest, and the answer says
// how near each sign is and which trait tells the first from the second.
//
// What a sign leaves free (:free, how loud, how high…) does not count to name it. That is what the electronics listens
// to: a violent cluster and a shy one are one sign and two answers.

/** The traits, in the order they are shown: what each is, its unit, the scale it is compared on (to, back: times and
 *  counts on a log one, as the ear does) and, on that scale, how much of it is no difference at all (least). */
export const TRAITS = {
  length: { say: "how long it lasts", unit: "s", to: (v) => Math.log2(0.05 + v), back: (v) => 2 ** v - 0.05, least: 0.25 },
  one: { say: "how much of it is one single note", unit: "", to: (v) => -Math.log2(1.03 - v), back: (v) => 1.03 - 2 ** -v, least: 0.3 },
  stir: { say: "how much new sound keeps coming", unit: "", to: (v) => Math.log2(0.004 + v), back: (v) => 2 ** v - 0.004, least: 0.4 },
  travel: { say: "how far it goes, up or down", unit: "semitones", to: (v) => Math.log2(3 + v), back: (v) => 2 ** v - 3, least: 0.4 },
  width: { say: "how wide it is", unit: "semitones", to: (v) => v, back: (v) => v, least: 1.5 },
  loud: { say: "how loud its peak is", unit: "dB", to: (v) => v, back: (v) => v, least: 3 },
  height: { say: "how high it is", unit: "MIDI", to: (v) => v, back: (v) => v, least: 3 },
};
const NAMES = Object.keys(TRAITS);
const median = (xs) => { if (!xs.length) return 0; const s = [...xs].sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
const fine = (x) => round(x, Math.abs(x) < 1 ? 100 : 10);
const round = (x, k = 1000) => Math.round(x * k) / k;

// how much of the spectrum has to be new for an attack inside a gesture, and for one that begins another,
// which also has to be this many dB louder
const ATTACK = 0.1, NEW = 0.25, RISE = 3;

/** Frames cut into gestures, as they come. A gesture begins when the sound rises 4 dB over `quiet`; it ends when it has been
 *  under it for `after` seconds, or when a new attack comes more than `apart` seconds after its last one (that attack
 *  begins the next). push(frame) → [{kind "begins" t} | {kind "ends" t gesture}]. `now` is the gesture that sounds. */
export function gestures({ quiet = -50, apart = 0.35, after = 0.12 } = {}) {
  let g = null, over = false, last = -9, low = null, recent = [0];
  const open = (f) => { g = { t: f.t, frames: [], attacks: [f.t] }; last = f.t; low = null; };
  const shut = (t) => { const x = { ...g, end: t }; g = null; return { kind: "ends", t, gesture: x }; };
  return {
    push(f) {
      const out = [], up = f.db > quiet + 6 && f.flux > ATTACK, attack = up && !over && f.t - last > 0.05;
      // (how much louder than the quietest of the four frames before: a new gesture is heard to begin, a beat is not)
      const rise = f.db - Math.min(...recent);
      over = up; recent.push(f.db); if (recent.length > 4) recent.shift();
      if (!g) { if (f.db > quiet + 4) { open(f); out.push({ kind: "begins", t: f.t }); } }
      else if (attack) {
        if (f.t - last > apart && f.flux > NEW && rise > RISE) { out.push(shut(f.t)); open(f); out.push({ kind: "begins", t: f.t }); }
        else { g.attacks.push(f.t); last = f.t; }
      }
      if (g) {
        g.frames.push(f);
        if (f.db > quiet) low = null;
        else { low ??= f.t; if (f.t - low >= after) { g.frames = g.frames.filter((x) => x.t < low); out.push(shut(low)); } }
      }
      return out;
    },
    get now() { return g; },
    set quiet(v) { quiet = v; }, get quiet() { return quiet; },
  };
}

/** A gesture as it was after its first `seconds`: what could be known of it then. */
export function cut(g, seconds) {
  const to = g.t + seconds;
  if (g.end !== undefined && g.end <= to) return g;
  return { t: g.t, end: to, frames: g.frames.filter((f) => f.t <= to), attacks: g.attacks.filter((t) => t <= to) };
}

/** What a gesture is, in numbers: TRAITS, `busy` (from its first attack to its last), `up` (its travel with its sign) and
 *  `density` (attacks per second while they last). */
export function traits(g) {
  const fs = g.frames, end = g.end ?? (fs.length ? fs[fs.length - 1].t : g.t), length = Math.max(0.01, end - g.t);
  const lastAttack = g.attacks[g.attacks.length - 1], busy = lastAttack - g.t;
  const peak = fs.reduce((a, f) => Math.max(a, f.db), -120);
  // where it is when it starts and when its attacks end (the ear's long window needs 60 ms to have left the start)
  const near = (t0, t1) => fs.filter((f) => f.t >= t0 && f.t <= t1 && f.height > 0).map((f) => f.height);
  const a = near(g.t + 0.03, g.t + 0.13), b = near(lastAttack, lastAttack + 0.1);
  const up = busy > 0.15 && a.length && b.length ? median(b) - median(a) : 0;
  // what it is made of: once its attack is over, and while it is not yet leaving
  const from = g.t + Math.min(0.1, length / 3), to = Math.max(from + 0.03, Math.min(g.t + 1, end - Math.min(0.12, length / 3)));
  const core = fs.filter((f) => f.t >= from && f.t <= to && f.height > 0), some = core.length ? core : fs;
  return {
    length: round(length), one: round(median(some.map((f) => f.one))), stir: round(some.reduce((s, f) => s + f.flux, 0) / Math.max(1, some.length)),
    travel: round(Math.abs(up), 100), width: round(median(some.map((f) => f.width)), 100), loud: round(peak, 10),
    height: round(median(some.map((f) => f.height)), 10), busy: round(busy), up: round(up, 100),
    density: round(g.attacks.length > 1 && busy > 0 ? (g.attacks.length - 1) / busy : 0, 10),
  };
}

/** A trait as it is compared. */
const scale = (k, v) => TRAITS[k].to(v);

// a trait one sign leaves free and another does not counts, for the first, as this many usual differences: a sign that says
// nothing of how long it lasts must not win over one that says it and is right
const FREE = 1.5;

/**
 * What the takes teach. signs: {id {:free [traits] …}}; takes: [{sign gesture}]. name(g, {soFar}) → {sign (or null: it is
 * like none), near [{sign d}] the nearest first, why, traits}. d is a distance in "usual differences between takes of
 * the same sign": 1 is an ordinary take of it, over `far` it is not one. With soFar (seconds), the gesture is still sounding
 * and is compared with the takes as they were at that moment.
 */
export function known(signs, takes, { far = 4 } = {}) {
  const has = Object.keys(signs).filter((s) => takes.some((k) => k.sign === s));
  const at = new Map();
  const learned = (seconds) => {
    const key = seconds === undefined ? "all" : Math.round(seconds * 10) / 10;
    if (at.has(key)) return at.get(key);
    const rows = takes.map((k) => ({ sign: k.sign, x: traits(key === "all" ? k.gesture : cut(k.gesture, key)) }));
    // the usual difference between two takes of one sign, pooled over the signs: with few takes, one sign's own spread
    // is mostly luck
    const mid = {}, usual = {};
    for (const s of has) { mid[s] = {}; for (const n of NAMES) mid[s][n] = median(rows.filter((r) => r.sign === s).map((r) => scale(n, r.x[n]))); }
    for (const n of NAMES) {
      let v = 0, c = 0;
      for (const s of has) { const own = rows.filter((r) => r.sign === s); if (own.length > 1) { for (const r of own) v += (scale(n, r.x[n]) - mid[s][n]) ** 2; c += own.length - 1; } }
      usual[n] = Math.max(TRAITS[n].least, c ? Math.sqrt(v / c) : 0);
    }
    const out = { mid, usual }; at.set(key, out); return out;
  };
  const free = (s) => signs[s].free || [];
  function name(g, { soFar } = {}) {
    const x = traits(soFar === undefined ? g : { ...g, end: g.end ?? g.t + soFar });
    if (!has.length) return { sign: null, near: [], why: "no takes yet", traits: x };
    const { mid, usual } = learned(soFar);
    const off = (s, n) => (scale(n, x[n]) - mid[s][n]) / usual[n];
    const asked = NAMES.filter((n) => has.some((s) => !free(s).includes(n)));
    const near = has.map((s) => ({ sign: s, d: round(Math.sqrt(asked.reduce((a, n) => a + (free(s).includes(n) ? FREE : off(s, n)) ** 2, 0) / asked.length), 100) }))
      .sort((a, b) => a.d - b.d);
    const [first, second] = near;
    if (first.d > far) return { sign: null, near, why: `like none of them: ${first.d} usual differences from :${first.sign}, the nearest`, traits: x };
    if (!second) return { sign: first.sign, near, why: "the only sign taught", traits: x };
    // the trait that tells the first from the second best
    const n = NAMES.filter((k) => !free(first.sign).includes(k) && !free(second.sign).includes(k))
      .sort((a, b) => (off(second.sign, b) ** 2 - off(first.sign, b) ** 2) - (off(second.sign, a) ** 2 - off(first.sign, a) ** 2))[0];
    const un = (v) => fine(TRAITS[n].back(v)), u = TRAITS[n].unit ? " " + TRAITS[n].unit : "";
    return { sign: first.sign, near, traits: x, tells: n,
             why: `${TRAITS[n].say}: ${fine(x[n])}${u}; a :${first.sign} has about ${un(mid[first.sign][n])}, a :${second.sign} about ${un(mid[second.sign][n])}` };
  }
  return { name, signs: has };
}

/** Each take named by the others (it is left out of what they teach): {right, of, rows [{sign as why}], table {sign {as n}}}.
 *  The count that says whether these takes are enough. */
export function check(signs, takes, opts) {
  const rows = [], table = {};
  takes.forEach((k, i) => {
    const rest = takes.filter((_, j) => j !== i);
    if (!rest.some((r) => r.sign === k.sign)) return;
    const r = known(signs, rest, opts).name(k.gesture), as = r.sign ?? "none";
    rows.push({ i, sign: k.sign, as, why: r.why });
    (table[k.sign] ||= {})[as] = (table[k.sign][as] || 0) + 1;
  });
  return { right: rows.filter((r) => r.as === r.sign).length, of: rows.length, rows, table };
}

/** How the takes use what is left free: the softest and the loudest, the lowest and the highest… of the player. */
export function ranges(takes) {
  const xs = takes.map((k) => traits(k.gesture)), of = (n, lo, hi, least) => {
    if (xs.length < 2) return [lo, hi];
    const v = xs.map((x) => x[n]), a = Math.min(...v), b = Math.max(...v), m = (a + b) / 2;
    return b - a < least ? [round(m - least / 2), round(m + least / 2)] : [a, b];
  };
  return { loud: of("loud", -40, -10, 12), height: of("height", 36, 88, 24), length: of("length", 0.1, 6, 1) };
}
