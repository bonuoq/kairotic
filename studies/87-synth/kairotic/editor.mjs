// SPDX-License-Identifier: MPL-2.0
// Study 87 · synth · the kernel of the editor of a faust~ (discussions #115, #650): pure functions on its code and
// on its patch of Faust's own elements, with no page and no sound.
//
//   definitions(code)       → [{name, at, end}]: each definition of the code and where it is written
//   nameAt(code, pos)       → the name of the innermost definition around a position of the code (linked views)
//   control(box)            → {type, label, init, min, max, step}: the parameter a control box declares, or null
//   valueAt(ctl, f)         → the value at a fraction f of the control's range, on its step
//   fraction(ctl, v)        → where a value lies in the control's range, 0 … 1
//   probeGraph(graph, port) → the patch whose only output is what leaves that outlet (a probe on a wire)
//   soundKey(code)          → the code without its layout comment: what the sound depends on
//   spectrum(y, sr, n)      → [dB…] of a window of n samples from the middle of y (Hann, radix-2 FFT)
//   envelope(y, n)          → [[min, max]…]: y drawn in n columns
//   variants(ctl, n)        → n values spread over the control's range, on its step (a grid of variants)
//   grid(a, b, n, m)        → [[{[a.label]: va, [b.label]: vb}…]…]: the variants of two controls, a by row, b by column
//   setInit(code, label, v) → the code with that control's initial value written as v, or null if none declares it
//   noteValues(ctls, midi, on, sr) → the values a note sets: its pitch on a frequency, key or period control, its gate
//   keyNote(key, octave)    → the MIDI note a key of the computer's keyboard plays (a row of white and black keys)
import { lex } from "./parse.mjs";

// ── where each definition is written ──
// A definition is a name at the start of a statement (the code's start, after ; or {), with its parameters if it
// has any, then =; it ends at the ; that closes it at its own depth (a `with { … }` inside it does not end it).
export function definitions(code) {
  const { toks } = lex(code);
  const defs = [], open = [];
  let brace = 0, paren = 0, start = true;
  const isOp = (t, v) => t && t.t === "op" && t.v === v;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.t === "eof") break;
    if (start && t.t === "id" && paren === 0) {
      let j = i + 1;
      if (isOp(toks[j], "(")) {
        let d = 0;
        for (; j < toks.length; j++) {
          if (isOp(toks[j], "(")) d++;
          else if (isOp(toks[j], ")") && --d === 0) { j++; break; }
        }
      }
      if (isOp(toks[j], "=")) open.push({ name: t.v, at: t.at, brace });
    }
    start = false;
    if (t.t !== "op") continue;
    if (t.v === "(") paren++;
    else if (t.v === ")") paren--;
    else if (t.v === "{") { brace++; start = true; }
    else if (t.v === "}") brace--;
    else if (t.v === ";") {
      start = true;
      if (paren === 0 && open.length && open[open.length - 1].brace === brace) {
        const d = open.pop();
        defs.push({ name: d.name, at: d.at, end: t.end });
      }
    }
  }
  return defs.sort((a, b) => a.at - b.at);
}

export function definitionOf(code, name) {
  const ds = definitions(code).filter((d) => d.name === name);
  // the innermost one (a box's own definition, inside the `with` of process)
  return ds.sort((a, b) => (a.end - a.at) - (b.end - b.at))[0] || null;
}

export function nameAt(code, pos) {
  const ds = definitions(code).filter((d) => d.at <= pos && pos <= d.end);
  ds.sort((a, b) => (a.end - a.at) - (b.end - b.at));
  return ds.length ? ds[0].name : null;
}

export const fmtNum = (x) => (Number.isInteger(x) ? String(x) : String(+x.toPrecision(4)));

// ── controls: only what the code declares as a parameter is moved by hand ──
// A slider, an entry, a button or a checkbox box is drawn as the control it is, inside the patch. Moving it only
// sets its parameter on the sound that plays: nothing is compiled, nothing is written (the code keeps its init). Other
// numbers are not dragged: many are constants Faust needs at compile time (a filter's order, a delay's maximum),
// and compiling while dragging could reach values that stop the compiler.
const CONTROLS = new Set(["hslider", "vslider", "nentry", "button", "checkbox"]);
export function control(b) {
  if (!b || !CONTROLS.has(b.type)) return null;
  const [label, init = 0, min = 0, max = 1, step = 0] = b.args || [];
  if (b.type === "button" || b.type === "checkbox") return { type: b.type, label: String(label), init: 0, min: 0, max: 1, step: 1 };
  return { type: b.type, label: String(label), init: +init, min: +min, max: +max, step: +step > 0 ? +step : 0 };
}

export function valueAt(c, f) {
  let v = c.min + Math.max(0, Math.min(1, f)) * (c.max - c.min);
  if (c.step > 0) v = c.min + Math.round((v - c.min) / c.step) * c.step;
  return +Math.max(c.min, Math.min(c.max, v)).toPrecision(12);
}

export const fraction = (c, v) => (c.max > c.min ? Math.max(0, Math.min(1, (v - c.min) / (c.max - c.min))) : 0);

const clone = (g) => ({ boxes: g.boxes.map((b) => Object.assign({}, b, { args: (b.args || []).slice() })), wires: g.wires.map((w) => ({ from: w.from.slice(), to: w.to.slice() })) });

// ── a probe: what leaves one outlet, as the only output ──
export function probeGraph(graph, [id, k]) {
  const g = clone(graph);
  const outs = new Set(g.boxes.filter((b) => b.type === "out").map((b) => b.id));
  g.boxes = g.boxes.filter((b) => !outs.has(b.id));
  g.wires = g.wires.filter((w) => !outs.has(w.to[0]) && !outs.has(w.from[0]));
  const at = g.boxes.find((b) => b.id === id) || { x: 0, y: 0 };
  g.boxes.push({ id: "probe", type: "out", args: [1], name: "y1", x: at.x, y: at.y + 60 });
  g.wires.push({ from: [id, k], to: ["probe", 0] });
  return g;
}

// ── what the sound depends on ──
// The layout of the patch travels in the last comment of the code (so the code alone rebuilds the patch); moving
// a box changes that comment and nothing the compiler reads, so it must not make the sound again.
export function soundKey(code) {
  return code.split("\n").filter((l) => !l.startsWith("//@ layout")).join("\n").trimEnd();
}

// ── drawing a signal ──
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
        const ur = re[i + j], ui = im[i + j];
        const vr = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci, vi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr;
        re[i + j] = ur + vr; im[i + j] = ui + vi;
        re[i + j + len / 2] = ur - vr; im[i + j + len / 2] = ui - vi;
        [cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr];
      }
    }
  }
}

export function spectrum(y, n = 2048) {
  const re = new Float64Array(n), im = new Float64Array(n);
  const from = Math.max(0, Math.floor(y.length / 2 - n / 2));
  for (let i = 0; i < n; i++) re[i] = (y[from + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1)));
  fft(re, im);
  const out = new Array(n / 2);
  for (let i = 0; i < n / 2; i++) out[i] = 20 * Math.log10(Math.hypot(re[i], im[i]) / (n / 4) + 1e-9);
  return out;
}

export function envelope(y, n) {
  const out = [], step = y.length / n;
  for (let c = 0; c < n; c++) {
    let lo = 0, hi = 0;
    for (let i = Math.floor(c * step); i < Math.floor((c + 1) * step); i++) { if (y[i] < lo) lo = y[i]; if (y[i] > hi) hi = y[i]; }
    out.push([lo, hi]);
  }
  return out;
}

// ── what is possible: variants of a control ──
// A grid shows the sound at several values of a control before one is chosen (show what is possible). Each value
// is rendered offline from the code already compiled: a control is a parameter, so nothing is compiled again.
export function variants(c, n = 7) {
  if (!c || n < 1) return [];
  if (c.type === "button" || c.type === "checkbox") return [0, 1];
  const out = [];
  for (let i = 0; i < n; i++) { const v = valueAt(c, n === 1 ? 0.5 : i / (n - 1)); if (!out.includes(v)) out.push(v); }
  return out;
}
export function grid(a, b, n = 4, m = n) {
  return variants(a, n).map((va) => variants(b, m).map((vb) => ({ [a.label]: va, [b.label]: vb })));
}

// a control's initial value, written in the code: hslider("label", init, …), its label read without metadata ([unit:Hz])
const DECL = /\b(hslider|vslider|nentry)\s*\(\s*"([^"]*)"\s*,\s*/g;
const plain = (s) => s.replace(/\[[^\]]*\]/g, "").trim();
export function setInit(code, label, v) {
  DECL.lastIndex = 0;
  let m;
  while ((m = DECL.exec(code))) {
    if (plain(m[2]) !== label) continue;
    const at = m.index + m[0].length, num = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(code.slice(at));
    if (!num) return null;
    return code.slice(0, at) + fmtNum(v) + code.slice(at + num[0].length);
  }
  return null;
}

// ── the instrument plays it ──
// A note (a key, MIDI) sets what the code declares for a pitch: a frequency in Hz (freq, carrier), a key in MIDI
// numbers (pitch, key, note), or a delay as long as one period in samples (period, a string); and presses its gate.
const PITCH = [[/^(freq|frequency|hz|carrier|f0)$/i, (n) => 440 * 2 ** ((n - 69) / 12)],
               [/^(pitch|key|note|midi)$/i, (n) => n],
               [/^period$/i, (n, sr) => sr / (440 * 2 ** ((n - 69) / 12))]];
const GATE = /^(gate|hit|pluck|trig|trigger|note)$/i;
// (in a lab~ a control is named after its box, "voice/freq": its own label is what follows the last /)
const own = (label) => String(label).split("/").pop();
export function noteValues(ctls, midi, on = true, sr = 44100) {
  const out = {};
  const pitch = ctls.find((c) => c.type !== "button" && c.type !== "checkbox" && PITCH.some(([re]) => re.test(own(c.label))));
  if (pitch && on) {
    const v = PITCH.find(([re]) => re.test(own(pitch.label)))[1](midi, sr);
    out[pitch.label] = +Math.max(pitch.min, Math.min(pitch.max, pitch.step > 0 ? Math.round(v / pitch.step) * pitch.step : v)).toPrecision(8);
  }
  const gate = ctls.find((c) => (c.type === "button" || c.type === "checkbox") && GATE.test(own(c.label)));
  if (gate) out[gate.label] = on ? 1 : 0;
  return out;
}
// a s d f g h j k l = white keys from C, w e t y u o p = the black ones between them
const KEYS = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15 };
export const keyNote = (key, octave = 4) => (key in KEYS ? 12 * (octave + 1) + KEYS[key] : null);
