// SPDX-License-Identifier: MPL-2.0
// Study 99 · the sound's tests: the electronics follow the curves that are drawn (where they are, how wide, how loud,
// their grains), the stand-in cello follows the bow, the same data gives the same samples. In Node: node kernel.mjs
import S from "../kairotic/sound.mjs";

export async function run() {
  const results = [], notes = [], is = (what, ok, why) => results.push([what + (ok || why === undefined ? "" : ` (${why})`), !!ok]);
  const sr = 22050, box = { cols: 40, rows: 120, lo: 25, hi: 9000 };
  const rms = (x, a = 0, b = 1) => { let e = 0, n = 0; for (let i = Math.floor(a * x.length); i < b * x.length; i++, n++) e += x[i] * x[i]; return Math.sqrt(e / n); };
  const hzOf = (r) => box.lo * Math.pow(box.hi / box.lo, (r + 0.5) / box.rows);
  // the middle of what sounds in a column, and its loudest place, in Hz
  const look = (lv, c) => { let w = 0, s = 0, best = 0; for (let r = 0; r < box.rows; r++) { const v = Math.pow(10, lv[c * box.rows + r] / 255 * 3.5); if (lv[c * box.rows + r] > 60) { w += v; s += v * Math.log(hzOf(r)); } if (lv[c * box.rows + r] > lv[c * box.rows + best]) best = r; } return { centre: Math.exp(s / w), top: hzOf(best) }; };
  const near = (a, b, k) => a / b < k && b / a < k;

  is("a curve is read between its points, held outside them", S.at([[0, 1], [1, 3]], 0.5) === 2 && S.at([[0.2, 5], [1, 6]], 0) === 5 && S.at([[0, 1], [0.5, 2]], 1) === 2 && S.at(7, 0.3) === 7);
  is("… between frequencies, by their ratio", Math.abs(S.at([[0, 100], [1, 400]], 0.5, true) - 200) < 1e-9);

  const noise = { id: "a", dur: 4, kind: "complex", density: 1, hz: [[0, 200], [1, 3200]], lo: [[0, 140], [1, 2200]], hi: [[0, 290], [1, 4600]], amp: [[0, 1], [1, 1]] };
  const a = S.object(noise, sr), la = S.levels(a, sr, box);
  is("the same object, the same samples", (() => { const b = S.object(noise, sr); return a.length === 4 * sr && a.every((v, i) => v === b[i]); })());
  is("a noise is where its line is drawn: at the start, in the middle, at the end",
     near(look(la, 1).centre, 215, 1.3) && near(look(la, 20).centre, 820, 1.3) && near(look(la, 38).centre, 3000, 1.3), [1, 20, 38].map((c) => look(la, c).centre.toFixed(0)).join(" "));
  const out = (lv, c, lo, hi) => { let n = 0; for (let r = 0; r < box.rows; r++) if (lv[c * box.rows + r] > 130 && (hzOf(r) < lo / 1.15 || hzOf(r) > hi * 1.15)) n++; return n; };
  is("… and nothing of it outside its edges", [5, 20, 35].every((c) => { const u = (c + 0.5) / 40; return out(la, c, S.at(noise.lo, u, true), S.at(noise.hi, u, true)) === 0; }));

  const quiet = S.object({ ...noise, amp: [[0, 0], [0.5, 1], [1, 0.25]] }, sr);
  is("its loudness follows :amp", rms(quiet, 0, 0.05) < 0.15 * rms(quiet, 0.48, 0.52) && near(rms(quiet, 0.97, 0.99) / rms(quiet, 0.48, 0.52), 0.27, 1.3));
  const kinds = ["pitched", "dystonic", "complex"].map((kind) => rms(S.object({ ...noise, kind, hz: [[0, 200], [1, 200]], lo: [[0, 150], [1, 150]], hi: [[0, 3000], [1, 3000]] }, sr), 0.2, 0.8));
  is("the three kinds, and any density, are as loud as one another", Math.max(...kinds) / Math.min(...kinds) < 1.3 &&
     near(rms(S.object({ ...noise, density: 0.1 }, sr), 0.2, 0.8), rms(a, 0.2, 0.8), 1.3), kinds.map((v) => v.toFixed(3)).join(" "));

  const low = S.object({ id: "c", dur: 3, kind: "pitched", density: 1, hz: [[0, 65.4]], lo: [[0, 300], [1, 300]], hi: [[0, 1000], [1, 1000]], amp: [[0, 1], [1, 1]] }, sr);
  const auto = (x, d) => { let s = 0, e = 0; for (let i = sr; i < sr + 8000; i++) { s += x[i] * x[i + d]; e += x[i] * x[i]; } return s / e; };
  is("a pitched one has the pitch of its line, though that partial is not in it", auto(low, Math.round(sr / 65.4)) > 0.9 && look(S.levels(low, sr, box), 20).top > 250);
  // no clicks as partials come in and go out: the biggest step between two samples hardly grows
  const sweep = S.object({ id: "w", dur: 6, kind: "pitched", density: 0.75, hz: [[0, 32.7]], lo: [[0, 190], [0.5, 120], [1, 330]], hi: [[0, 260], [0.55, 1250], [1, 380]], amp: [[0, 1], [1, 1]] }, sr);
  let step = 0; for (let i = 200; i < sweep.length - 200; i++) step = Math.max(step, Math.abs(sweep[i] - 2 * sweep[i - 1] + sweep[i - 2]));
  is("its spectrum opens and closes with no clicks", step < 0.15, step.toFixed(3));

  const grains = S.object({ ...noise, grain: { rate: [[0, 5], [1, 5]], gap: 1 } }, sr), hop = Math.round(sr / 100);
  let on = 0, was = false; for (let i = 0; i + hop <= grains.length; i += hop) { let m = 0; for (let j = 0; j < hop; j++) m = Math.max(m, Math.abs(grains[i + j])); const now = m > 0.02; if (now && !was) on++; was = now; }
  is("five grains a second are twenty in four seconds", on >= 19 && on <= 21, on);

  const half = [[0, 0.5]], curves = (o) => ({ dyn: half, position: half, weight: [[0, 0.3]], ...o });
  const n1 = { id: "n", t: 1, dur: 2, hz: 110, gliss: 0, sound: {} };
  const bright = (p) => look(S.levels(S.bowed(n1, curves({ position: [[0, p]] }), sr), sr, box), 20).centre;
  is("the cello is brighter near the bridge", bright(1) > 1.3 * bright(0), `${bright(0).toFixed(0)} → ${bright(1).toFixed(0)} Hz`);
  is("… louder with the dynamic, of this note's own time", rms(S.bowed(n1, curves({ dyn: [[0, 0.1], [1, 0.1], [3, 0.9]] }), sr), 0.8, 0.9) > 3 * rms(S.bowed(n1, curves({ dyn: [[0, 0.1], [1, 0.1], [3, 0.9]] }), sr), 0.05, 0.15));
  const flat = (x) => { const lv = S.levels(x, sr, box); let n = 0; for (let r = 0; r < box.rows; r++) if (lv[20 * box.rows + r] > 60) n++; return n; };
  is("… and rougher as the bow is crushed", flat(S.bowed(n1, curves({ weight: [[0, 1]] }), sr)) > 1.2 * flat(S.bowed(n1, curves(), sr)));
  const pizz = S.bowed({ ...n1, sound: { decay: 0.3, click: 1 } }, curves(), sr);
  is("a plucked note dies away", rms(pizz, 0.6, 1) < 0.1 * rms(pizz, 0, 0.2));
  is("a note says what it depends on: the bow under it, not elsewhere; a plucked one, not the bow",
     S.dependsOn(n1, curves()) !== S.dependsOn(n1, curves({ position: [[0, 0.5], [2, 0.6], [4, 0.5]] })) &&
     S.dependsOn(n1, curves()) === S.dependsOn(n1, curves({ position: [[0, 0.5], [5, 0.5], [6, 1]] })) &&
     S.dependsOn({ ...n1, sound: { decay: 1 } }, curves()) === S.dependsOn({ ...n1, sound: { decay: 1 } }, curves({ position: [[0, 1]] })));

  const m = S.mix([{ samples: a, t: 0.5 }, { samples: low, t: 1 }], sr, 5);
  is("a mix puts each part in its time", m.length === 5 * sr && m[Math.round(0.4 * sr)] === 0 && Math.abs(m[Math.round(1.2 * sr)] - a[Math.round(0.7 * sr)] - low[Math.round(0.2 * sr)]) < 1e-6);
  const whole = S.levels(m, sr, box), part = S.levels(m, sr, box, new Uint8Array(whole.length), 10, 20);
  is("the spectrogram made again only in some columns is the same there", part.slice(10 * box.rows, 20 * box.rows).every((v, i) => v === whole[10 * box.rows + i]) && part.slice(0, 10 * box.rows).every((v) => v === 0));

  const t0 = performance.now(); S.object({ ...noise, dur: 7 }, sr); const ms = performance.now() - t0;
  notes.push(`seven seconds of the densest noise made in ${ms.toFixed(0)} ms`);
  return { results, notes };
}

if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("kernel.mjs")) {
  const { results, notes } = await run(), bad = results.filter((r) => !r[1]);
  console.log(results.map(([w, ok]) => (ok ? "  ok   " : "  FAIL ") + w).join("\n") + "\n" + notes.map((s) => "  · " + s).join("\n") + `\n${results.length - bad.length} / ${results.length} passed`);
  if (bad.length) process.exit(1);
}
