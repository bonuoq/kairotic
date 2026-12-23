// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 84 · forms: just enough of a Clojure reader to read patch code — the gestures of a lesson,
// (box :b1 "osc~ 220" 40 110), (connect :b1 0 :b2 0) — and the help of the core classes (core/kairotic/help.cljs),
// whose patches are strings joined by (lines …). Lists, vectors, maps, sets, strings, numbers, keywords, symbols,
// characters, regexes (kept as strings) and comments; nothing is evaluated.

export const kw = (name) => ({ kw: name });
export const sym = (name) => ({ sym: name });
export const isKw = (x, name) => x && typeof x === "object" && "kw" in x && (name === undefined || x.kw === name);
export const isSym = (x, name) => x && typeof x === "object" && "sym" in x && (name === undefined || x.sym === name);
export const isList = (x) => x && typeof x === "object" && x.list instanceof Array;

const DELIM = /[\s,()[\]{}"";]/;

/** Reads every form of a text. → [form …]; a list is {list: [...]}, a vector an Array, a map a Map, a set {set: [...]}. */
export function readAll(text) {
  let i = 0;
  const n = text.length;
  const ws = () => {
    for (;;) {
      while (i < n && /[\s,]/.test(text[i])) i++;
      if (text[i] === ";") { while (i < n && text[i] !== "\n") i++; continue; }
      if (text[i] === "#" && text[i + 1] === "_") { i += 2; read(); continue; }
      return;
    }
  };
  const str = () => {
    let out = "";
    i++;
    while (i < n && text[i] !== '"') {
      if (text[i] === "\\") {
        const c = text[++i];
        out += c === "n" ? "\n" : c === "t" ? "\t" : c === "r" ? "\r" : c === "u" ? String.fromCharCode(parseInt(text.slice(i + 1, i + 5), 16)) : c;
        if (c === "u") i += 4;
      } else out += text[i];
      i++;
    }
    if (i >= n) throw new Error("a string without its end");
    i++;
    return out;
  };
  const seq = (close) => {
    const out = [];
    i++;
    for (;;) {
      ws();
      if (i >= n) throw new Error(`no ${close}`);
      if (text[i] === close) { i++; return out; }
      out.push(read());
    }
  };
  const read = () => {
    ws();
    const c = text[i];
    if (c === "(") return { list: seq(")") };
    if (c === "[") return seq("]");
    if (c === "{") { const xs = seq("}"); const m = new Map(); for (let k = 0; k < xs.length; k += 2) m.set(key(xs[k]), xs[k + 1]); return m; }
    if (c === '"') return str();
    if (c === "#" && text[i + 1] === "{") { i++; return { set: seq("}") }; }
    if (c === "#" && text[i + 1] === '"') { i++; return { regex: str() }; }
    if (c === "#" && text[i + 1] === "(") { i++; return { fn: seq(")") }; }
    if (c === "'" || c === "@" || c === "`" || c === "~") { i++; if (text[i] === "@") i++; return read(); }
    if (c === "^") { i++; read(); return read(); }
    if (c === "\\") { const s = i; i += 2; while (i < n && !DELIM.test(text[i])) i++; return { char: text.slice(s + 1, i) }; }
    const s = i;
    while (i < n && !DELIM.test(text[i])) i++;
    const t = text.slice(s, i);
    if (!t) throw new Error(`unexpected ${JSON.stringify(c)} at ${i}`);
    if (/^[-+]?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(t)) return Number(t);
    if (/^[-+]?\d+\/\d+$/.test(t)) { const [a, b] = t.split("/"); return Number(a) / Number(b); }
    if (t === "nil") return null;
    if (t === "true" || t === "false") return t === "true";
    if (t[0] === ":") return kw(t.replace(/^::?/, ""));
    return sym(t);
  };
  const out = [];
  for (;;) { ws(); if (i >= n) return out; out.push(read()); }
}

/** A map's key as a JavaScript Map key: a keyword by its name with its colon (":example"), a string as itself. */
export function key(k) { return isKw(k) ? ":" + k.kw : isSym(k) ? k.sym : k; }

/** EDN data as plain JavaScript (a catalogue, docs/tutorials/catalog.edn): a map an object keyed by its keywords'
 * names, a vector or a list an array, a keyword or a symbol its name, a set an array. */
export function plain(x) {
  // a map's keys are kept as key() makes them (":id"): the keyword's name without its colon
  if (x instanceof Map) return Object.fromEntries([...x].map(([k, v]) => [String(key(k)).replace(/^:/, ""), plain(v)]));
  if (Array.isArray(x)) return x.map(plain);
  if (isList(x)) return x.list.map(plain);
  if (x && typeof x === "object" && "set" in x) return x.set.map(plain);
  if (isKw(x)) return x.kw;
  if (isSym(x)) return x.sym;
  return x;
}

/** The one form of a text (a gesture). */
export const read = (text) => readAll(text)[0];
