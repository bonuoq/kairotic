// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · a language as data (discussion #536, step 1): a language file (lang/<id>.edn) read, the files
// it includes merged under it, and checked against lang/schema.edn — every key the schema does not know, every
// value outside its choices, every rule with a condition the engine has no kind for. The prosody engine (step 2)
// reads what this returns.
//
// EDN is read with Study 75's reader (keywords as their names, sets as arrays, a map's keys as strings).
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";

const isMap = (x) => x !== null && typeof x === "object" && !Array.isArray(x);

/** b merged under a: a's keys win, maps merged key by key. */
export function mergeUnder(a, b) {
  const out = { ...b };
  for (const [k, v] of Object.entries(a)) out[k] = isMap(v) && isMap(b[k]) ? mergeUnder(v, b[k]) : v;
  return out;
}

/** A language file (a URL) → its map, with the files it :include-s merged under it (their own includes too). */
export async function loadLanguage(url, seen = new Set()) {
  const href = String(url);
  if (seen.has(href)) throw new Error(`a language includes itself: ${href}`);
  seen.add(href);
  const lang = readEdn(await readText(url));
  let out = lang;
  for (const rel of lang.include || []) out = mergeUnder(out, await loadLanguage(new URL(rel, url), seen));
  return out;
}

/** The files of this study's languages and schema. */
export const languageUrl = (id) => new URL(`../lang/${id}.edn`, import.meta.url);
export const schemaUrl = new URL("../lang/schema.edn", import.meta.url);
export const loadSchema = async () => readEdn(await readText(schemaUrl));

/** A path inside a section ("position.rules") → its value. */
const at = (obj, path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);

/**
 * A language checked against the schema → [problems] (strings; none: it fits). Checks the sections' keys, the
 * required ones, the choices (:one-of), the keys of every rule in a rule list, and each metre (its keys, its feet's
 * elements, its fill and preferences).
 */
export function check(lang, schema) {
  const problems = [], S = schema.sections;
  for (const k of Object.keys(lang)) if (!S[k]) problems.push(`an unknown section :${k}`);
  for (const [k, spec] of Object.entries(S)) {
    const v = lang[k];
    if (v === undefined) { if (spec.required) problems.push(`:${k} is missing`); continue; }
    if (spec["one-of"] && !spec["one-of"].includes(v)) problems.push(`:${k} is :${v}, not one of ${spec["one-of"].map((c) => ":" + c).join(" ")}`);
    if (!spec.keys) continue;
    if (!isMap(v)) { problems.push(`:${k} is not a map`); continue; }
    for (const kk of Object.keys(v)) if (!spec.keys[kk]) problems.push(`:${k} has an unknown key :${kk}`);
    for (const [kk, ks] of Object.entries(spec.keys)) {
      const vv = v[kk];
      if (vv === undefined) { if (ks.required) problems.push(`:${k} :${kk} is missing`); continue; }
      if (ks["one-of"] && !ks["one-of"].includes(vv)) problems.push(`:${k} :${kk} is :${vv}, not one of ${ks["one-of"].map((c) => ":" + c).join(" ")}`);
    }
    for (const [path, allowed] of Object.entries(spec.rules || {})) {
      const list = at(v, path);
      if (list === undefined) continue;
      if (!Array.isArray(list)) { problems.push(`:${k} ${path} is not a list of rules`); continue; }
      list.forEach((rule, i) => {
        if (!isMap(rule)) { problems.push(`:${k} ${path} rule ${i + 1} is not a map`); return; }
        for (const rk of Object.keys(rule)) if (!allowed.includes(rk)) problems.push(`:${k} ${path} rule ${i + 1}: no kind of rule uses :${rk}`);
      });
    }
  }
  const M = schema.metre, metres = (lang.lines && lang.lines.metres) || {};
  for (const [name, m] of Object.entries(metres)) {
    for (const mk of Object.keys(m)) if (!M.keys.includes(mk)) problems.push(`metre :${name}: an unknown key :${mk}`);
    if (typeof m.bar !== "number" || m.bar <= 0) problems.push(`metre :${name}: :bar is not a number of beats`);
    if (m.feet != null) {
      if (!Array.isArray(m.feet)) problems.push(`metre :${name}: :feet is not a list`);
      else m.feet.forEach((choices, f) => (choices || []).forEach((pat) => (pat || []).forEach((el) => {
        if (!M.elements.includes(el)) problems.push(`metre :${name}: foot ${f + 1} has :${el}, not one of ${M.elements.map((e) => ":" + e).join(" ")}`);
      })));
    }
    for (const x of m.fill || []) if (!M.fill.includes(x)) problems.push(`metre :${name}: no fill :${x}`);
    if (m.doubtful !== undefined && !M.doubtful.includes(m.doubtful)) problems.push(`metre :${name}: no :doubtful :${m.doubtful}`);
    if (m.strong !== undefined && !M.strong.includes(m.strong)) problems.push(`metre :${name}: no :strong :${m.strong}`);
    for (const p of m.prefer || []) for (const pk of Object.keys(p)) if (!M.prefer.includes(pk)) problems.push(`metre :${name}: no preference :${pk}`);
  }
  const RD = schema.reading, readings = (lang.lines && lang.lines.readings) || {};
  for (const [name, r] of Object.entries(readings)) {
    for (const rk of Object.keys(r)) if (!RD.keys.includes(rk)) problems.push(`reading :${name}: an unknown key :${rk}`);
    if (r.slots != null && !(r.slots > 0)) problems.push(`reading :${name}: :slots is not a number`);
    if (r.rests !== undefined && !RD.rests.includes(r.rests)) problems.push(`reading :${name}: no :rests :${r.rests}`);
  }
  const def = lang.lines && lang.lines["default-reading"];
  if (def !== undefined && !readings[def]) problems.push(`:lines :default-reading :${def} is not one of its readings`);
  return problems;
}

export default { loadLanguage, loadSchema, languageUrl, schemaUrl, check, mergeUnder };
