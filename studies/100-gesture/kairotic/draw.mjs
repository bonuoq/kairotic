// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 100 · gesture: what is drawn many times a second, as SVG text: the last seconds heard and played, and a take's
// thumbnail. Loops over frames, so they are here and not in the page's ClojureScript.
const r1 = (x) => Math.round(x * 10) / 10;
const level = (db) => Math.max(0, Math.min(1, (db + 60) / 60));

/** A stroke as thick as the sound is loud, at the height it has: "M … Z". */
function ribbon(frames, x, y, thick) {
  const top = [], low = [];
  for (const f of frames) { if (!f.height) continue; const w = Math.max(0.4, thick * level(f.db) ** 1.6), px = r1(x(f.t)), py = y(f.height); top.push(`${px} ${r1(py - w)}`); low.push(`${px} ${r1(py + w)}`); }
  return top.length > 1 ? `M${top.join("L")}L${low.reverse().join("L")}Z` : "";
}
const every = (fs, n) => (n <= 1 ? fs : fs.filter((_, i) => i % n === 0));

/** A take drawn small, w × h. */
export function thumb(gesture, w, h) {
  const fs = every(gesture.frames, Math.ceil(gesture.frames.length / 60)), t0 = gesture.t, len = Math.max(0.6, gesture.end - gesture.t);
  return ribbon(fs, (t) => (t - t0) / len * (w - 4) + 2, (m) => h - (m - 21) / 87 * h, h / 4);
}

/**
 * The last `span` seconds up to t: {player (path), grains (circles), names [{x sign}]}, in a w × 2h picture: the player above,
 * the electronics below, each from the lowest key to the highest.
 */
export function trace({ frames, grains, quiet, t, span, w, h }) {
  const x = (s) => (s - (t - span)) / span * w, y0 = (m) => h - (Math.max(21, Math.min(108, m)) - 21) / 87 * h;
  const seen = frames.filter((f) => f.t > t - span), step = Math.max(1, Math.floor(seen.length / 600)), runs = [];
  let run = null;
  for (const f of every(seen, step)) { if (f.db > quiet) { (run ||= []).push(f); } else if (run) { runs.push(run); run = null; } }
  if (run) runs.push(run);
  const player = runs.map((r) => ribbon(r, x, y0, h / 7)).join("");
  const dots = []; for (let i = grains.length - 1; i >= 0 && dots.length < 700; i--) { const g = grains[i]; if (g.t < t - span) break; dots.push(`<circle cx="${r1(x(g.t))}" cy="${r1(h + y0(g.height))}" r="${r1(1 + 9 * g.gain)}"/>`); }
  return { player, grains: dots.join("") };
}
