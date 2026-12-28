// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 100 · gesture: a stand-in for the pianist, to try the page without a piano and to test it: made-up hands
// (which keys, when, how hard and for how long) and a small piano of decaying partials. It does not claim to sound like
// one, nor to play like anybody.

/** The keys of a sign's gesture: [{at (s) midi vel (0…1) held (s)}]. R is a random (0…1); loud, if given, how hard. */
export function hands(sign, R, { loud } = {}) {
  const u = (a, b) => a + (b - a) * R(), n = (a, b) => Math.floor(u(a, b + 1)), vel = loud ?? R(), v = () => Math.min(1, Math.max(0, vel + u(-0.1, 0.1)));
  switch (sign) {
    case "long": return [{ at: 0, midi: n(30, 92), vel: v(), held: u(1.8, 7) }];
    case "short": return [{ at: 0, midi: n(28, 96), vel: v(), held: u(0.05, 0.16) }];
    case "cluster": { const lo = n(26, 84), k = n(5, 13), held = u(0.15, 3); return Array.from({ length: k }, (_, i) => ({ at: u(0, 0.03), midi: lo + i, vel: v(), held })); }
    case "glissando": {
      const k = n(12, 30), up = R() < 0.5, d = u(0.4, 1.8), lo = 12 * Math.floor(n(28, 60) / 12) + 12, white = [0, 2, 4, 5, 7, 9, 11];
      const keys = Array.from({ length: k }, (_, i) => lo + 12 * Math.floor(i / 7) + white[i % 7]).filter((m) => m <= 105); if (!up) keys.reverse();
      return keys.map((midi, i) => ({ at: d * i / keys.length + u(0, 0.008), midi, vel: v(), held: u(0.04, 0.1) }));
    }
    case "resonance": { let m = n(24, 44); return Array.from({ length: n(4, 7) }, () => { const x = { at: u(0, 0.06), midi: Math.min(m, 100), vel: v(), held: 9 }; m += n(4, 13); return x; }); }
    default: return [];
  }
}

/** A note of the small piano added to samples, from `at` seconds: partials a little sharp, the high ones dying first, brighter
 *  when it is struck harder, damped when it is let go. */
export function strike(out, sr, { at, midi, vel, held }) {
  const f0 = 440 * 2 ** ((midi - 69) / 12), i0 = Math.round(at * sr), life = Math.min(9, 7 * 2 ** ((48 - midi) / 24)), end = Math.min(out.length - i0, Math.round((held + 0.4) * sr));
  const cut = Math.round(held * sr), amp = 0.03 + 0.22 * vel ** 1.6;
  for (let k = 1; k <= 14; k++) {
    const f = f0 * k * Math.sqrt(1 + 0.0003 * k * k); if (f > 9000 || f > sr / 2.2) break;
    const w = 2 * Math.PI * f / sr, c = 2 * Math.cos(w), fade = Math.exp(-(0.6 + 0.35 * k) / (life * sr)), off = Math.exp(-1 / (0.06 * sr));
    let e = amp * Math.exp(-k * (0.75 - 0.5 * vel)) * (k % 7 ? 1 : 0.4) * 1.8, a = Math.sin(-w), b = Math.sin(-2 * w);
    for (let i = 0; i < end; i++) { const s = c * a - b; b = a; a = s; if (i > cut) e *= off; e *= fade; out[i0 + i] += s * e * Math.min(1, i / 60); }
  }
}

/** A gesture of a sign as samples, `seconds` long (as long as it needs, if not given). */
export function gestureOf(sign, sr, R, opts = {}) {
  const notes = opts.notes || hands(sign, R, opts), seconds = opts.seconds ?? Math.max(0.6, ...notes.map((x) => x.at + x.held)) + 0.5;
  const out = new Float32Array(Math.round(seconds * sr));
  for (const x of notes) strike(out, sr, x);
  return out;
}
