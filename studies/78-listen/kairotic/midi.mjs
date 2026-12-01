// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 78 · a standard MIDI file (format 0 or 1) → notes {t, dur, midi, vel}, in seconds, with its tempo
// changes; the sustain pedal (controller 64) held keeps a note sounding until it is lifted, as a piano does — which is
// what a microphone would hear, and what Basic Pitch transcribes. (After tests/quantize-corpus/fetch-asap.mjs's reader.)

export function readMidi(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let p = 0;
  const u32 = () => { const x = (b[p] << 24 >>> 0) + (b[p + 1] << 16) + (b[p + 2] << 8) + b[p + 3]; p += 4; return x; };
  const u16 = () => { const x = (b[p] << 8) | b[p + 1]; p += 2; return x; };
  const vlq = () => { let x = 0, c; do { c = b[p++]; x = (x << 7) | (c & 0x7f); } while (c & 0x80); return x; };
  const tag = (at) => String.fromCharCode(b[at], b[at + 1], b[at + 2], b[at + 3]);
  if (tag(0) !== "MThd") throw new Error("not a MIDI file");
  p = 4; const hl = u32(); u16(); const ntr = u16(); const div = u16(); p = 8 + hl;
  if (div & 0x8000) throw new Error("a MIDI file in SMPTE time");
  const ev = [];                                   // [tick, kind, a, b, channel]
  for (let tr = 0; tr < ntr && p < b.length; tr++) {
    if (tag(p) !== "MTrk") break;
    p += 4; const len = u32(), end = p + len; let tick = 0, status = 0;
    while (p < end) {
      tick += vlq();
      let s = b[p];
      if (s & 0x80) { status = s; p++; } else s = status;
      if (s === 0xff) { const type = b[p++], l = vlq(); if (type === 0x51) ev.push([tick, "tempo", (b[p] << 16) | (b[p + 1] << 8) | b[p + 2]]); p += l; }
      else if (s === 0xf0 || s === 0xf7) p += vlq();
      else {
        const hi = s & 0xf0, ch = s & 0x0f;
        if (hi === 0x90 || hi === 0x80) { const k = b[p++], v = b[p++]; ev.push([tick, hi === 0x90 && v > 0 ? "on" : "off", k, v, ch]); }
        else if (hi === 0xb0) { const c = b[p++], v = b[p++]; if (c === 64) ev.push([tick, "pedal", v >= 64, 0, ch]); }
        else if (hi === 0xc0 || hi === 0xd0) p += 1; else p += 2;
      }
    }
    p = end;
  }
  const order = { tempo: 0, off: 1, pedal: 2, on: 3 };
  ev.sort((x, y) => x[0] - y[0] || order[x[1]] - order[y[1]]);
  let us = 500000, lastTick = 0, sec = 0;
  const open = new Map(), held = new Map(), down = new Set(), notes = [];
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const finish = (n, at) => { n.dur = r3(at - n.t); notes.push(n); };
  for (const e of ev) {
    sec += (e[0] - lastTick) * us / div / 1e6; lastTick = e[0];
    if (e[1] === "tempo") { us = e[2]; continue; }
    const ch = e[4];
    if (e[1] === "pedal") {
      if (e[2]) down.add(ch);
      else { down.delete(ch); for (const [k, ns] of held) if (Math.floor(k / 128) === ch) { ns.forEach((n) => finish(n, sec)); held.delete(k); } }
      continue;
    }
    const k = ch * 128 + e[2];
    if (e[1] === "on") {
      // the same key struck again while it still sounds under the pedal: the old note ends there
      if (held.has(k)) { held.get(k).forEach((n) => finish(n, sec)); held.delete(k); }
      (open.get(k) || open.set(k, []).get(k)).push({ t: r3(sec), dur: 0, midi: e[2], vel: e[3] });
    } else {
      const st = open.get(k); if (!st || !st.length) continue;
      const n = st.shift();
      if (down.has(ch)) (held.get(k) || held.set(k, []).get(k)).push(n); else finish(n, sec);
    }
  }
  for (const ns of [...open.values(), ...held.values()]) ns.forEach((n) => finish(n, sec));
  return notes.sort((x, y) => x.t - y.t || x.midi - y.midi);
}
