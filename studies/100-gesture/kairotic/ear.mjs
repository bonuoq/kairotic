// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 100 · gesture: the ear. Samples in, a frame every 512 of them out: how loud it is, how much of it is
// new (an attack), and where the sound is — its height, its width and how many notes' worth of it there are — without
// naming a note. Hot loops over samples, so plain JS; pure, so the tests and the page hear the same.
//
//   db      the level of the last 1024 samples, in dB below full scale
//   flux    how much of the spectrum is new, 0 … 1: what is over the most it had, there or a bin beside it, in the 50 ms
//           before (after Böck and Widmer's SuperFlux). Against the frame before alone, the beats of a held cluster
//           look like attacks
//   height  the middle of the sound's power on the keyboard, as a MIDI number with decimals
//   width   how far from that middle its power is, in semitones
//   one     how much of it is a single note, 0 … 1: how well the sound repeats itself at one period (McLeod's measure)

export const HOP = 512, SIZE = 4096, SHORT = 2048, LEVEL = 1024;
const TAU = 2 * Math.PI;

function tables(n) {
  const rev = new Uint16Array(n), hann = new Float32Array(n), cos = new Float32Array(n / 2), sin = new Float32Array(n / 2);
  for (let i = 0; i < n; i++) { let r = 0; for (let b = 1, x = i; b < n; b <<= 1) { r = (r << 1) | (x & 1); x >>= 1; } rev[i] = r; hann[i] = 0.5 - 0.5 * Math.cos(TAU * i / n); }
  for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos(TAU * i / n); sin[i] = -Math.sin(TAU * i / n); }
  return { n, rev, hann, cos, sin, re: new Float32Array(n), im: new Float32Array(n) };
}
/** The power of each bin of the last n samples of buf (n the size of the tables), into out. */
function power(T, buf, out) {
  const { n, rev, hann, re, im } = T, from = buf.length - n;
  for (let i = 0; i < n; i++) { const j = rev[i]; re[i] = buf[from + j] * hann[j]; im[i] = 0; }
  fft(T);
  for (let k = 0; k < n / 2; k++) out[k] = re[k] * re[k] + im[k] * im[k];
  return out;
}
/** T.re and T.im, their entries already in bit-reversed order, transformed in place. */
function fft({ n, cos, sin, re, im }) {
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1, step = n / len;
    for (let i = 0; i < n; i += len) for (let j = 0, k = 0; j < half; j++, k += step) {
      const a = i + j, b = a + half, xr = re[b] * cos[k] - im[b] * sin[k], xi = re[b] * sin[k] + im[b] * cos[k];
      re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
    }
  }
}
/** How well the last SIZE samples repeat themselves at the best period there is (a sound that is one note does; several notes
 *  at once do not): their autocorrelation at half the rate, over that of the window, at its highest past its first
 *  valley. Periods up to 1/28 s. */
const N = SIZE / 2;
function repeater(sr) {
  const T = tables(SIZE), { rev, re, im } = T, win = tables(N).hann, x = new Float32Array(SIZE), self = new Float32Array(N);
  const r = (from) => {
    for (let i = 0; i < SIZE; i++) { re[i] = x[rev[i]]; im[i] = 0; }
    fft(T);
    for (let k = 0; k < SIZE; k++) x[k] = re[k] * re[k] + im[k] * im[k];
    for (let i = 0; i < SIZE; i++) { re[i] = x[rev[i]]; im[i] = 0; }
    fft(T);
    from.set(re.subarray(0, N));
  };
  x.set(win); r(self);
  const ac = new Float32Array(N), last = Math.min(N / 2, Math.round(sr / 2 / 28));
  return (buf) => {
    x.fill(0);
    for (let i = 0; i < N; i++) x[i] = win[i] * (buf[2 * i] + buf[2 * i + 1]) / 2;
    r(ac);
    if (ac[0] < 1e-9) return 0;
    const at = (l) => ac[l] / ac[0] / (self[l] / self[0]);
    let l = 1, best = 0;
    while (l < last && at(l) > 0) l++;
    for (; l < last; l++) {
      const b = at(l); if (b <= best) continue;
      const a = at(l - 1), c = at(l + 1);
      if (b >= a && b >= c) { const d = a - 2 * b + c; best = Math.max(best, d ? b - (a - c) ** 2 / (8 * d) : b); }
    }
    return Math.min(1, best);
  };
}

const LO = 21, HI = 108; // the keyboard, A0 … C8

/** An ear at a sample rate. push(block) takes samples, as many as there are, and answers with the frames they
 *  complete, [{t (seconds from its start) db flux height width one}]. */
export function ear(sr) {
  const long = tables(SIZE), short = tables(SHORT), buf = new Float32Array(SIZE);
  const P = new Float32Array(SIZE / 2), Q = new Float32Array(SHORT / 2);
  const before = [0, 1, 2, 3].map(() => new Float32Array(SHORT / 2)), one = repeater(sr);
  let waiting = new Float32Array(HOP), filled = 0, count = 0;
  const semi = new Float32Array(HI - LO + 1), midi = new Float32Array(SIZE / 2);
  for (let k = 1; k < SIZE / 2; k++) midi[k] = 69 + 12 * Math.log2(k * sr / SIZE / 440);
  const top = Math.min(SHORT / 2, Math.ceil(6000 * SHORT / sr));
  function frame() {
    buf.copyWithin(0, HOP); buf.set(waiting, SIZE - HOP);
    let sum = 0; for (let i = SIZE - LEVEL; i < SIZE; i++) sum += buf[i] * buf[i];
    const db = 10 * Math.log10(sum / LEVEL + 1e-12);
    power(short, buf, Q);
    const oldest = before[count % 4];
    let up = 0, all = 0;
    for (let k = 1; k < top; k++) {
      const v = Q[k] = Math.sqrt(Q[k]); let most = 0;
      for (const b of before) most = Math.max(most, b[k - 1], b[k], b[k + 1]);
      all += v; if (v > most) up += v - most;
    }
    oldest.set(Q);
    const flux = all > 1e-4 ? up / all : 0;
    power(long, buf, P);
    semi.fill(0);
    let tot = 0;
    for (let k = 1; k < SIZE / 2; k++) { const m = midi[k]; if (m < LO - 0.5) continue; const s = Math.round(m); if (s > HI) break; semi[s - LO] += P[k]; tot += P[k]; }
    let height = 0, width = 0;
    if (tot > 1e-6) {
      let mean = 0;
      for (let s = 0; s < semi.length; s++) mean += (s + LO) * semi[s];
      mean /= tot;
      let v = 0;
      for (let s = 0; s < semi.length; s++) v += (s + LO - mean) ** 2 * semi[s];
      height = mean; width = Math.sqrt(v / tot);
    }
    return { t: ++count * HOP / sr, db, flux, height, width, one: one(buf) };
  }
  return {
    push(block) {
      const out = [];
      for (let i = 0; i < block.length;) {
        const n = Math.min(HOP - filled, block.length - i);
        waiting.set(block.subarray(i, i + n), filled); filled += n; i += n;
        if (filled === HOP) { filled = 0; out.push(frame()); }
      }
      return out;
    },
  };
}
