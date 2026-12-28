// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 100 · gesture: the takes, kept. A take is the sound itself, with the sign it was played for: what is
// measured of it is measured again whenever it is read, so a better ear, or a later study of how the player interprets, can
// start from the same takes. A performance can be kept too: its sound and its record (what the player did, what the electronics did, when and
// why). They stay in this browser (IndexedDB) until the player downloads them; nothing is sent anywhere.
import { ear } from "./ear.mjs";
import { gestures } from "./gesture.mjs";

const pcm = (x) => Int16Array.from(x, (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767));
const sound = (x) => Float32Array.from(x, (v) => v / 32767);
const BEFORE = 0.25, AFTER = 0.2;

/** The gesture a take holds (its longest), heard again from its sound. */
export function read(take) {
  const G = gestures({ quiet: take.quiet }), out = [], x = sound(take.pcm), more = new Float32Array(x.length + Math.round(take.sr * 0.3));
  more.set(x);
  for (const f of ear(take.sr).push(more)) for (const e of G.push(f)) if (e.kind === "ends") out.push(e.gesture);
  const gesture = out.sort((a, b) => (b.end - b.t) - (a.end - a.t))[0];
  return gesture ? { ...take, gesture } : null;
}
/** A take of a sign, from what was recorded around a gesture. */
export function take(sign, gesture, recording, sr, quiet, at = Date.now()) {
  const a = Math.max(0, Math.round((gesture.t - BEFORE) * sr)), b = Math.min(recording.length, Math.round((gesture.end + AFTER) * sr));
  return read({ sign, at, sr, quiet, pcm: pcm(recording.subarray(a, b)) });
}
export const samples = (t) => sound(t.pcm);

/** Ears outside a performance: push(samples) → {frames, gestures (those that ended), room (once, after a second: what is quiet in this
 *  room, 12 dB over what it hears)}. It keeps the sound, from which takes are cut. */
export function ears(sr, quiet) {
  const E = ear(sr), G = gestures({ quiet }), first = []; let rec = new Float32Array(sr * 120), n = 0;
  return {
    push(x) {
      if (n + x.length > rec.length) { const more = new Float32Array(rec.length * 2); more.set(rec); rec = more; }
      rec.set(x, n); n += x.length;
      const frames = E.push(x), out = []; let room = null;
      for (const f of frames) {
        for (const e of G.push(f)) if (e.kind === "ends") out.push(e.gesture);
        if (f.t > 0.3 && first.length < 80) { first.push(f.db); if (first.length === 80) room = Math.round(Math.max(-65, Math.min(-35, first.sort((a, b) => a - b)[40] + 12))); }
      }
      return { frames, gestures: out, room };
    },
    quiet(v) { G.quiet = v; },
    get recording() { return rec.subarray(0, n); },
  };
}

// ── a file ──
const to64 = (x) => { const b = new Uint8Array(x.buffer, x.byteOffset, x.byteLength); let s = ""; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
const from64 = (s) => { const b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); return new Int16Array(b.buffer); };
const bare = ({ gesture, pcm: p, ...x }) => ({ ...x, pcm: to64(p) });
/** Takes and performances as text (JSON; the sound, 16 bits, in base 64). */
export const write = (takes, performances = []) => JSON.stringify({ kairotic: "gesture-takes", version: 1, takes: takes.map(bare), performances: performances.map(bare) });
export function parse(text) {
  const d = JSON.parse(text);
  if (d.kairotic !== "gesture-takes") throw new Error("this file holds no takes");
  return { takes: d.takes.map((t) => read({ ...t, pcm: from64(t.pcm) })).filter(Boolean), performances: (d.performances || []).map((p) => ({ ...p, pcm: from64(p.pcm) })) };
}
export const kept = (record, recording, sr, quiet, at = Date.now()) => ({ at, sr, quiet, record, pcm: pcm(recording) });

// ── this browser ──
const DB = "kairotic-study-100";
const open = () => new Promise((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore("all"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const run = async (mode, f) => { const db = await open(); try { return await new Promise((ok, no) => { const tx = db.transaction("all", mode), r = f(tx.objectStore("all")); tx.oncomplete = () => ok(r.result); tx.onerror = () => no(tx.error); }); } finally { db.close(); } };
export const save = (takes, performances) => run("readwrite", (s) => s.put({ takes: takes.map(({ gesture, ...t }) => t), performances }, "takes"));
export async function load() { const d = await run("readonly", (s) => s.get("takes")); return d ? { takes: d.takes.map(read).filter(Boolean), performances: d.performances || [] } : { takes: [], performances: [] }; }
