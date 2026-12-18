// SPDX-License-Identifier: MPL-2.0
// Study 87 · synth · the kernel of the editor of a faust~ (discussions #115, #650): pure functions on its code and
// on its patch of Faust's own elements, with no page and no sound.
//
//   definitions(code)       → [{name, at, end}]: each definition of the code and where it is written
//   nameAt(code, pos)       → the name of the innermost definition around a position of the code (linked views)
//   numberAt(code, pos)     → {at, end, v}: the number written there, or null
//   dragScale(v)            → {lo, hi, at(dx)}: how a number moves when it is dragged dx pixels
//   withDrag(code, tok, s)  → the code with that number as a hidden slider "__drag" (compiled once, then only moved)
//   setNumber(code, tok, v) → the code with that number written as v (what is kept on letting go)
//   argDrag(graph, id, i)   → the same for the i-th argument of a box of the patch
//   probeGraph(graph, port) → the patch whose only output is what leaves that outlet (a probe on a wire)
//   soundKey(code)          → the code without its layout comment: what the sound depends on
//   spectrum(y, sr, n)      → [dB…] of a window of n samples from the middle of y (Hann, radix-2 FFT)
//   envelope(y, n)          → [[min, max]…]: y drawn in n columns
import { lex } from "./parse.mjs";
import { toFaust } from "./graph.mjs";

export const DRAG = "__drag";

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

// ── numbers that can be dragged ──
// A number inside a control (hslider("cutoff", 800, 50, 5000, 1)) is not one of them: its value is moved on the
// control itself, and its range is the control's.
const CONTROLS = new Set(["hslider", "vslider", "nentry", "button", "checkbox"]);
export function numbers(code) {
  const toks = lex(code).toks, out = [], calls = [];
  toks.forEach((t, i) => {
    if (t.t === "op" && t.v === "(") calls.push(i > 0 && toks[i - 1].t === "id" ? toks[i - 1].v : null);
    else if (t.t === "op" && t.v === ")") calls.pop();
    else if (t.t === "num" && !calls.some((c) => CONTROLS.has(c))) out.push({ at: t.at, end: t.end, v: t.v });
  });
  return out;
}

export function numberAt(code, pos) {
  return numbers(code).find((t) => t.at <= pos && pos <= t.end) || null;
}

export const fmtNum = (x) => (Number.isInteger(x) ? String(x) : String(+x.toPrecision(4)));

// small whole numbers move by one every 8 px; others by an octave every 120 px (a frequency, a time, a gain move
// alike); 0 by a hundredth a pixel. The hidden slider's range is what a drag can reach.
export function dragScale(v) {
  if (v === 0) return { lo: -10, hi: 10, at: (dx) => Math.max(-10, Math.min(10, +(dx / 100).toFixed(2))) };
  if (Number.isInteger(v) && Math.abs(v) <= 16) return { lo: v - 64, hi: v + 64, int: true, at: (dx) => v + Math.round(dx / 8) };
  const m = Math.abs(v), s = Math.sign(v);
  const at = (dx) => { const x = s * m * Math.pow(2, s * dx / 120); return s > 0 ? Math.min(m * 64, Math.max(m / 64, x)) : Math.max(-m * 64, Math.min(-m / 64, x)); };
  return s > 0 ? { lo: m / 64, hi: m * 64, at } : { lo: -m * 64, hi: -m / 64, at };
}

const sliderText = (v, s) => `hslider("${DRAG}", ${v}, ${s.lo}, ${s.hi}, ${s.int ? 1 : (s.hi - s.lo) / 1e6})`;

export function withDrag(code, tok, scale = dragScale(tok.v)) {
  return code.slice(0, tok.at) + sliderText(tok.v, scale) + code.slice(tok.end);
}

export function setNumber(code, tok, v) {
  return code.slice(0, tok.at) + fmtNum(v) + code.slice(tok.end);
}

// ── the same on a box of the patch: its i-th argument (a number) ──
const clone = (g) => ({ boxes: g.boxes.map((b) => Object.assign({}, b, { args: (b.args || []).slice() })), wires: g.wires.map((w) => ({ from: w.from.slice(), to: w.to.slice() })) });

export function argDrag(graph, id, i) {
  const b = graph.boxes.find((x) => x.id === id), v = b && b.args && b.args[i];
  if (typeof v !== "number") return null;
  const scale = dragScale(v);
  const at = (val) => { const g = clone(graph); g.boxes.find((x) => x.id === id).args[i] = val; return g; };
  return { v, scale, code: toFaust(at(sliderText(v, scale))), keep: (val) => at(+fmtNum(val)) };
}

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
