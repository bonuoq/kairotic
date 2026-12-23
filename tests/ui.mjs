// SPDX-License-Identifier: MPL-2.0
// One look, one meaning (docs/interface.md): a dashed outline on a box or a wire says that it is not written yet, so a
// dashed stroke is allowed only on the ghost, preview and drawing classes; while ⌥ is held what can be dragged gets a
// tint, never an underline (an underline is a link); and the named colours exist in both themes. In Node:
//   node tests/ui.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "app", "index.html"), "utf8");
const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
const bad = [];
// the classes that are not written yet: a ghost, a wire being drawn, a tree a wire would rewrite, a stroke or mark
// being drawn, a preview
const unwritten = /\.(ghost|temp|edits|new|preview)\b/;
for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const sel = m[1].trim(), body = m[2];
  const dash = body.match(/stroke-dasharray:\s*([^;]+)/);
  for (const one of sel.split(",")) {
    const s = one.trim();
    if (dash && dash[1].trim() !== "none" && /\.(box|wire)\b/.test(s) && !/\.ct-/.test(s) && !unwritten.test(s))
      bad.push(`${s}: a dashed stroke on a written box or wire (dashed means not written yet)`);
    if (/alt-held/.test(s) && /text-decoration:[^;]*underline/.test(body))
      bad.push(`${s}: ⌥ marks what can be dragged with a tint, not an underline (an underline is a link)`);
  }
}
const dark = html.match(/\[data-theme="dark"\][^{]*\{([^}]*)\}/);
for (const v of ["--ink", "--accent", "--ghost", "--ghost-soft", "--kairos", "--sel", "--error", "--ok"]) {
  if (!new RegExp(`:root\\s*\\{[^}]*${v}:`).test(html)) bad.push(`${v}: not named in :root`);
  if (!dark || !dark[1].includes(v + ":")) bad.push(`${v}: not named in the dark theme`);
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("ui: one look, one meaning — ok");
