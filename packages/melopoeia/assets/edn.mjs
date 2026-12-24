// SPDX-License-Identifier: MPL-2.0
// Kairotic · @kairotic/melopoeia (from Study 75) · the little of EDN the voice's data needs (after Study 53's reader): maps, vectors, lists,
// sets (read as arrays), keywords (read as their names), strings (with \n, \t and \uXXXX), numbers, true/false/nil, comments. A map's keys
// become strings. And a loader that reads a file of it in the page (fetch) and in Node (the file system).

export function readEdn(text) {
  let i = 0;
  const s = String(text);
  const ws = () => { for (;;) { while (i < s.length && /[\s,]/.test(s[i])) i++; if (s[i] === ";") { while (i < s.length && s[i] !== "\n") i++; } else break; } };
  function coll(close) { const a = []; for (;;) { ws(); if (s[i] === close) { i++; return a; } if (i >= s.length) throw new Error(`EDN: a ${close} is missing`); a.push(val()); } }
  function val() {
    ws();
    const ch = s[i];
    if (ch === undefined) throw new Error("EDN: the text ends too soon");
    if (ch === "{") { i++; const o = {}; for (;;) { ws(); if (s[i] === "}") { i++; return o; } if (i >= s.length) throw new Error("EDN: a } is missing"); const k = val(); const v = val(); o[typeof k === "string" ? k : JSON.stringify(k)] = v; } }
    if (ch === "#" && s[i + 1] === "{") { i += 2; return coll("}"); }
    if (ch === "[") { i++; return coll("]"); }
    if (ch === "(") { i++; return coll(")"); }
    if (ch === "\"") {
      i++; let out = "";
      while (i < s.length && s[i] !== "\"") { if (s[i] === "\\") { i++; const e = s[i]; if (e === "u") { out += String.fromCharCode(parseInt(s.slice(i + 1, i + 5), 16)); i += 4; } else out += e === "n" ? "\n" : e === "t" ? "\t" : e; } else out += s[i]; i++; }
      if (s[i] !== "\"") throw new Error("EDN: a string is not closed");
      i++; return out;
    }
    if (ch === "}" || ch === "]" || ch === ")") throw new Error(`EDN: an unexpected ${ch}`);
    let j = i; while (j < s.length && !/[\s,{}\[\]()";]/.test(s[j])) j++;
    const tok = s.slice(i, j); i = j;
    if (tok[0] === ":") return tok.slice(1);
    if (tok === "true") return true;
    if (tok === "false") return false;
    if (tok === "nil") return null;
    if (/^[-+]?\d+(\.\d+)?$/.test(tok)) return Number(tok);
    if (/^[-+]?\d+\/\d+$/.test(tok)) { const [a, b] = tok.split("/").map(Number); return a / b; }
    return tok;
  }
  const v = val(); ws();
  if (i < s.length) throw new Error("EDN: more than one value");
  return v;
}

/** The text of a file next to a module (a URL), in the page or in Node. */
export async function readText(url) {
  if (typeof process !== "undefined" && process.versions && process.versions.node && String(url).startsWith("file:")) {
    const [{ readFile }, { fileURLToPath }] = await Promise.all([import("node:fs/promises"), import("node:url")]);
    return readFile(fileURLToPath(url), "utf8");
  }
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
}

export const loadEdn = async (url) => readEdn(await readText(url));
