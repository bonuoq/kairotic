// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 78 · listen: the notes heard, summed up phrase by phrase (discussion #536, point 5).
// Pure logic, no audio: notes come in ({t, dur, midi, vel?}, seconds; from Basic Pitch, a MIDI file or anything),
// and when a phrase is over an event goes out, with what an improviser would want to know of it — how long and how
// dense, its register and dynamics, its pulse and contour, the key it is in (Japanese yo and in for now), how it
// ended (closed or open), and whether it was one of the melodies listened for. Every threshold is in listen.edn;
// nothing is learnt, and each value can be traced to the notes that gave it. The same notes give the same events,
// fed live (note() as they come, at() as time passes) or all at once (hear()).

export const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const CHORD = 0.04;                       // onsets this close are one chord (seconds)
const r2 = (x) => Math.round(x * 100) / 100;
const median = (a) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const pc = (m) => ((Math.round(m) % 12) + 12) % 12;

/** The onsets of a phrase, chords as one: [{t, notes, top}] (top: the highest note, the line one hears). */
export function onsets(notes) {
  const out = [];
  for (const n of notes) {
    const o = out[out.length - 1];
    if (o && n.t - o.t < CHORD) { o.notes.push(n); if (n.midi > o.top.midi) o.top = n; }
    else out.push({ t: n.t, notes: [n], top: n });
  }
  return out;
}

/** The usual gap between onsets (the median), and how even they are (1: all the same). */
export function pulse(notes) {
  const os = onsets(notes), iois = os.slice(1).map((o, i) => o.t - os[i].t);
  if (!iois.length) return { ioi: 0, regular: 0 };
  const m = median(iois), mad = median(iois.map((x) => Math.abs(x - m)));
  return { ioi: r2(m), regular: r2(m > 0 ? Math.max(0, 1 - mad / m) : 0) };
}

// ── the key ──

/** The duration of each pitch class (a note counted at most 1.5 s: a pedal's ring is not the tune), the last note
 *  counted `final` more times. */
export function weights(notes, final = 0) {
  const w = new Array(12).fill(0);
  notes.forEach((n, i) => { w[pc(n.midi)] += Math.min(n.dur, 1.5) * (1 + (i === notes.length - 1 ? final : 0)); });
  return w;
}

/** Every key (scale × tonic), best first, for a weight per pitch class: the share of the duration in the scale,
 *  plus the tonic's share (× k.tonic), less k.missing for each degree never heard. Ties go to the scale listed first
 *  and to the lower tonic. → [{scale, tonic, name, score, fit}] */
export function keys(w, scales, k) {
  const total = w.reduce((a, b) => a + b, 0) || 1, out = [];
  Object.entries(scales).forEach(([scale, steps], si) => {
    for (let t = 0; t < 12; t++) {
      const set = steps.map((s) => (t + s) % 12);
      const fit = set.reduce((a, p) => a + w[p], 0) / total;
      const missing = set.filter((p) => w[p] === 0).length;
      out.push({ scale, tonic: t, name: `${NAMES[t]} ${scale}`, si, fit, score: fit + k.tonic * w[t] / total - k.missing * missing });
    }
  });
  return out.sort((a, b) => b.score - a.score || a.si - b.si || a.tonic - b.tonic);
}

/** The key of some weights: the best, and how sure (its fit, scaled by its margin over the next). */
export function keyOf(w, scales, k) {
  const [best, next] = keys(w, scales, k);
  const sure = best.fit * Math.min(1, Math.max(0, best.score - next.score) / k.margin);
  return { tonic: NAMES[best.tonic], scale: best.scale, confidence: r2(sure), pc: best.tonic };
}

/** A pitch's degree in a key (1-based), or null when it is outside the scale. */
export function degree(midi, key, scales) {
  const i = scales[key.scale].indexOf((pc(midi) - key.pc + 12) % 12);
  return i < 0 ? null : i + 1;
}

// ── the contour ──

/** The moves of a line (up, down, same) and its shape: arch, valley, rising, falling, level, or wave (turning often). */
export function contour(line) {
  const moves = line.slice(1).map((m, i) => (m > line[i] ? "up" : m < line[i] ? "down" : "same"));
  const dirs = moves.filter((m) => m !== "same"), turns = dirs.slice(1).filter((d, i) => d !== dirs[i]).length;
  if (line.length < 2) return { moves, shape: "level" };
  const first = line[0], last = line[line.length - 1], hi = Math.max(...line), lo = Math.min(...line);
  const inner = line.slice(1, -1);
  const arch = inner.length && Math.max(...inner) === hi ? hi - Math.max(first, last) : 0;
  const valley = inner.length && Math.min(...inner) === lo ? Math.min(first, last) - lo : 0;
  let shape;
  if (turns >= 3 && line.length > 6) shape = "wave";
  else if (arch >= 2 && arch >= valley) shape = "arch";
  else if (valley >= 2) shape = "valley";
  else shape = last - first > 2 ? "rising" : last - first < -2 ? "falling" : "level";
  return { moves, shape };
}

// ── the melodies listened for ──

/** How well a line's intervals are found, in order, somewhere in a phrase's (any transposition): the least edits
 *  (one for each interval missing, added or changed) over every place it could start, and end — where it may end:
 *  ends(j) says whether heard note j may be the line's last. → {sure, at, end, transpose} */
export function find(line, heard, ends = () => true) {
  const a = line.slice(1).map((m, i) => m - line[i]), b = heard.slice(1).map((m, i) => m - heard[i]);
  const n = a.length, m = b.length;
  if (!n) return { sure: 0, at: null, end: null, transpose: 0 };
  // D[i][j]: edits to match a[0..i) ending at b[j); a free start anywhere in b (semi-global)
  let prev = new Array(m + 1).fill(0), start = [...Array(m + 1).keys()];
  for (let i = 1; i <= n; i++) {
    const cur = new Array(m + 1), st = new Array(m + 1);
    cur[0] = i; st[0] = 0;
    for (let j = 1; j <= m; j++) {
      const sub = prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), del = prev[j] + 1, ins = cur[j - 1] + 1;
      cur[j] = Math.min(sub, del, ins);
      st[j] = cur[j] === sub ? start[j - 1] : cur[j] === del ? start[j] : st[j - 1];
    }
    prev = cur; start = st;
  }
  let best = Infinity, end = null;
  for (let j = 0; j <= m; j++) if (prev[j] < best && ends(j)) { best = prev[j]; end = j; }
  if (end === null) return { sure: 0, at: null, end: null, transpose: 0 };
  const at = start[end];
  return { sure: r2(Math.max(0, 1 - best / n)), at, end, transpose: heard[at] - line[0] };
}

/** The best line of the melodies found in a phrase, when sure enough; null otherwise. A line ends as a line does:
 *  on the phrase's last note or on one held (M.held: a held note — see summary()), so that a run up the scale which
 *  passes through a line's notes is not heard as the line. held(j): is the phrase's note j held. */
export function matchOf(line, melodies, M, held = () => true) {
  if (line.length < M["min-notes"]) return null;
  let best = null;
  const ends = (j) => !M.held || j === line.length - 1 || held(j);
  for (const [melody, lines] of Object.entries(melodies || {})) lines.forEach((l, i) => {
    const f = find(l, line, ends);
    if (f.sure >= M.sure && (!best || f.sure > best.sure)) best = { melody, line: i + 1, at: f.at, sure: f.sure, transpose: f.transpose };
  });
  return best;
}

// ── a phrase, summed up ──

function dynamics(notes) {
  const v = notes.filter((n) => n.vel != null).map((n) => n.vel);
  if (v.length < 2) return null;
  const third = Math.max(1, Math.floor(v.length / 3));
  const a = v.slice(0, third).reduce((x, y) => x + y, 0) / third, b = v.slice(-third).reduce((x, y) => x + y, 0) / third;
  return { velocity: Math.round(v.reduce((x, y) => x + y, 0) / v.length), trend: b - a > 8 ? "rising" : a - b > 8 ? "falling" : "steady" };
}

/** A phrase's event, given the key heard over the last phrases. */
export function summary(notes, cfg, { recent, before }) {
  const P = cfg.phrase, S = cfg.scales, C = cfg.close;
  const os = onsets(notes), line = os.map((o) => o.top.midi);
  const start = notes[0].t, end = Math.max(...notes.map((n) => n.t + n.dur));
  const midis = notes.map((n) => n.midi), pu = pulse(notes);
  const last = os[os.length - 1].top, prev = os.length > 1 ? os[os.length - 2].top : null;
  const key = keyOf(weights(notes, cfg.key.final), S, cfg.key);
  const k = recent || key;
  // closed: on the tonic or its fifth, reached by step, held
  const rel = (pc(last.midi) - k.pc + 12) % 12, steps = S[k.scale];
  const dl = degree(last.midi, k, S), dp = prev ? degree(prev.midi, k, S) : null;
  const n = steps.length, byStep = dl && dp && dp !== dl && ((dp - dl + n) % n === 1 || (dl - dp + n) % n === 1) && Math.abs(prev.midi - last.midi) <= 5;
  const isHeld = (n) => n.dur >= Math.min(P["long-min"], C.held * (pu.ioi || Infinity));
  const held = isHeld(last);
  const closed = C.on.includes(rel) && (!C.step || byStep) && held;
  const c = contour(line);
  return {
    event: "ear/phrase-end", t: r2(end), start: r2(start), length: r2(end - start),
    "rest-before": before == null ? null : r2(start - before),
    notes: notes.length, density: r2(os.length / Math.max(end - start, 0.25)),
    register: { low: Math.min(...midis), median: median(midis), high: Math.max(...midis) },
    dynamics: dynamics(notes), pulse: pu, contour: c.moves, shape: c.shape,
    last: { midi: last.midi, dur: r2(last.dur), degree: dl },
    close: closed ? "closed" : "open",
    key: { tonic: key.tonic, scale: key.scale, confidence: key.confidence },
    "key-recent": { tonic: k.tonic, scale: k.scale, confidence: k.confidence },
    match: matchOf(line, cfg.melodies, cfg.match, (j) => isHeld(os[j].top)),
  };
}

// ── the listener ──

/** A listener: note(n) as each note comes (its duration known: a note off), at(t) as time passes; each returns the
 *  events that are over by then. Notes must come in order of onset. */
export function listener(cfg) {
  const P = cfg.phrase, K = cfg.key;
  let cur = [], lastEnd = -Infinity, lastOnset = -Infinity, prevPhraseEnd = null, said = null;
  const history = [];          // the weights of the phrases heard, the last last

  const isLong = (n, notes) => {
    const p = pulse(notes);
    return n.dur >= P["long-min"] && p.ioi > 0 && n.dur >= P.long * p.ioi;
  };
  function recentKey(w) {
    const sum = new Array(12).fill(0), hs = [...history, w].slice(-K.recent);
    hs.forEach((h, i) => { const f = Math.pow(K.decay, hs.length - 1 - i); h.forEach((x, j) => { sum[j] += x * f; }); });
    return keyOf(sum, cfg.scales, K);
  }
  function close() {
    const notes = cur;
    if (notes.length < P["min-notes"]) return [];      // a stray sound: kept for the next phrase
    cur = [];
    const w = weights(notes, K.final), recent = recentKey(w);
    history.push(w);
    const ev = summary(notes, cfg, { recent, before: prevPhraseEnd });
    prevPhraseEnd = ev.t;
    const out = [ev];
    if (recent.confidence >= K.sure && (!said || said.tonic !== recent.tonic || said.scale !== recent.scale)) {
      out.push({ event: "ear/key-change", t: ev.t, from: said ? { tonic: said.tonic, scale: said.scale } : null,
                 to: { tonic: recent.tonic, scale: recent.scale }, confidence: recent.confidence });
      said = recent;
    }
    return out;
  }
  return {
    note(n) {
      let out = [];
      if (cur.length) {
        const sound = n.t - lastEnd, on = n.t - lastOnset, last = cur[cur.length - 1];
        if (on >= CHORD && (sound >= P.rest || on >= P.gap || (sound >= P.breath && isLong(last, cur)))) out = close();
      }
      cur.push(n);
      lastEnd = Math.max(lastEnd, n.t + n.dur);
      lastOnset = n.t;
      return out;
    },
    at(t) {
      if (cur.length && (t - lastEnd >= P.rest || t - lastOnset >= P.gap)) return close();
      return [];
    },
  };
}

/** All the events of some notes, heard at once (sorted by onset; the end heard after the last). */
export function hear(notes, cfg) {
  const L = listener(cfg), out = [];
  for (const n of [...notes].sort((a, b) => a.t - b.t || a.midi - b.midi)) out.push(...L.note(n));
  out.push(...L.at(Infinity));
  return out;
}

// ── EDN out ──

/** A value as EDN: map keys and lowercase words (event names, scales, shapes…) as keywords, other strings quoted. */
export function edn(v) {
  if (v === null || v === undefined) return "nil";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "nil";
  if (typeof v === "boolean") return String(v);
  if (typeof v === "string") return /^[a-z][a-z0-9-]*(\/[a-z][a-z0-9-]*)?$/.test(v) ? ":" + v : JSON.stringify(v); // (namespaced too: :ear/phrase-end)
  if (Array.isArray(v)) return "[" + v.map(edn).join(" ") + "]";
  return "{" + Object.entries(v).map(([k, x]) => ":" + k + " " + edn(x)).join(" ") + "}";
}
