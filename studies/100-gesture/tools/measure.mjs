// SPDX-License-Identifier: MPL-2.0
// Study 100 · how well are the signs told apart with few takes? Counted on gestures put together from recorded piano notes
// (@audio-samples/piano-velocity3, 8 and 13, the Salamander piano; not in the repository) by a made-up pianist: real
// piano sound, invented hands. It screens the ear and the traits; only a player's own takes answer the question.
//   node studies/100-gesture/tools/measure.mjs <folder with v3/ v8/ v13/, each an unpacked package> [how many pianists] [the first]
// Needs ffmpeg. The traits were chosen looking at pianists 0 to 3: count on others. Prints, for 1, 2, 3 and 6 takes of each sign, how many of 8 others are named right: at the end, and
// while they still sound.
import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ear } from "../kairotic/ear.mjs";
import { gestures, cut, known } from "../kairotic/gesture.mjs";
import { piano } from "./piano.mjs";
import { hands } from "../kairotic/standin.mjs";
import { rng } from "../../80-answer/kairotic/choose.mjs";
import { loadEdn } from "../../75-voice/kairotic/edn.mjs";

const [dir, many = "8", first = "4", only] = process.argv.slice(2);
const SR = 44100;
const signs = await loadEdn(new URL("../kairotic/signs.edn", import.meta.url));
const note = only === undefined ? null : piano(dir, SR);
function play(sign, R) {
  const out = new Float32Array(Math.round(SR * 11));
  for (const x of hands(sign, R)) note(out, { ...x, at: x.at + 0.1 });
  for (let i = 0; i < out.length; i++) out[i] += (R() - 0.5) * 0.0016; // a quiet room: about -67 dB
  return ear(SR).push(out);
}
/** Frames → the gestures heard in them. */
function hear(frames) {
  const G = gestures({ quiet: -52 }), got = [];
  for (const f of frames) for (const x of G.push(f)) if (x.kind === "ends") got.push(x.gesture);
  if (G.now) got.push({ ...G.now, end: 11 });
  return got;
}
const ids = Object.keys(signs).filter((s) => signs[s].takes !== 0), T = [1, 2, 3, 6], AT = [0.2, 0.5, 1, 2, null];
const right = {}, table = {}; let split = 0, all = 0, given = 0;
// the frames of each pianist are made once, four at a time, and kept beside the notes
const kept = (p) => `${dir}/pianist-${p}.json`;
if (only !== undefined) {
  const R = rng(1000 + +only), rows = [];
  for (const s of ids) for (let i = 0; i < 14; i++) rows.push({ sign: s, i, frames: play(s, R).map((f) => Object.values(f).map((x) => Math.round(x * 1e4) / 1e4)) });
  writeFileSync(kept(only), JSON.stringify(rows)); process.exit(0);
}
const missing = Array.from({ length: +many }, (_, i) => +first + i).filter((p) => !existsSync(kept(p)));
await Promise.all([0, 1, 2, 3].map(async (w) => {
  for (const p of missing.filter((_, i) => i % 4 === w))
    await new Promise((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), dir, many, first, String(p)], { stdio: "inherit" }).on("close", ok));
}));
for (let p = +first; p < +first + +many; p++) {
  const teach = [], test = [];
  for (const { sign: s, i, frames } of JSON.parse(readFileSync(kept(p), "utf8"))) { const got = hear(frames.map(([t, db, flux, height, width, one]) => ({ t, db, flux, height, width, one }))); all++; if (got.length !== 1) split++; if (got[0]) (i < 6 ? teach : test).push({ sign: s, i, gesture: got[0] }); }
  given += test.length;
  for (const t of T) {
    const K = known(signs, teach.filter((k) => k.i < t));
    for (const k of test) for (const a of AT) {
      const r = a === null ? K.name(k.gesture) : K.name(cut(k.gesture, a), { soFar: a });
      if (r.sign === k.sign) right[t + "|" + a] = (right[t + "|" + a] || 0) + 1;
      if (t === 6 && a === null) { (table[k.sign] ||= {})[r.sign ?? "none"] = (table[k.sign][r.sign ?? "none"] || 0) + 1; }
    }
  }
}
console.log(`${many} made-up pianists, ${ids.length} signs, ${given} gestures named; ${split} of ${all} were not heard as one gesture`);
console.log("takes  " + AT.map((a) => (a === null ? "at its end" : `after ${a} s`).padStart(12)).join(""));
for (const t of T) console.log(String(t).padEnd(7) + AT.map((a) => (Math.round(1000 * (right[t + "|" + a] || 0) / given) / 10 + " %").padStart(12)).join(""));
console.log("with 6 takes, at its end:"); for (const s of ids) console.log("  " + s.padEnd(11), JSON.stringify(table[s]));
