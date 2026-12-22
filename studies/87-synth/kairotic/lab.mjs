// SPDX-License-Identifier: MPL-2.0
// Study 87 · a lab~ seen from inside: a patch of faust~ boxes (each keeping its own Faust code) between inlets and
// outlets, compiled as ONE Faust program (counted before building it: tools/merge.mjs, discussion #650).
//
// A box of the lab is a code box of the patch (type "faust", as @kairotic/faust-units writes them) that keeps its
// whole program in `code`; its expression wraps that program as an environment, in a group named after the box, so
// that two boxes may declare the same control ("cutoff") and each keeps its own: in the lab the control is
// "filter/cutoff". The patch → code of faust-units (toFaust) then writes the lab as one program.

// the box's program as an expression: its imports left to the lab's own, its layout comment dropped
export function wrap(name, code) {
  const body = code.split("\n").filter((l) => !/^\s*import\s*\(/.test(l) && !/^\s*\/\/@ layout/.test(l)).join("\n").trim();
  return `hgroup("${name}", environment {\n${body}\n}.process)`;
}

// a lab: {boxes: [{name, code, x, y} | {type: "in"|"out", n, x, y}], wires: [{from: [name, outlet], to: [name, inlet]}]}
// → the patch faust-units draws and writes (ids from 1, the code boxes' io still to be found by compiling them)
export function toGraph(lab) {
  const ids = new Map();
  const boxes = lab.boxes.map((b, i) => {
    const id = i + 1;
    if (b.type === "in" || b.type === "out") {
      const nm = (b.type === "in" ? "x" : "y") + (b.n || 1);
      ids.set(b.name || nm, id);
      return { id, type: b.type, args: [b.n || 1], name: nm, x: b.x, y: b.y };
    }
    ids.set(b.name, id);
    return { id, type: "faust", args: [wrap(b.name, b.code)], name: b.name, code: b.code, x: b.x, y: b.y };
  });
  const wires = lab.wires.map((w) => ({ from: [ids.get(w.from[0]), w.from[1]], to: [ids.get(w.to[0]), w.to[1]] }));
  return { boxes, wires };
}

// a box of the lab: a code box that keeps its program
export const isLabBox = (b) => !!(b && typeof b.code === "string");

// its program rewritten: its expression follows
export function setBoxCode(b, code) { b.code = code; b.args = [wrap(b.name, code)]; return b; }

// a control of the lab is named "box/label"; the box and the label it has in the box's own code
export function splitLabel(label) {
  const i = String(label).indexOf("/");
  return i < 0 ? [null, String(label)] : [label.slice(0, i), label.slice(i + 1)];
}

// a compiled lab's controls, named by their path under the program ("filter/cutoff"): what the page, the variants
// and the renderer key them by (the JSON is changed in place, and returned)
export function labelByPath(json) {
  const walk = (xs) => xs.forEach((it) => {
    if (it.items) walk(it.items);
    else if (it.address) it.label = it.address.replace(/^\/[^/]+\//, "");
  });
  walk(json.ui || []);
  return json;
}

// where a box is defined in the code the lab writes: its line "  name = (…" in the `with`, up to the ; before the
// next definition there (the box's own program, inside its environment, is not read as Faust here)
export function boxDefinition(code, name) {
  const re = /^  ([A-Za-z_][A-Za-z0-9_]*)(\([^)]*\))? = /gm, at = [];
  let m;
  while ((m = re.exec(code))) at.push({ name: m[1], at: m.index + 2 });
  const end = code.search(/^};?$/m);
  for (let i = 0; i < at.length; i++) {
    if (at[i].name !== name) continue;
    const stop = i + 1 < at.length ? at[i + 1].at - 2 : end < 0 ? code.length : end;
    return { name, at: at[i].at, end: code.lastIndexOf(";", stop) + 1 };
  }
  return null;
}
export function boxAt(code, pos) {
  const re = /^  ([A-Za-z_][A-Za-z0-9_]*)(\([^)]*\))? = /gm;
  let m, hit = null;
  while ((m = re.exec(code))) { const d = boxDefinition(code, m[1]); if (d && d.at <= pos && pos <= d.end) hit = m[1]; }
  return hit;
}

// the JSON as the offline renderer of faust-units reads it: it holds a button named "gate" for the note it renders, so
// a lab's "voice/gate" is given back its own label there (a copy; one gate, the first, if several boxes have one)
export function forRenderer(json) {
  const j = JSON.parse(JSON.stringify(json));
  let done = false;
  const walk = (xs) => xs.forEach((it) => {
    if (it.items) walk(it.items);
    else if (!done && it.type === "button" && /(^|\/)gate$/i.test(it.label)) { it.label = "gate"; done = true; }
  });
  walk(j.ui || []);
  return j;
}
