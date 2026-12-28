// SPDX-License-Identifier: MPL-2.0
// Study 99 · what is heard and what is seen of it: the electronics made from the curves of its sound objects, a cello
// that stands in for the player (bow position and weight are heard), and the spectrogram of either. Samples only: what
// a tree says is read by mixed.cljs. Deterministic: the same curves, the same samples.

/** A curve [[x v] …] at x (held before its first point and after its last); log: between frequencies. */
export function at(curve, x, log = false) {
  if (typeof curve === "number") return curve;
  if (!curve || !curve.length) return 0;
  if (x <= curve[0][0]) return curve[0][1];
  for (let i = 1; i < curve.length; i++) {
    const [x0, v0] = curve[i - 1], [x1, v1] = curve[i];
    if (x <= x1) {
      const u = x1 > x0 ? (x - x0) / (x1 - x0) : 1;
      return log && v0 > 0 && v1 > 0 ? v0 * Math.pow(v1 / v0, u) : v0 + (v1 - v0) * u;
    }
  }
  return curve[curve.length - 1][1];
}

export function random(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const seedOf = (text) => { let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

// curves are read once every BLOCK samples, and gains go from one reading to the next in a line
const BLOCK = 64, TAU = 2 * Math.PI, TABLE = 4096;
const SINE = Float32Array.from({ length: TABLE + 1 }, (_, i) => Math.sin(TAU * i / TABLE));

/** How many partials an object of this kind has at this density (0 … 1). */
export const partialsOf = (kind, density) => {
  const d = Math.max(0, Math.min(1, density ?? 0.5));
  return kind === "complex" ? Math.round(12 + 84 * d) : kind === "dystonic" ? Math.round(3 + 21 * d) : Math.round(4 + 44 * d);
};

/**
 * One sound object: {id, dur (s), kind: pitched | dystonic | complex, hz, lo, hi, amp, density, grain: {rate, gap}}.
 * pitched: the harmonics of hz between lo and hi. dystonic: fixed, inharmonic places between lo and hi, the loudest
 * at hz. complex: many partials that wander, thickest round hz: noise, when dense.
 */
export function object(o, sr) {
  const n = Math.max(1, Math.round(o.dur * sr)), out = new Float32Array(n), rnd = random(seedOf(o.id) ^ 99);
  const K = partialsOf(o.kind, o.density);
  const place = [], phase = [], gain = new Float32Array(K), ws = new Float32Array(K), fs = new Float32Array(K);
  for (let k = 0; k < K; k++) { place.push((k + rnd()) / K); phase.push(rnd() * TABLE); }
  let grainPhase = 0, g0 = 1;
  const blocks = Math.ceil(n / BLOCK);
  // a pitched object with a wide spectrum has more harmonics than partials: the density takes one of every few
  let maxHi = 0; for (const p of o.hi) maxHi = Math.max(maxHi, p[1]);
  const root = o.kind === "pitched" ? Math.min(...o.hz.map((p) => p[1])) : 0;
  const every = root ? Math.max(1, Math.round(maxHi / root / K)) : 1;
  for (let b = 0; b < blocks; b++) {
    const i0 = b * BLOCK, len = Math.min(BLOCK, n - i0), x = (i0 + len) / n;
    const hz = at(o.hz, x, true), lo = at(o.lo, x, true), hi = Math.max(lo * 1.02, at(o.hi, x, true)), amp = at(o.amp, x);
    const span = Math.log(hi / lo), mid = Math.max(0, Math.min(1, Math.log(hz / lo) / span));
    let g1 = 1;
    if (o.grain) {
      grainPhase += at(o.grain.rate, x) * len / sr;
      const p = grainPhase % 1, gap = Math.max(0, Math.min(1, o.grain.gap ?? 0.5)), on = 1 - 0.85 * gap;
      g1 = p < on ? (1 - gap) + gap * Math.pow(Math.sin(Math.PI * p / on), 0.6) : 1 - gap;
    }
    let power = 0;
    for (let k = 0; k < K; k++) {
      let f, w;
      if (o.kind === "pitched") {
        const h = 1 + k * every;
        f = h * hz;
        // a harmonic comes in and goes out at the edges, not at once
        const edge = Math.min(1, Math.max(0, h - lo / hz + 0.5), Math.max(0, hi / hz - h + 0.5));
        w = edge / Math.sqrt(h);
      } else if (o.kind === "dystonic") {
        f = lo * Math.exp(span * place[k]);
        const d = (place[k] - mid) * span; w = Math.exp(-0.5 * d * d / 0.8) * (0.5 + 0.5 * Math.abs(Math.sin(k * 2.4)));
      } else {
        place[k] = Math.min(1, Math.max(0, place[k] + (rnd() - 0.5) * 0.08));
        f = lo * Math.exp(span * place[k]);
        const d = place[k] - mid; w = Math.exp(-0.5 * d * d / 0.09);
      }
      fs[k] = f; ws[k] = f < sr * 0.45 ? w : 0; power += ws[k] * ws[k];
    }
    // however many partials there are, :amp is how loud it is
    const loud = 0.24 * amp * (g0 + g1) / 2 / Math.sqrt(Math.max(0.3, power));
    for (let k = 0; k < K; k++) {
      const f = fs[k], to = ws[k] * loud, from = gain[k], inc = f * TABLE / sr;
      if (to < 1e-5 && from < 1e-5) { gain[k] = to; continue; }
      let ph = phase[k];
      for (let i = 0; i < len; i++) { out[i0 + i] += SINE[ph | 0] * (from + (to - from) * i / len); ph += inc; if (ph >= TABLE) ph -= TABLE; }
      phase[k] = ph; gain[k] = to;
    }
    g0 = g1;
  }
  // the edges closed in 5 ms, so that an object that begins loud does not click
  const fade = Math.min(n >> 1, Math.round(0.005 * sr));
  for (let i = 0; i < n; i++) out[i] *= Math.min(1, (i + 1) / fade, (n - i) / fade);
  return out;
}

/**
 * A note of the cello that stands in for the player: {id, t, dur, hz, gliss, sound} (seconds, Hz, cents), and over the
 * piece's time dyn, position and weight, curves [[t v] …] (0 … 1). Near the bridge it is brighter, with more weight
 * rougher. What it lasts is what its samples last: a plucked note rings a little longer than it is written.
 */
export function bowed(note, { dyn, position, weight }, sr) {
  const s = note.sound || {}, plucked = s.decay != null, rnd = random(seedOf(note.id));
  const dur = plucked ? Math.min(2.5, Math.max(note.dur, s.decay * 4)) : note.dur + 0.06, n = Math.round(dur * sr), out = new Float32Array(n);
  const K = 26, phase = new Float32Array(K).map(() => rnd() * TABLE), gain = new Float32Array(K);
  let sub = 0, low = 0, low2 = 0, jitter = 0;
  for (let b = 0; b * BLOCK < n; b++) {
    const from = b * BLOCK, len = Math.min(BLOCK, n - from), tt = from / sr, t = note.t + Math.min(tt, note.dur);
    // plucked or struck, the bow is not on the string
    const pos = plucked ? 0.4 : at(position, t), wt = plucked ? 0.4 : at(weight, t), loud = 0.03 + at(dyn, t);
    let env = plucked ? Math.exp(-tt / s.decay) : Math.min(1, tt / 0.09, Math.max(0, (dur - tt) / 0.09));
    if (s.tremolo) env *= 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * tt * s.tremolo));
    const rough = (s.noise || 0) * (0.5 + wt / 2) + Math.max(0, wt - 0.65) * 1.4;
    jitter += (rnd() - 0.5) * rough * 0.12; jitter *= 0.9;
    const f = note.hz * Math.pow(2, at(note.gliss || 0, note.dur ? tt / note.dur : 0) / 1200 + jitter + (plucked || s.partial != null ? 0 : 0.0012 * Math.sin(TAU * 5.2 * tt)));
    const slope = 2.1 - 1.5 * pos, upper = s.partial != null ? s.partial : 1;
    for (let k = 0; k < K; k++) {
      const h = k + 1, hf = f * h;
      let w = Math.pow(h, -slope) * (0.25 + Math.abs(Math.sin(Math.PI * h * (0.22 - 0.16 * pos))));
      if (k) w *= upper;                                       // a harmonic, or air: hardly more than the first
      if (s.noise >= 1) w *= 0.12;                             // more noise than string
      if (plucked) w *= Math.exp(-tt * h * 1.5);
      const to = hf < sr * 0.45 ? w * env * loud * 0.3 : 0, g = gain[k], inc = hf * TABLE / sr;
      let ph = phase[k];
      if (to > 1e-6 || g > 1e-6) for (let i = 0; i < len; i++) { out[from + i] += SINE[ph | 0] * (g + (to - g) * i / len); ph += inc; if (ph >= TABLE) ph -= TABLE; }
      phase[k] = ph; gain[k] = to;
    }
    const c = 0.06 + 0.3 * pos, click = s.click && tt < 0.012 ? s.click * loud * 0.35 : 0, nz = (rough * 0.5 + 0.012) * env * loud * 1.2;
    for (let i = 0; i < len; i++) {
      const r = rnd() * 2 - 1;
      low += c * (r - low); low2 += 0.02 * (low - low2);
      let v = (low - low2) * nz + r * click;
      if (s.sub) { sub += note.hz / 2 / sr * (1 + 0.1 * jitter); v += (sub % 1 - 0.5) * s.sub * env * loud * 0.18; }
      out[from + i] += v;
    }
  }
  return out;
}

/** What a note depends on, as text: the note, and each curve over its time. The same text, the same samples. */
export function dependsOn(note, curves) {
  const end = note.t + note.dur, plucked = note.sound && note.sound.decay != null;
  const over = (c) => [at(c, note.t), ...c.filter(([t]) => t > note.t && t < end), at(c, end)];
  return JSON.stringify([note, over(curves.dyn), plucked ? 0 : over(curves.position), plucked ? 0 : over(curves.weight)]);
}

/** Parts [{samples, t}] added into total seconds. */
export function mix(parts, sr, total) {
  const out = new Float32Array(Math.ceil(total * sr));
  for (const { samples, t } of parts) { const i0 = Math.round(t * sr); for (let i = 0; i < samples.length && i0 + i < out.length; i++) out[i0 + i] += samples[i]; }
  return out;
}

const SIZE = 2048;
const HANN = Float32Array.from({ length: SIZE }, (_, i) => 0.5 - 0.5 * Math.cos(TAU * i / SIZE));
const REV = Uint16Array.from({ length: SIZE }, (_, i) => { let r = 0; for (let b = 1, x = i; b < SIZE; b <<= 1) { r = (r << 1) | (x & 1); x >>= 1; } return r; });
const COS = Float32Array.from({ length: SIZE / 2 }, (_, i) => Math.cos(TAU * i / SIZE)), SIN = Float32Array.from({ length: SIZE / 2 }, (_, i) => -Math.sin(TAU * i / SIZE));
function fft(re, im) {
  for (let len = 2; len <= SIZE; len <<= 1) {
    const half = len >> 1, step = SIZE / len;
    for (let i = 0; i < SIZE; i += len) for (let j = 0, k = 0; j < half; j++, k += step) {
      const a = i + j, b = a + half, xr = re[b] * COS[k] - im[b] * SIN[k], xi = re[b] * SIN[k] + im[b] * COS[k];
      re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
    }
  }
}

/**
 * The spectrogram of samples as levels 0 … 255 (-70 dB … 0), cols × rows, row 0 the lowest, on a log axis from lo to
 * hi Hz. into, from, to: only those columns are made again, in the levels given.
 */
export function levels(samples, sr, { cols, rows, lo, hi }, into, from = 0, to = cols) {
  const out = into || new Uint8Array(cols * rows), re = new Float32Array(SIZE), im = new Float32Array(SIZE), db = new Float32Array(SIZE / 2);
  for (let c = Math.max(0, from); c < Math.min(cols, to); c++) {
    const mid = Math.round((c + 0.5) / cols * samples.length) - SIZE / 2;
    for (let i = 0; i < SIZE; i++) { const j = REV[i], s = samples[mid + j]; re[i] = s === undefined ? 0 : s * HANN[j]; }
    im.fill(0); fft(re, im);
    for (let k = 0; k < SIZE / 2; k++) db[k] = 10 * Math.log10((re[k] * re[k] + im[k] * im[k]) / (SIZE * SIZE / 16) + 1e-12);
    for (let r = 0; r < rows; r++) {
      const a = lo * Math.pow(hi / lo, r / rows) * SIZE / sr, b = lo * Math.pow(hi / lo, (r + 1) / rows) * SIZE / sr;
      let v = -120;
      if (b - a < 1) { const k = Math.floor((a + b) / 2), u = (a + b) / 2 - k; v = db[k] + ((db[k + 1] ?? -120) - db[k]) * u; }
      else for (let k = Math.ceil(a); k < b && k < SIZE / 2; k++) if (db[k] > v) v = db[k];
      out[c * rows + r] = Math.max(0, Math.min(255, Math.round((v + 70) / 70 * 255)));
    }
  }
  return out;
}

/** Levels painted in a canvas (one pixel each), in a colour [r g b]; how dark, by its opacity. */
export function paint(canvas, lv, cols, rows, [r, g, b]) {
  canvas.width = cols; canvas.height = rows;
  const ctx = canvas.getContext("2d"), img = ctx.createImageData(cols, rows);
  for (let c = 0; c < cols; c++) for (let k = 0; k < rows; k++) { const p = 4 * ((rows - 1 - k) * cols + c); img.data[p] = r; img.data[p + 1] = g; img.data[p + 2] = b; img.data[p + 3] = lv[c * rows + k]; }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

export default { at, object, bowed, dependsOn, mix, levels, paint, partialsOf, random };
