// SPDX-License-Identifier: MPL-2.0
// EDN for the catalogues the build writes (the tutorials and topics, Claude's examples): plain data written as the
// app reads it with clojure.edn. A map's keys become keywords; strings, numbers, booleans, null and arrays stay as
// they are. One entry of a top-level vector per line, so that a change in one shows as a change of a few lines.

const str = (s) => '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t") + '"';

function key(k) {
  if (!/^[A-Za-z][\w.*+!?<>=-]*$/.test(k)) throw new Error(`a key EDN cannot write as a keyword: ${JSON.stringify(k)}`);
  return ":" + k;
}

/** The value v as EDN text. */
export function edn(v) {
  if (v === null || v === undefined) return "nil";
  if (typeof v === "string") return str(v);
  if (typeof v === "number") { if (!Number.isFinite(v)) throw new Error(`not a number EDN can write: ${v}`); return String(v); }
  if (typeof v === "boolean") return String(v);
  if (Array.isArray(v)) return "[" + v.map(edn).join(" ") + "]";
  if (typeof v === "object") return "{" + Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => key(k) + " " + edn(x)).join(" ") + "}";
  throw new Error(`a value EDN cannot write: ${typeof v}`);
}

/** A catalogue: a map whose vectors have one entry per line, after a header of comment lines. */
export function catalogue(header, map) {
  const body = Object.entries(map).map(([k, xs]) =>
    key(k) + "\n [" + xs.map(edn).join("\n  ") + "]").join("\n ");
  return header.map((l) => ";; " + l).join("\n") + "\n{" + body + "}\n";
}
