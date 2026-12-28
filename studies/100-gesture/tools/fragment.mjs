// SPDX-License-Identifier: MPL-2.0
// Study 100 · the piece played by the made-up pianist on recorded piano notes, with the electronics listening, as a WAV:
// to hear what each role does without a piano at hand. The electronics is not written: it is what listen.mjs plays.
//   node studies/100-gesture/tools/fragment.mjs <folder with v3/ v8/ v13/ (see measure.mjs)> <out.wav>
// Needs ffmpeg.
import { writeFileSync } from "node:fs";
import { piano } from "./piano.mjs";
import { ear } from "../kairotic/ear.mjs";
import { gestures } from "../kairotic/gesture.mjs";
import { performance } from "../kairotic/listen.mjs";
import { mix } from "../kairotic/electronics.mjs";
import { hands } from "../kairotic/standin.mjs";
import { rng } from "../../80-answer/kairotic/choose.mjs";
import { loadEdn } from "../../75-voice/kairotic/edn.mjs";

const [dir, file] = process.argv.slice(2), SR = 44100, note = piano(dir, SR), R = rng(11);
const [signs, roles, piece] = await Promise.all(["signs", "roles", "piece"].map((n) => loadEdn(new URL(`../kairotic/${n}.edn`, import.meta.url))));
const room = (x) => { for (let i = 0; i < x.length; i++) x[i] += (R() - 0.5) * 0.0012; return x; };
const takes = [];
for (const s of Object.keys(signs).filter((k) => signs[k].takes)) for (let i = 0; i < 6; i++) {
  const x = new Float32Array(SR * 11); for (const n of hands(s, R, { loud: (i + 0.5) / 6 })) note(x, { ...n, at: n.at + 0.1 });
  const G = gestures(); let g = null; for (const f of ear(SR).push(room(x))) for (const e of G.push(f)) if (e.kind === "ends") g ??= e.gesture;
  if (g) takes.push({ sign: s, gesture: g });
}
// what the pianist plays, written: [when, keys, how hard, held, seconds between one key and the next]
const span = (a, b) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => a + i * Math.sign(b - a)), white = (a, b) => span(a, b).filter((m) => [0, 2, 4, 5, 7, 9, 11].includes(m % 12));
const score = [
  [0.5, [62], 0.45, 5],
  [7.5, [31, 43, 53, 62, 69, 76], 0.5, 6], [14.5, [28, 42, 52, 61, 72, 81], 0.3, 6],
  [24.5, span(40, 51), 1, 0.8], [27, span(70, 80), 0.25, 1.2], [30, span(30, 42), 0.95, 0.6], [32, span(76, 86), 0.9, 0.5], [35.5, span(55, 63), 0.05, 1.6],
  [42, white(48, 90), 0.4, 0.08, 0.075], [48.5, white(60, 96), 0.75, 0.08, 0.05],
  [54, [84], 0.7, 0.1], [56, [50], 0.4, 0.1], [58.5, white(90, 60), 0.6, 0.06, 0.035], [61.5, [91], 0.2, 0.1],
  [68, span(34, 46), 0.9, 0.7], [71, [88], 0.5, 0.1], [73.2, white(52, 88), 0.8, 0.06, 0.045], [76.5, span(60, 70), 0.3, 1.5],
  [86, [50], 0.12, 8]];
const P = performance({ piece, signs, roles, takes, sr: SR, seed: 5 }), total = 103 * SR, x = new Float32Array(total), l = new Float32Array(total), r = new Float32Array(total);
for (const [at, keys, vel, held, step = 0] of score) keys.forEach((midi, i) => note(x, { at: at + i * step, midi, vel, held }));
room(x);
const t0 = Date.now();
for (let i = 0; i < total; i += 512) {
  const { events, grains } = P.push(x.subarray(i, i + 512));
  for (const g of grains) mix(l, r, P.recording, SR, { ...g, t: Math.max(g.t, (i + 512) / SR) });
  for (const e of events) if (e.kind !== "seems" && e.kind !== "begins") console.log(e.t.toFixed(2).padStart(7), e.kind.padEnd(10), e.to || e.sign || e.role || "", "·", e.why || "");
}
console.log(`${total / SR} s heard and played in ${(Date.now() - t0) / 1000} s`);
let peak = 0; for (let i = 0; i < total; i++) { l[i] += 0.8 * x[i]; r[i] += 0.8 * x[i]; peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i])); }
const b = Buffer.alloc(44 + total * 4), w = (s, o) => b.write(s, o, "ascii"), g = 0.89 / peak;
w("RIFF", 0); b.writeUInt32LE(36 + total * 4, 4); w("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); w("data", 36); b.writeUInt32LE(total * 4, 40);
for (let i = 0; i < total; i++) { b.writeInt16LE(Math.round(32767 * g * l[i]), 44 + 4 * i); b.writeInt16LE(Math.round(32767 * g * r[i]), 46 + 4 * i); }
writeFileSync(file, b);
// how loud each of the two is, every half second (dB)
if (process.env.LEVELS) for (let t = 0; t < 103; t += 0.5) { let a = 0, e = 0; for (let i = t * SR; i < (t + 0.5) * SR; i++) { a += (0.8 * x[i]) ** 2; e += ((l[i] - 0.8 * x[i]) ** 2 + (r[i] - 0.8 * x[i]) ** 2) / 2; } const d = (v) => (10 * Math.log10(v / SR * 2 + 1e-9)).toFixed(0); console.log(t, d(a), d(e)); }
