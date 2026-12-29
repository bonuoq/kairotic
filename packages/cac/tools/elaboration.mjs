// SPDX-License-Identifier: MPL-2.0
// @kairotic/cac · the engine by elaboration in one file (discussions #323, #731): Study 89's steps 1 and 2, with what
// they stand on (Study 76's bridge, Study 93's skeleton), and Study 94's figuration, bundled into assets/elaboration.mjs, kept in the repository;
// and Study 97's motives, that cac figuration asks for by themselves, and its whole prelude, cac prelude's, into assets/motive.mjs.
// The engine is written and tested in its studies; the package takes it from them and changes nothing.
//
//   npm install --no-save esbuild@0.28.2
//   node packages/cac/tools/elaboration.mjs           writes assets/elaboration.mjs and assets/motive.mjs
//   node packages/cac/tools/elaboration.mjs --check   fails if one is not what the studies' code bundles to
//
// Study 94's figuration (sharing.mjs, figuration.mjs) comes in it too, with the EDN it reads written in as text.
//
// Not inside it, but loaded: @kairotic/rules (the copy cac judge and cac inner use, at the version cac's other kernels
// pin; Study 76's own is the same, tests/rules.mjs) and Squint's runtime (EPL-1.0: never copied here, THIRD_PARTY.md).
import { build } from "esbuild";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../../../", import.meta.url), at = (p) => fileURLToPath(new URL(p, root));
// (each bundle: its entry, the studies whose compiled code names Squint's functions, and what its header says)
const BUNDLES = [
  { file: "elaboration.mjs", entry: "elaboration-entry.mjs", studies: ["89-elaboration", "93-tetrachord", "94-figured-bass"], from: "Studies 89, 76, 93 and 94 (discussion #731)",
    tables: `Its tables are counted from Bach's chorales (Craig Sapp's edition, CC BY-NC-SA
// 4.0); the counts are MPL-2.0 (THIRD_PARTY.md).` },
  { file: "motive.mjs", entry: "motive-entry.mjs", studies: ["89-elaboration", "95-modulation", "97-own-melody"], from: "Studies 97, 95 and 89 (discussion #342)",
    tables: `Its tables are counted from Bach's chorales
// (Craig Sapp's edition, CC BY-NC-SA 4.0) and the Orgelbüchlein (the Little Organ Book Dataset, CC BY-NC 3.0); the counts are MPL-2.0 (THIRD_PARTY.md).` },
];
const RULES = JSON.parse(readFileSync(at("packages/rules/package.json"), "utf8")).version;
const inRules = /studies\/76-continuo\/kairotic\/(rules|tonal|soft|functions|continuo|bits|tension)\.mjs$/;

const loadRules = `const places = ["../../rules@${RULES}/dist/", "../rules/", "../../rules/assets/"];
export async function fromRules(file) {
  let last = null;
  for (const at of places) try { return await import(new URL(at + file, import.meta.url).href); } catch (e) { last = e; }
  throw new Error("@kairotic/cac: @kairotic/rules's " + file + " not found (" + (last && last.message) + ")");
}`;

const plugin = (studies) => ({ name: "kairotic", setup(b) {
  b.onResolve({ filter: /.*/ }, (a) => {
    if (a.path === "kairotic:rules") return { path: "rules", namespace: "kairotic" };
    if (a.path.endsWith("_shared/packages.mjs")) return { path: "packages", namespace: "kairotic" };
    if (a.path.endsWith("squint-core.mjs")) return { path: "squint", namespace: "kairotic" };
    if (a.kind === "entry-point" || !a.path.startsWith(".")) return null;
    const file = fileURLToPath(new URL(a.path, "file://" + a.resolveDir + "/")), m = file.match(inRules);
    return m ? { path: m[1] + ".mjs", namespace: "rules" } : { path: file };
  });
  b.onLoad({ filter: /.*/, namespace: "kairotic" }, ({ path }) => {
    if (path === "rules") return { contents: loadRules };
    if (path === "packages") return { contents: `import { fromRules } from "kairotic:rules";
export async function load(pkg, file) { if (pkg !== "rules") throw new Error("no " + pkg + " here"); return fromRules(file); }` };
    // Squint's runtime: the functions the engines' compiled code names, all of them
    const names = new Set();
    let head = "";
    for (const s of studies) {
      const text = readFileSync(at(`studies/${s}/kairotic/squint-core.mjs`), "utf8");
      head = text.slice(0, text.indexOf("export const {"));
      for (const n of text.match(/export const \{([^}]*)\}/)[1].split(",")) names.add(n.trim());
    }
    return { contents: head + `export const { ${[...names].sort().join(", ")} } = m;` };
  });
  // Studies 94 and 97 read their data (figures and sharings, Study 93's moulds; steps and basses; Reger's modulations, for how often a chord is in which inversion) from EDN beside them: written in, as text
  b.onLoad({ filter: /(94-figured-bass|95-modulation|97-own-melody)\/kairotic\/\w+\.mjs$/ }, ({ path }) => ({ contents: readFileSync(path, "utf8")
    .replace(/readText\(\(new URL\("([^"]+\.edn)", import\.meta\.url\)\)\)/g, (_, edn) => `(${JSON.stringify(readFileSync(new URL(edn, "file://" + path), "utf8"))})`) }));
  // a module of @kairotic/rules: its exports, by name, from the module loaded
  b.onLoad({ filter: /.*/, namespace: "rules" }, async ({ path }) => {
    const names = Object.keys(await import(new URL(`packages/rules/assets/${path}`, root))).filter((n) => n !== "default");
    return { contents: `import { fromRules } from "kairotic:rules";
export const { ${names.join(", ")} } = await fromRules(${JSON.stringify(path)});` };
  });
} });

const check = process.argv.includes("--check"); let stale = 0;
for (const { file, entry, studies, from, tables } of BUNDLES) {
const out = at(`packages/cac/assets/${file}`);
const r = await build({ entryPoints: [at(`packages/cac/tools/${entry}`)], bundle: true, format: "esm", target: "es2022", write: false,
  legalComments: "none", external: ["squint-cljs/core.js", "node:*"], charset: "utf8", absWorkingDir: at("."), plugins: [plugin(studies)],
  banner: { js: `// SPDX-License-Identifier: MPL-2.0
// GENERATED by packages/cac/tools/elaboration.mjs from ${from}: do not edit; edit the
// studies' engines and bundle again. ${tables}` } });
const text = r.outputFiles[0].text;
if (check) {
  const ok = existsSync(out) && readFileSync(out, "utf8") === text; if (!ok) stale++;
  console.log(ok ? `✓ packages/cac/assets/${file} is what the studies bundle to` : `✗ packages/cac/assets/${file} is stale: node packages/cac/tools/elaboration.mjs`);
} else { writeFileSync(out, text); console.log(`${file}: ${Math.round(text.length / 1024)} KB`); }
}
process.exit(stale ? 1 : 0);
