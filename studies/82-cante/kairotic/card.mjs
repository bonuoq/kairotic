// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 82 · cante — a cante filed as Bartók filed his tunes (discussion #617).
//
// A cante comes as the quantization benchmark caches it (tests/quantize-corpus/fetch-cante2midi.mjs):
//   {id, truth: [[onset dur midi] …], f0: [t0 dt [hz …]]}     (seconds; hz ≤ 0 where no voice is heard)
// and leaves as a card: its lines (tercios), its final, the heights its lines end on above that final, how long
// each height sounds, the mode they make (with one third, the other, or both), how its lines close, its range,
// its rhythm (parlando-rubato or tempo giusto), and, from the f0 the transcription leaves out, how the singer
// tunes each height and how much the voice turns inside a written note.
// Every threshold comes from cante.edn. Nothing is learnt; the cards are counts.

export const PCS = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];

export const hzToMidi = (hz) => 69 + 12 * Math.log2(hz / 440);
const mod12 = (x) => ((Math.round(x) % 12) + 12) % 12;
const r = (x, d = 2) => (Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : null);

export function median(xs) {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
export function quantile(xs, q) {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b), p = (s.length - 1) * q, i = Math.floor(p);
  return i + 1 < s.length ? s[i] + (s[i + 1] - s[i]) * (p - i) : s[i];
}
function cv(xs) {
  if (xs.length < 2) return null;
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  const v = xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length;
  return m > 0 ? Math.sqrt(v) / m : null;
}

/** The notes as {on, dur, midi}, in time order. */
export const notesOf = (truth) => truth.map(([on, dur, midi]) => ({ on, dur, midi })).sort((a, b) => a.on - b.on);

/** The lines (tercios): the notes cut where a silence of :rest or more lies between two of them; a line shorter
 *  than :min-notes joins the next (the last one joins the one before). */
export function lines(notes, cfg) {
  const { rest, "min-notes": min } = cfg.line;
  const out = [];
  let cur = [];
  for (const n of notes) {
    const last = cur[cur.length - 1];
    if (last && n.on - (last.on + last.dur) >= rest) { out.push(cur); cur = []; }
    cur.push(n);
  }
  if (cur.length) out.push(cur);
  const joined = [];
  for (let i = 0; i < out.length; i++) {
    if (out[i].length < min && i + 1 < out.length) out[i + 1] = out[i].concat(out[i + 1]);
    else if (out[i].length < min && joined.length) joined[joined.length - 1] = joined[joined.length - 1].concat(out[i]);
    else joined.push(out[i]);
  }
  return joined;
}

const NAMES = { C: 0, "B#": 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, Fb: 4, F: 5, "E#": 5, "F#": 6, Gb: 6, G: 7,
                "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11, Cb: 11 };

/** The pitch classes a final could be, each by its own reading: the last note's (Bartók's rule), the last note at
 *  least :min-dur long (a voice in a cante with guitar often stops on a short b2 or 7 and leaves the close to the
 *  guitar), the one most lines end on (ties: the later), and the one sounding longest. */
export function finalCandidates(ls, cfg) {
  const all = ls.flat(), min = (cfg.final && cfg.final["min-dur"]) || 0.8;
  let long = all[all.length - 1];
  for (let i = all.length - 1; i >= 0; i--) if (all[i].dur >= min) { long = all[i]; break; }
  const ends = new Array(12).fill(0), held = new Array(12).fill(0);
  ls.forEach((l) => ends[mod12(l[l.length - 1].midi)]++);
  for (const n of all) held[mod12(n.midi)] += n.dur;
  let ending = mod12(ls[ls.length - 1].at(-1).midi);
  for (let i = ls.length - 1; i >= 0; i--) { const pc = mod12(ls[i].at(-1).midi); if (ends[pc] > ends[ending]) ending = pc; }
  return { last: PCS[mod12(all[all.length - 1].midi)], long: PCS[mod12(long.midi)], ending: PCS[ending],
           held: PCS[held.indexOf(Math.max(...held))] };
}

/** The final: the pitch class that :from names among the candidates (:last, Bartók's rule, by default), or the one
 *  :fix gives for this cante by ear (by the number its id starts with); in the octave where that pitch class sounds
 *  longest (:octave :longest), or in the last note's octave (:octave :last). */
export function finalOf(ls, cfg, id = "") {
  const f = cfg.final || {}, cand = finalCandidates(ls, cfg), all = ls.flat(), lastMidi = all[all.length - 1].midi;
  const num = (/(?:^|\/)(\d+)_/.exec(id) || [])[1], fix = f.fix && num !== undefined ? f.fix[String(+num)] : null;
  const from = fix ? "fix" : f.from || "last", pc = NAMES[fix || cand[from]];
  if (pc === undefined) throw new Error(`final: no pitch class for ${fix ? "the fix " + fix : "reading " + from}`);
  let midi = lastMidi + ((((pc - lastMidi) % 12) + 18) % 12) - 6;            // the nearest to the last note
  if (f.octave === "longest") {
    const by = new Map();
    for (const n of all) if (mod12(n.midi - pc) === 0) by.set(n.midi, (by.get(n.midi) || 0) + n.dur);
    if (by.size) midi = [...by].sort((a, b) => b[1] - a[1] || Math.abs(a[0] - lastMidi) - Math.abs(b[0] - lastMidi))[0][0];
  }
  return { midi, from, candidates: cand, agree: new Set(Object.values(cand)).size === 1 };
}

/** How long each height above the final sounds, as a share of all the notes' time (12 values, from the final up). */
export function shares(notes, final) {
  const w = new Array(12).fill(0);
  for (const n of notes) w[mod12(n.midi - final)] += n.dur;
  const all = w.reduce((a, b) => a + b, 0) || 1;
  return w.map((x) => x / all);
}

/** The mode the heights make over the final: "mi" (the mode of E: b2 sounds longer than 2), "major" (3 longer than
 *  b3), "minor" otherwise; and which thirds are heard, and whether both are. */
export function modeOf(sh, cfg) {
  const { "min-share": min, "both-thirds": both } = cfg.mode;
  const heard = sh.map((x, i) => (x >= min ? i : null)).filter((i) => i !== null);
  const b3 = sh[3], m3 = sh[4];
  const thirds = [b3 >= min ? "b3" : null, m3 >= min ? "3" : null].filter(Boolean);
  const name = sh[1] >= min && sh[1] > sh[2] ? "mi" : m3 > b3 ? "major" : "minor";
  return { name, heard, thirds, both: Math.min(b3, m3) >= min && Math.min(b3, m3) >= both * Math.max(b3, m3) };
}

/** How a line closes over the final: its last different pitches (as pitch classes above the final) end b2 → 1,
 *  and "full" when they end as :full (4 b3 b2 1). */
export function closeOf(line, final, cfg) {
  const seq = [];
  for (const n of line) { const h = mod12(n.midi - final); if (seq[seq.length - 1] !== h) seq.push(h); }
  const full = cfg.cadence.full, tail = seq.slice(-full.length);
  return { b21: seq.length >= 2 && seq[seq.length - 2] === 1 && seq[seq.length - 1] === 0,
           full: tail.length === full.length && tail.every((h, i) => h === full[i]) };
}

/** The pulse that fits the most gaps (1 to 4 of it, within :pulse-tol of it): the longest such, and the beats
 *  the gaps that fit give. */
export function pulseOf(gaps, cfg) {
  const { "pulse-tol": tol, "pulse-min": lo, "pulse-max": hi } = cfg.rhythm;
  let best = null;
  for (let p = hi; p >= lo - 1e-9; p -= 0.005) {
    let fit = 0;
    for (const g of gaps) { const k = Math.round(g / p); if (k >= 1 && k <= 4 && Math.abs(g / p - k) <= tol) fit++; }
    if (!best || fit > best.fit) best = { p, fit };       // from the longest down: a shorter pulse must fit more
  }
  const beats = [];
  for (const g of gaps) { const k = Math.round(g / best.p); if (k >= 1 && k <= 4 && Math.abs(g / best.p - k) <= tol) beats.push(g / k); }
  return { pulse: median(beats), share: best.fit / gaps.length, beats };
}

/** Bartók's two rhythms: tempo giusto (most gaps fit a pulse and the beats they give hardly vary) or
 *  parlando-rubato; null with too few gaps. */
export function rhythmOf(ls, cfg) {
  const gaps = ls.flatMap((l) => l.slice(1).map((n, i) => n.on - l[i].on)).filter((g) => g > 0);
  if (gaps.length < cfg.rhythm["min-gaps"]) return { kind: null, gaps: gaps.length };
  const { pulse, share, beats } = pulseOf(gaps, cfg), bcv = cv(beats);
  const giusto = share >= cfg.rhythm["pulse-share"] && bcv !== null && bcv < cfg.rhythm["giusto-cv"];
  return { kind: giusto ? "giusto" : "parlando", gaps: gaps.length, "gap-cv": r(cv(gaps)), pulse: r(pulse, 3),
           "pulse-share": r(share), "beat-cv": r(bcv, 3) };
}

/** The f0 frames as times and MIDI pitches (null where no voice is heard). */
export function frames(f0) {
  const [t0, dt, hz] = f0;
  return { t0, dt, midi: hz.map((h) => (h > 0 ? hzToMidi(h) : null)) };
}

/** A running median of `w` values over a series (nulls kept where they are). */
function smooth(xs, w) {
  const h = w >> 1;
  return xs.map((x, i) => {
    if (x === null) return null;
    const win = xs.slice(Math.max(0, i - h), i + h + 1).filter((v) => v !== null);
    return median(win);
  });
}

/** How many times a line turns: changes of direction after moving at least `turn` (in the same unit). */
export function turns(xs, turn) {
  let n = 0, dir = 0, hi = -Infinity, lo = Infinity, ext = null;
  for (const x of xs) {
    if (x === null) continue;
    if (dir === 0) {                                   // no direction yet: wait until the line has moved `turn`
      hi = Math.max(hi, x); lo = Math.min(lo, x);
      if (x - lo >= turn) { dir = 1; ext = x; } else if (hi - x >= turn) { dir = -1; ext = x; }
    } else if (dir === 1) {
      if (x > ext) ext = x; else if (ext - x >= turn) { n++; dir = -1; ext = x; }
    } else if (x < ext) ext = x; else if (x - ext >= turn) { n++; dir = 1; ext = x; }
  }
  return n;
}

/** The voice under each written note: its median distance from the written pitch (cents), its spread
 *  (interquartile, cents) and its turns, leaving out :edge seconds at each end; and the voiced frames under no note. */
export function underNotes(notes, fr, cfg) {
  const { edge, smooth: w, turn, "min-frames": min } = cfg.f0;
  const at = (t) => Math.round((t - fr.t0) / fr.dt);
  const covered = new Uint8Array(fr.midi.length);
  const out = notes.map((n) => {
    const a = Math.max(0, at(n.on)), b = Math.min(fr.midi.length, at(n.on + n.dur));
    for (let i = a; i < b; i++) covered[i] = 1;
    const ia = Math.max(0, at(n.on + edge)), ib = Math.min(fr.midi.length, at(n.on + n.dur - edge));
    const xs = fr.midi.slice(ia, Math.max(ia, ib)).map((m) => (m === null ? null : (m - n.midi) * 100));
    const voiced = xs.filter((x) => x !== null);
    if (voiced.length < min) return null;
    return { dev: median(voiced), iqr: quantile(voiced, 0.75) - quantile(voiced, 0.25),
             turns: turns(smooth(xs, w), turn), secs: voiced.length * fr.dt };
  });
  let voicedAll = 0, uncovered = 0;
  fr.midi.forEach((m, i) => { if (m !== null) { voicedAll++; if (!covered[i]) uncovered++; } });
  return { per: out, uncovered: voicedAll ? uncovered / voicedAll : 0 };
}

/** The card of one cante. */
export function card(cante, cfg) {
  const notes = notesOf(cante.truth), ls = lines(notes, cfg), fin = finalOf(ls, cfg, cante.id), final = fin.midi;
  const sh = shares(notes, final), mode = modeOf(sh, cfg), closes = ls.map((l) => closeOf(l, final, cfg));
  const heights = notes.map((n) => n.midi - final);
  const c = {
    id: cante.id, notes: notes.length, seconds: r(notes[notes.length - 1].on + notes[notes.length - 1].dur - notes[0].on, 1),
    lines: ls.length,
    final: { midi: final, name: PCS[mod12(final)], from: fin.from, candidates: fin.candidates, agree: fin.agree },
    endings: ls.map((l) => l[l.length - 1].midi - final),
    shares: Object.fromEntries(cfg.degrees.map((d, i) => [d, r(sh[i], 3)])),
    mode: { name: mode.name, heard: mode.heard.map((i) => cfg.degrees[i]), thirds: mode.thirds, both: mode.both },
    closes: { "b2-1": closes.filter((x) => x.b21).length, full: closes.filter((x) => x.full).length, last: closes[closes.length - 1] },
    range: { low: Math.min(...heights), high: Math.max(...heights), span: Math.max(...heights) - Math.min(...heights) },
    rhythm: rhythmOf(ls, cfg),
  };
  if (cante.f0) {
    const fr = frames(cante.f0), u = underNotes(notes, fr, cfg);
    const measured = notes.map((n, i) => [n, u.per[i]]).filter(([, m]) => m);
    const tuning = median(measured.map(([, m]) => m.dev));
    const by = cfg.degrees.map(() => []);
    for (const [n, m] of measured) by[mod12(n.midi - final)].push(m.dev - tuning);
    const secs = measured.reduce((a, [, m]) => a + m.secs, 0);
    c.voice = {
      measured: measured.length,
      tuning: r(tuning, 0),                                          // cents: where the singer sits against A440
      intonation: Object.fromEntries(cfg.degrees.map((d, i) => [d, by[i].length ? { cents: r(median(by[i]), 0), n: by[i].length } : null])),
      "off-50": r(measured.filter(([, m]) => Math.abs(m.dev - tuning) > 50).length / (measured.length || 1)),
      spread: r(median(measured.map(([, m]) => m.iqr)), 0),          // cents, the median note's
      "turns-per-s": r(measured.reduce((a, [, m]) => a + m.turns, 0) / (secs || 1)),
      uncovered: r(u.uncovered),                                     // voiced time under no written note
      // every note written b3 or 3: where it is sung, in cents above the final, the tuning taken out
      thirds: measured.filter(([n]) => [3, 4].includes(mod12(n.midi - final)))
                      .map(([n, m]) => Math.round(mod12(n.midi - final) * 100 + m.dev - tuning)),
    };
  }
  return c;
}

/** Bartók's order: by the heights of the first :endings line endings (higher first, or lower with :ascending),
 *  then by the number of lines, then by the range. */
export function fileOrder(cards, cfg) {
  const n = cfg.file.endings, sign = cfg.file.order === "ascending" ? 1 : -1;
  const key = (c) => c.endings.slice(0, n);
  return [...cards].sort((a, b) => {
    const ka = key(a), kb = key(b);
    for (let i = 0; i < n; i++) {
      const x = ka[i], y = kb[i];
      if (x === undefined && y === undefined) break;
      if (x === undefined) return -1;
      if (y === undefined) return 1;
      if (x !== y) return sign * (x - y);
    }
    return a.lines - b.lines || a.range.span - b.range.span || String(a.id).localeCompare(String(b.id));
  });
}

/** k normal curves fitted to a list of values (EM, from fixed starts spread over the values' quartiles); BIC to
 *  compare k: the lower, the better the k. */
export function clusters(xs, k, iters = 200) {
  const n = xs.length, qs = Array.from({ length: k }, (_, j) => quantile(xs, (j + 1) / (k + 1)));
  let mu = qs, sd = new Array(k).fill(Math.max(1, (quantile(xs, 0.75) - quantile(xs, 0.25)) / 2)), w = new Array(k).fill(1 / k);
  const pdf = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
  let ll = 0;
  for (let it = 0; it < iters; it++) {
    const R = xs.map((x) => { const p = mu.map((m, j) => w[j] * pdf(x, m, sd[j])); const t = p.reduce((a, b) => a + b, 0) || 1e-300; return p.map((q) => q / t); });
    for (let j = 0; j < k; j++) {
      const nj = R.reduce((a, rr) => a + rr[j], 0) || 1e-9;
      w[j] = nj / n; mu[j] = xs.reduce((a, x, i) => a + R[i][j] * x, 0) / nj;
      sd[j] = Math.max(1, Math.sqrt(xs.reduce((a, x, i) => a + R[i][j] * (x - mu[j]) ** 2, 0) / nj));
    }
  }
  ll = xs.reduce((a, x) => a + Math.log(mu.reduce((s, m, j) => s + w[j] * pdf(x, m, sd[j]), 0) || 1e-300), 0);
  const order = mu.map((_, j) => j).sort((a, b) => mu[a] - mu[b]);
  return { mu: order.map((j) => r(mu[j], 0)), sd: order.map((j) => r(sd[j], 0)), w: order.map((j) => r(w[j])),
           bic: r((3 * k - 1) * Math.log(n) - 2 * ll, 0) };
}

/** The thirds of all the cantes: where the notes written b3 or 3 are sung (within :lo–:hi cents above the final),
 *  counted in bins, and whether one curve (one third, perhaps neutral) or two (two thirds) fits them better. */
export function thirdsOf(cards, cfg) {
  const { lo, hi, bin } = cfg.thirds;
  const xs = cards.flatMap((c) => (c.voice ? c.voice.thirds : [])).filter((x) => x >= lo && x < hi);
  const bins = Object.fromEntries(Array.from({ length: Math.ceil((hi - lo) / bin) }, (_, i) => [String(lo + i * bin), 0]));
  for (const x of xs) bins[String(lo + Math.floor((x - lo) / bin) * bin)]++;
  if (xs.length < 10) return { n: xs.length, bins };
  const one = clusters(xs, 1), two = clusters(xs, 2);
  return { n: xs.length, outside: cards.reduce((a, c) => a + (c.voice ? c.voice.thirds.length : 0), 0) - xs.length,
           bins, one, two, fits: two.bic < one.bic ? 2 : 1 };
}

/** What the cards say together. */
export function together(cards, cfg) {
  const count = (f) => cards.reduce((m, c) => { const k = String(f(c)); m[k] = (m[k] || 0) + 1; return m; }, {});
  const voiced = cards.filter((c) => c.voice);
  const intonation = Object.fromEntries(cfg.degrees.map((d) => {
    const xs = voiced.map((c) => c.voice.intonation[d]).filter(Boolean);
    const n = xs.reduce((a, x) => a + x.n, 0);
    return [d, n ? { cents: r(xs.reduce((a, x) => a + x.cents * x.n, 0) / n, 0), n, cantes: xs.length } : null];
  }));
  return {
    cantes: cards.length,
    modes: count((c) => c.mode.name),
    "both-thirds": cards.filter((c) => c.mode.both).length,
    "last-line-b2-1": cards.filter((c) => c.closes.last.b21).length,
    "last-line-full": cards.filter((c) => c.closes.last.full).length,
    rhythm: count((c) => c.rhythm.kind),
    finals: count((c) => c.final.name),
    "last-endings": count((c) => c.endings.slice(0, cfg.file.endings).join(" ")),
    "finals-agree": cards.filter((c) => c.final.agree).length,
    intonation,
    "off-50": voiced.length ? r(median(voiced.map((c) => c.voice["off-50"]))) : null,
    "turns-per-s": voiced.length ? r(median(voiced.map((c) => c.voice["turns-per-s"]))) : null,
    uncovered: voiced.length ? r(median(voiced.map((c) => c.voice.uncovered))) : null,
    thirds: cfg.thirds ? thirdsOf(cards, cfg) : null,
  };
}

// ── the experts' styles: compared with the cards only after they are filed blind ──

/** The tracks of cante2midi_meta.xml: [{id, artist, title, style}] (id the track number). */
export function readMeta(xml) {
  const tag = (t, x) => { const m = new RegExp(`<${t}>([\\s\\S]*?)</${t}>`).exec(x); return m ? m[1].trim() : null; };
  return [...xml.matchAll(/<track id="(\d+)">([\s\S]*?)<\/track>/g)]
    .map(([, id, body]) => ({ id: +id, artist: tag("artist", body), title: tag("title", body), style: tag("style", body) }));
}

const fold = (x) => String(x).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** The family of a style, by the first pattern of :families found in it (accents and case aside); null if none. */
export function familyOf(style, cfg) {
  if (!style) return null;
  const f = fold(style);
  for (const [pattern, family] of cfg.families) if (f.includes(fold(pattern))) return family;
  return null;
}

/** Each card with its expert style and family, matched by the number its id starts with (01_… is track 1). */
export function withStyles(cards, meta, cfg) {
  const by = new Map(meta.map((t) => [t.id, t]));
  return cards.map((c) => {
    const m = /(?:^|\/)(\d+)_/.exec(c.id), t = m && by.get(+m[1]);
    return { ...c, style: t ? t.style : null, family: t ? familyOf(t.style, cfg) : null };
  });
}

/** The cards of each family together: how many, their modes, closes and rhythms, their line endings, and their
 *  thirds (split at :split cents into minor and major: the median of each and the gap between them). */
export function byFamily(cards, cfg) {
  const fams = [...new Set(cards.map((c) => c.family))];
  const count = (cs, f) => cs.reduce((m, c) => { const k = String(f(c)); m[k] = (m[k] || 0) + 1; return m; }, {});
  return Object.fromEntries(fams.map((fam) => {
    const cs = cards.filter((c) => c.family === fam);
    const xs = cs.flatMap((c) => (c.voice ? c.voice.thirds : [])).filter((x) => x >= cfg.thirds.lo && x < cfg.thirds.hi);
    const b3 = xs.filter((x) => x < cfg.thirds.split), m3 = xs.filter((x) => x >= cfg.thirds.split);
    return [String(fam), {
      cantes: cs.length, modes: count(cs, (c) => c.mode.name), "both-thirds": cs.filter((c) => c.mode.both).length,
      closes: count(cs, (c) => (c.closes.last.full ? "full" : c.closes.last.b21 ? "b2-1" : "other")),
      rhythm: count(cs, (c) => c.rhythm.kind),
      endings: cs.map((c) => c.endings.slice(0, cfg.file.endings)),
      thirds: { b3: b3.length ? { cents: r(median(b3), 0), n: b3.length } : null,
                "3": m3.length ? { cents: r(median(m3), 0), n: m3.length } : null,
                gap: b3.length && m3.length ? r(median(m3) - median(b3), 0) : null },
    }];
  }));
}

/** Does Bartók's order keep the families together? The pairs of neighbours in the filed order that share a family,
 *  against the same count over `shuffles` random orders (seeded): the share of random orders with as many or more
 *  is the p. Cards with no family are left out. */
export function neighbours(filed, shuffles = 10000, seed = 1) {
  const fams = filed.map((c) => c.family).filter((f) => f !== null);
  const same = (xs) => xs.reduce((a, f, i) => a + (i && f === xs[i - 1] ? 1 : 0), 0);
  const seen = same(fams);
  let s = seed >>> 0; const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  let atLeast = 0, sum = 0;
  const xs = [...fams];
  for (let k = 0; k < shuffles; k++) {
    for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; }
    const n = same(xs); sum += n; if (n >= seen) atLeast++;
  }
  return { pairs: Math.max(0, fams.length - 1), same: seen, expected: r(sum / shuffles), p: r((atLeast + 1) / (shuffles + 1), 4) };
}

/** EDN out: map keys as keywords, words (lower case) as keywords, other strings as strings. */
export function edn(v, indent = "") {
  if (v === null || v === undefined) return "nil";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "nil";
  if (typeof v === "boolean") return String(v);
  if (typeof v === "string") return /^[a-z][a-z0-9-]*$/.test(v) ? ":" + v : JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map((x) => edn(x)).join(" ") + "]";
  const key = (k) => (/^[a-z][a-z0-9-]*$/.test(k) ? ":" + k : JSON.stringify(k));
  return "{" + Object.entries(v).map(([k, x]) => key(k) + " " + edn(x)).join(" ") + "}";
}
