// SPDX-License-Identifier: MPL-2.0
// Study 100 · recorded piano notes for the tools (not in the repository): the Salamander piano at three strengths, from npm's
// @audio-samples/piano-velocity3, 8 and 13, unpacked in v3/, v8/ and v13/.
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";

const PC = { C: 0, "D#": 3, "F#": 6, A: 9 };
/** → note(out, {at midi vel held}): adds a note to samples; the pedal is not simulated, a long :held is. */
export function piano(dir, sr) {
  const bank = [3, 8, 13].map((v) => {
    const out = new Map();
    for (const f of readdirSync(`${dir}/v${v}/package/audio`)) {
      const m = f.match(/^([A-G]#?)(\d)v/); if (!m) continue;
      const b = execFileSync("ffmpeg", ["-v", "error", "-i", `${dir}/v${v}/package/audio/${f}`, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-t", "9", "-"], { maxBuffer: 1 << 28 });
      out.set(12 * (+m[2] + 1) + PC[m[1]], new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)));
    }
    return out;
  });
  return (out, { at, midi, vel, held }) => {
    const set = bank[vel < 0.33 ? 0 : vel < 0.7 ? 1 : 2]; let key = 21; for (const k of set.keys()) if (Math.abs(k - midi) < Math.abs(key - midi)) key = k;
    const s = set.get(key), r = 2 ** ((midi - key) / 12), g = 0.5 + vel, i0 = Math.round(at * sr);
    for (let i = 0; i0 + i < out.length; i++) {
      const p = i * r, k = Math.floor(p); if (k + 1 >= s.length) break;
      const late = i / sr - held, env = late > 0 ? Math.exp(-late / 0.07) : 1; if (env < 1e-3) break;
      out[i0 + i] += g * env * (s[k] + (s[k + 1] - s[k]) * (p - k));
    }
  };
}
