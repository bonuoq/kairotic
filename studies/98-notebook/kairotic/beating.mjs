// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 98 · notebook: what the notebook of beats calculates, and the two figures it draws. Pure: no sound, no page.
//
//   a tone       partials at f·kˢ (k = 1…n; s, how much they are stretched: 1 is the harmonic series), each FALL times as
//                loud as the one before: as the notebook's faust~ makes them
//   roughness    how rough two tones are together: the sum over every pair of partials of Plomp and Levelt's curve (1965), as
//                W. A. Sethares fits it ("Local consonance and the relationship between timbre and scale", JASA 94, 1993):
//                a model of listeners' averages, not of the one who listens
//   valleys      the intervals where the roughness is least among their neighbours: where a timbre rests
//   seven        seven tones that leave one frequency, at equal distances that grow and shrink again: after the way the
//                groups of Jung Hee Choi's Tonecycle move (jungheechoi.com), with other frequencies and times
export const FALL = 0.7, TOP = 1300;
export const cents = (r) => 1200 * Math.log2(r), ratio = (c) => 2 ** (c / 1200);

export const partials = ({ partials: n = 1, stretch = 1 } = {}) => Array.from({ length: n }, (_, i) => ({ at: (i + 1) ** stretch, amp: FALL ** i }));
/** Two sines together: 0 at the same frequency, most at about a quarter of a critical band, 0 again far apart. */
export function pair(f1, f2, a1 = 1, a2 = 1) {
  const x = (0.24 / (0.0207 * Math.min(f1, f2) + 18.96)) * Math.abs(f2 - f1);
  return Math.min(a1, a2) * 5 * (Math.exp(-3.51 * x) - Math.exp(-5.75 * x));
}
/** Two tones of that timbre, at freq and at freq·r: what the partials of one do with those of the other. */
export function roughness(freq, r, timbre) {
  const ps = partials(timbre);
  let sum = 0;
  for (const p of ps) for (const q of ps) sum += pair(freq * p.at, freq * r * q.at, p.amp, q.amp);
  return sum;
}
/** From the unison to TOP cents, one value a cent. */
export const curve = (freq, timbre) => Array.from({ length: TOP + 1 }, (_, c) => roughness(freq, ratio(c), timbre));
/** The valleys of a curve, in cents, the unison among them; one that is hardly a dent is not one. */
export function valleys(ys) {
  const out = [0], most = Math.max(...ys);
  for (let c = 1; c < ys.length - 1; c++) if (ys[c] < ys[c - 1] && ys[c] <= ys[c + 1]) {
    let l = c, r = c;
    while (l > 0 && ys[l - 1] >= ys[l]) l--;
    while (r < ys.length - 1 && ys[r + 1] >= ys[r]) r++;
    if (Math.min(ys[l], ys[r]) - ys[c] > 0.01 * most) out.push(c);
  }
  return out;
}
const RATIOS = [[1, 1], [6, 5], [5, 4], [4, 3], [3, 2], [5, 3], [2, 1]];
/** The simple ratio a cent or two from an interval, "3/2", or null. */
export const named = (c) => { const x = RATIOS.find(([a, b]) => Math.abs(cents(a / b) - c) < 2); return x ? x.join("/") : null; };
/** A scale in semitones, as a pbind's :scale takes it: the valleys, or the nearest keys of a piano. */
export const scale = (vs, { piano = false } = {}) => "[" + [...new Set(vs.map((c) => (piano ? Math.round(c / 100) : Math.round(c) / 100)))].join(" ") + "]";
/** How many times a second it beats: the distance in Hz between the partials that nearly meet at that interval (3/2: the
 *  3rd of one and the 2nd of the other). */
export const beats = (freq, r, [a, b] = [1, 1]) => Math.abs(b * freq * r - a * freq);

/** Seven tones, `rise` seconds going apart and as many coming back: the Hz between two neighbours at second t. */
export const distance = (t, { rise, apart }) => { const p = (t / (2 * rise)) % 1; return apart * (1 - Math.abs(2 * p - 1)); };
/** The turns two neighbours have gained on each other at second t: a pulse of the seven for each whole one. */
export function turns(t, { rise, apart }) {
  const whole = Math.floor(t / (2 * rise)), x = t - whole * 2 * rise, up = Math.min(x, rise), down = Math.max(0, x - rise);
  return apart * (whole * rise + (up * up) / (2 * rise) + down - (down * down) / (2 * rise));
}
/** How loud the seven are together at second t, 1 when all of them meet. */
export const swell = (t, seven) => { const x = Math.PI * turns(t, seven), s = Math.sin(x); return Math.abs(s) < 1e-6 ? 1 : Math.abs(Math.sin(7 * x) / (7 * s)); };

// ── the figures: SVG as text, in the page's colours ──
const W = 660, H = 190, L = 12, R = 12, FOOT = 34;
const path = (pts) => "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
export const xOf = (c) => L + ((W - L - R) * c) / TOP;
export const centsAt = (x) => Math.min(TOP, Math.max(0, ((x - L) / (W - L - R)) * TOP));
/** The roughness of every interval, its valleys to be pressed, and where the two tones are now (the second below the first: the same interval). */
export function drawRoughness({ freq, r, partials: n, stretch }, { label, valley }) {
  const ys = curve(freq, { partials: n, stretch }), vs = valleys(ys), most = Math.max(...ys, 1e-9), base = H - FOOT, y = (v) => base - (v / most) * (base - 14), here = Math.abs(cents(r));
  return `<svg viewBox="0 0 ${W} ${H}" data-curve role="img" aria-label="${label}">`
    + Array.from({ length: 14 }, (_, i) => `<line class="key-mark" x1="${xOf(i * 100)}" x2="${xOf(i * 100)}" y1="${base}" y2="${base + 5}"/>`).join("")
    + `<path class="curve" d="${path(ys.map((v, c) => [xOf(c), y(v)]).filter((_, c) => c % 2 === 0))}"/>`
    + vs.map((c) => `<g class="valley" data-valley="${c}" role="button" tabindex="0" aria-label="${valley} ${c}"><rect x="${xOf(c) - 16}" y="${Math.min(y(ys[c]), base) - 14}" width="32" height="${H - Math.min(y(ys[c]), base) + 14}"/><circle cx="${xOf(c)}" cy="${y(ys[c])}" r="5"/><text x="${Math.max(xOf(c), 18)}" y="${H - 10}">${named(c) ?? c}</text></g>`).join("")
    + (here <= TOP ? `<line class="here" x1="${xOf(here)}" x2="${xOf(here)}" y1="6" y2="${base}"/><circle class="here" cx="${xOf(here)}" cy="${y(ys[Math.round(here)])}" r="6"/>` : "") + "</svg>";
}
/** The seven over their whole way, apart and back, and where they are (t, seconds; null: not sounding). */
export function drawSeven(seven, t, { label }) {
  const T = 2 * seven.rise, base = H - FOOT, x = (s) => L + ((W - L - R) * s) / T, at = t === null ? null : t % T, n = W - L - R;
  // a column a pixel, from the softest to the loudest in it: sixteen minutes hold more pulses than there are pixels
  const each = Math.max(6, Math.ceil((T * seven.apart * 8) / n)), pts = [];
  for (let c = 0; c < n; c++) {
    const vs = Array.from({ length: each }, (_, i) => swell(((c + i / each) * T) / n, seven)), lo = Math.min(...vs), hi = Math.max(...vs);
    for (const v of vs.indexOf(lo) < vs.indexOf(hi) ? [lo, hi] : [hi, lo]) pts.push([L + c, base - v * (base - 14)]);
  }
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><path class="curve" d="${path(pts)}"/>`
    + [0, 0.5, 1].map((k) => `<text x="${[L + 12, W / 2, W - R - 20][k * 2]}" y="${H - 10}">${Math.round(k * T)} s</text>`).join("")
    + (at === null ? "" : `<line class="here" x1="${x(at)}" x2="${x(at)}" y1="6" y2="${base}"/>`) + "</svg>";
}
