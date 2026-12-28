// SPDX-License-Identifier: MPL-2.0
// Kairotic · studies · live values (#650, Bret Victor's explorable explanations and draggable numbers): a value of an
// EDN file, found where it is written, so that a page can change it in place — dragged in the prose that names it, or
// in the file itself — and redo at once what depends on it. Two pieces:
//
// - **Holes in a text.** A text (an exercise's :premises, Study 81) names the values of its file by their path:
//   "at crotchet = {[:phases 1 :tempo]}", or with a format, "no note shorter than a {[:material :shortest] :note}". The
//   text is then a view of the data, never a copy of it: change the value and the sentence changes; a number written
//   in the prose outside a hole is a loose one, which the data does not govern (`loose`).
// - **Where a value is written.** `tokens` scans EDN text keeping where each token starts and ends (comments and
//   formatting are kept: nothing is printed again); `spanAt` finds the text of the value at a path, `setAt` writes
//   another there, `pathAt` says which path a place in the text is at, `numberAt` which number is under it.
//
// Scanning is a loop over characters, so it lives here (.mjs), not in a page's ClojureScript (Scittle interprets).

// ── tokens ──
const DELIM = /[\s,{}\[\]()";]/;
/** EDN text → its tokens, each {type, start, end, text}: open ("{" "[" "(" "#{"), close, string, atom (keyword,
 *  number, symbol, true/false/nil). Whitespace, commas and comments are skipped; #_ is not read (not used here). */
export function tokens(src) {
  const s = String(src), out = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/[\s,]/.test(ch)) { i++; continue; }
    if (ch === ";") { while (i < s.length && s[i] !== "\n") i++; continue; }
    if (ch === "#" && s[i + 1] === "{") { out.push({ type: "open", start: i, end: i + 2, text: "#{" }); i += 2; continue; }
    if ("{[(".includes(ch)) { out.push({ type: "open", start: i, end: i + 1, text: ch }); i++; continue; }
    if ("}])".includes(ch)) { out.push({ type: "close", start: i, end: i + 1, text: ch }); i++; continue; }
    if (ch === "\"") {
      let j = i + 1;
      while (j < s.length && s[j] !== "\"") j += s[j] === "\\" ? 2 : 1;
      out.push({ type: "string", start: i, end: Math.min(j + 1, s.length), text: s.slice(i, j + 1) });
      i = j + 1; continue;
    }
    let j = i; while (j < s.length && !DELIM.test(s[j])) j++;
    out.push({ type: "atom", start: i, end: j, text: s.slice(i, j) });
    i = j;
  }
  return out;
}
const isNumber = (t) => /^[-+]?\d+(\.\d+)?$/.test(t);
/** A key of a path as the token that writes it: "tempo" → ":tempo", 1 stays an index. */
const keyText = (k) => (typeof k === "number" ? null : ":" + String(k).replace(/^:/, ""));

// One walk over the tokens: every value with its path and its span. Vectors and lists are indexed from 0; a map's
// keys are matched by their text: a keyword's name, or a string's ("@line" as @line). A tag is part of the value it is
// before (#pat/shuffle [0 2 4]) and adds nothing to the paths inside it.
function walk(src, visit) {
  const ts = tokens(src);
  let i = 0;
  function value(path, tag = null) {
    const t = ts[i];
    if (!t) return;
    if (t.type === "atom" && /^#[A-Za-z]/.test(t.text) && ts[i + 1] && ts[i + 1].type !== "close") { i++; value(path, tag ?? t.start); return; }
    if (t.type !== "open") { i++; visit(path, tag ?? t.start, t.end, t); return; }
    const start = tag ?? t.start; i++;
    if (t.text === "{") {
      while (ts[i] && ts[i].type !== "close") {
        const k = ts[i];
        value([...path, { key: k.text }]);  // the key itself (its own path, marked)
        if (ts[i] && ts[i].type !== "close") value([...path, k.type === "string" ? k.text.slice(1, -1) : k.text[0] === ":" ? k.text.slice(1) : k.text]);
      }
    } else {
      let n = 0;
      while (ts[i] && ts[i].type !== "close") value([...path, n++]);
    }
    const end = ts[i] ? ts[i].end : src.length; i++;
    visit(path, start, end, t);
  }
  value([]);
}
const samePath = (a, b) => a.length === b.length && a.every((x, k) => (typeof x === "object" ? false : String(x) === String(b[k])));

/** The text of the value at a path ([:phases 1 :tempo] as ["phases", 1, "tempo"]) → {start, end, text} or null. */
export function spanAt(src, path) {
  const want = path.map((k) => (typeof k === "number" ? k : String(k).replace(/^:/, "")));
  let found = null;
  walk(src, (p, start, end) => { if (!found && samePath(p, want)) found = { start, end, text: String(src).slice(start, end) }; });
  return found;
}
/** The text with the value at a path written anew (a token: "54", "0.55", "\"3/4\""). Throws if the path is not
 *  written in it. */
export function setAt(src, path, text) {
  const sp = spanAt(src, path);
  if (!sp) throw new Error(`nothing is written at [${path.map((k) => (typeof k === "number" ? k : ":" + k)).join(" ")}]`);
  return src.slice(0, sp.start) + text + src.slice(sp.end);
}
/** The innermost value written over a place in the text → {path, start, end, text} or null (a map's key: null). */
export function pathAt(src, pos) {
  let best = null;
  walk(src, (p, start, end) => {
    if (p.some((k) => typeof k === "object")) return;
    if (start <= pos && pos <= end && (!best || end - start < best.end - best.start)) best = { path: p, start, end, text: String(src).slice(start, end) };
  });
  return best;
}
/** Code in pieces: strings, and the numbers written in it, each with its path ({text, path}). */
export function codePieces(src) {
  const out = [];
  let last = 0;
  for (const n of numbers(src)) {
    const at = pathAt(src, n.start);
    if (!at || at.start !== n.start) continue;
    if (n.start > last) out.push(src.slice(last, n.start));
    out.push({ text: n.text, path: at.path });
    last = n.end;
  }
  if (last < src.length) out.push(src.slice(last));
  return out;
}
/** The number written under a place in the text (not in a string or a comment) → {path, start, end, text} or null. */
export function numberAt(src, pos) {
  const p = pathAt(src, pos);
  return p && isNumber(p.text) ? p : null;
}

/** The numbers written in a text, in their order (not those in its strings or comments) → [{start, end, text}]. */
export function numbers(src) {
  return tokens(src).filter((t) => t.type === "atom" && isNumber(t.text)).map(({ start, end, text }) => ({ start, end, text }));
}
/** Where a hole's value is written. source: the text of one file, or a map of texts by their names (boxes, lines),
 *  the path's first key saying which; a line that is a patch is itself a map, of its boxes' texts ({[@answer :b2 0]}).
 *  A box that holds code is {text, code}: a number counts in its text ({[@main :pattern 0]}), a key names a value of its
 *  code ({[@main :pattern :dur 1]}), and the box alone is its whole code ({[@main :pattern]}).
 *  → {of (the name; [line, box] in a patch, and "code" after them in a box's; null), start, end, text} or null. */
export function locate(source, path) {
  if (typeof source === "string") { const sp = spanAt(source, path); return sp && { of: null, ...sp }; }
  const [of, ...rest] = path, src = source[of];
  if (src && typeof src.code === "string" && typeof src.text === "string") {
    if (!rest.length) return { of: [of, "code"], start: 0, end: src.code.length, text: src.code };
    if (typeof rest[0] === "string") { const at = spanAt(src.code, rest); return at && { ...at, of: [of, "code"] }; }
    const at = locate({ [of]: src.text }, path);
    return at && { ...at, of: [of, "text"] };
  }
  if (src && typeof src === "object") { const at = rest.length ? locate(src, rest) : null; return at && { ...at, of: [of].concat(at.of) }; }
  if (typeof src !== "string") return null;
  const sp = rest.length === 1 && typeof rest[0] === "number" ? numbers(src)[rest[0]] : rest.length ? spanAt(src, rest) : { start: 0, end: src.length, text: src };
  return sp ? { of, ...sp } : null;
}
/** The text named by a hole's path with its value written anew → {of, text}. */
export function writeAt(source, path, token) {
  const at = locate(source, path);
  if (!at) throw new Error(`nothing is written at [${path.map((k) => (typeof k === "number" || k[0] === "@" ? k : ":" + k)).join(" ")}]`);
  const src = at.of === null ? source : [].concat(at.of).reduce((x, k) => x[k], source);
  return { of: at.of, text: src.slice(0, at.start) + token + src.slice(at.end) };
}

/** A map's text with a key more, last ({:dur 0.5}, "amp", "0.3" → {:dur 0.5 :amp 0.3}), on a line of its own if the
 *  map has several. */
export function addKey(src, key, text) {
  const s = String(src), end = s.lastIndexOf("}"), body = s.slice(0, end).replace(/\s+$/, "");
  return `${body}${body.trim() === "{" ? "" : /\n/.test(body) || body.length > 30 ? "\n " : " "}:${key} ${text}${s.slice(end)}`;
}
/** A map's text without one of its keys and its value (as it was, if it does not have it). */
export function dropKey(src, key) {
  const s = String(src), at = spanAt(s, [key]);
  if (!at) return s;
  let k = null;
  walk(s, (p, start) => { if (p.length === 1 && typeof p[0] === "object" && p[0].key === ":" + key) k = start; });
  const before = s.slice(0, k), after = s.slice(at.end);
  return /\{\s*$/.test(before) ? before + after.replace(/^\s+/, "") : before.replace(/\s+$/, "") + after;
}

// ── nudging a number ──
const decimals = (t) => { const m = /\.(\d+)$/.exec(t); return m ? m[1].length : 0; };
/** A number's token moved by n steps of its last written digit (60 → 61; 0.6 → 0.7, or 0.65 with fine; an integer
 *  stays one), written
 *  with as many decimals as it had. Never below 0 when it was not. */
export function nudge(text, n, { fine = false, min } = {}) {
  fine = fine && decimals(text) > 0;  // (an integer stays one: a tempo, a count of seconds)
  const d = decimals(text) + (fine ? 1 : 0), step = Math.pow(10, -d) * (fine ? 5 : 1);
  let v = Number(text) + n * step;
  const floor = min !== undefined ? min : Number(text) >= 0 ? 0 : -Infinity;
  if (v < floor) v = floor;
  return v.toFixed(d);
}

// ── holes in a text ──
//
// One reader for the holes Kairotic's texts write (Study 98). A path starts from what the text is about: one file (an
// exercise, Study 81), or many texts, each with its name (the boxes of a patch, in the app's topics; the lines of a
// work, in a notebook), and then its first key says which:
//   {[:phases 1 :tempo]}   in one file, the value at a path
//   {[@line :tempo]}       in the line @line, the value at a path
//   {[:b2 0]} {[@answer 0]}   in a box, or in a line that is code: the number written there, counted from 0
//   {[@answer :b2 0]}      in a line that is a patch: the number written in one of its boxes
//   {[@main :b1 :dur 1]}   in a box that holds code: the value at a path of its code; {[@main :b1]}, all of it
//   {@line}                the line itself: a reference to it, not a value (:ref true, its path ["@line"])
/** A hole's inside, "[:phases 1 :tempo] :note" → {path: ["phases", 1, "tempo"], format: "note"} (or null). */
function readHole(inside) {
  const r = /^@[A-Za-z0-9_-]+$/.exec(inside);
  if (r) return { path: [inside], format: null, ref: true };
  const m = /^\s*\[([^\]]*)\]\s*(?::([\w-]+))?\s*$/.exec(inside);
  if (!m) return null;
  const path = m[1].trim().split(/[\s,]+/).filter(Boolean).map((x) => (/^\d+$/.test(x) ? Number(x) : x.replace(/^:/, "")));
  return { path, format: m[2] || null };
}
/** The text in pieces: strings, and holes {path, format, src, start, end} where it says {[…]}, {[…] :format} or
 *  {@name} (with ref: true). A brace that is not a hole stays text. */
export function pieces(text) {
  const s = String(text || ""), out = [];
  let i = 0, last = 0;
  const next = (from) => { const k = s.slice(from).search(/\{[[@]/); return k < 0 ? -1 : from + k; };
  while ((i = next(i)) >= 0) {
    const close = s.indexOf("}", i);
    const h = close > 0 && readHole(s.slice(i + 1, close));
    if (!h) { i += 2; continue; }
    if (i > last) out.push(s.slice(last, i));
    out.push({ ...h, src: s.slice(i, close + 1), start: i, end: close + 1 });
    last = i = close + 1;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}
/** The value at a path of the data (as the EDN reader gives it: keywords as their names). */
export function getIn(x, path) {
  let v = x;
  for (const k of path) { if (v === null || v === undefined) return undefined; v = v[k]; }
  return v;
}
/** A value as words: a format of `formats` by its name ({note: (v) => …}), else as it is (a vector: "a or b"). */
export function show(v, format, formats = {}) {
  if (format && formats[format]) return formats[format](v);
  if (Array.isArray(v)) return v.map((x) => show(x)).join(" or ");
  return String(v);
}
/** The text with its holes filled from the data. */
export function fill(text, data, formats) {
  return pieces(text).map((p) => (typeof p === "string" ? p : show(getIn(data, p.path), p.format, formats))).join("");
}
/** The holes whose path the data does not have → [{src, path}]. */
export function unbound(text, data) {
  return pieces(text).filter((p) => typeof p !== "string" && getIn(data, p.path) === undefined).map((p) => ({ src: p.src, path: p.path }));
}
/** The numbers written in the prose, outside the holes: values the data does not govern → [{text, at}]. Ordinals
 *  (5th, 2nd, 1st) are names, not values, and are not counted. */
export function loose(text) {
  const out = [];
  let at = 0;
  for (const p of pieces(text)) {
    if (typeof p === "string") {
      const re = /\d+(?:[.,/]\d+)*(st|nd|rd|th)?/g;
      let m;
      while ((m = re.exec(p))) if (!m[1]) out.push({ text: m[0], at: at + m.index });
      at += p.length;
    } else at = p.end;
  }
  return out;
}
