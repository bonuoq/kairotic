// SPDX-License-Identifier: MPL-2.0
// Kairotic · variants (the native part of app/page/32-variants.cljs, discussion #650, Study 87)
// The variants of a control of a faust~ are its sound at several values, rendered offline from the code already
// compiled. Drawing a render walks its samples, so it lives here, in JavaScript, not in the page's interpreted
// ClojureScript.
//
//   wavePath(y, W, H, cols)  → an SVG path: y drawn in `cols` columns, each from its lowest to its highest sample
//   specPath(y, W, H, sr)    → an SVG path: the spectrum of a window from the middle of y, 30 Hz … 16 kHz on a log
//                              axis, 0 dB at the top and −90 at the bottom

export function wavePath(y, W = 160, H = 26, cols = 80) {
  const step = y.length / cols, cs = [];
  let peak = 1e-6;
  for (let c = 0; c < cols; c++) {
    let lo = 0, hi = 0;
    for (let i = Math.floor(c * step); i < Math.floor((c + 1) * step); i++) { const v = y[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
    cs.push([lo, hi]);
    peak = Math.max(peak, -lo, hi);
  }
  return cs.map(([lo, hi], c) => `M${(c * W / cols).toFixed(1)},${(H / 2 - hi / peak * H * 0.45).toFixed(1)}V${(H / 2 - lo / peak * H * 0.45).toFixed(1)}`).join("");
}

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let j = 0; j < len / 2; j++) {
        const h = i + j + len / 2, vr = re[h] * cr - im[h] * ci, vi = re[h] * ci + im[h] * cr;
        re[h] = re[i + j] - vr; im[h] = im[i + j] - vi;
        re[i + j] += vr; im[i + j] += vi;
        [cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr];
      }
    }
  }
}

export function specPath(y, W = 160, H = 26, sr = 44100, n = 2048) {
  const re = new Float64Array(n), im = new Float64Array(n), from = Math.max(0, Math.floor(y.length / 2 - n / 2));
  for (let i = 0; i < n; i++) re[i] = (y[from + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1)));
  fft(re, im);
  const lo = Math.log(30), hi = Math.log(16000), pts = [];
  for (let x = 0; x <= W; x += 2) {
    const f = Math.exp(lo + (hi - lo) * x / W), bin = Math.min(n / 2 - 1, Math.round(f / (sr / 2) * (n / 2)));
    const db = 20 * Math.log10(Math.hypot(re[bin], im[bin]) / (n / 4) + 1e-9);
    pts.push(`${x},${Math.min(H, Math.max(0, -db / 90 * H)).toFixed(1)}`);
  }
  return "M" + pts.join("L");
}

export default { wavePath, specPath };
