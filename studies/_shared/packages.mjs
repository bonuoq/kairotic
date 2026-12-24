// SPDX-License-Identifier: MPL-2.0
// Kairotic · studies · a module of an official package, as it is now (discussion #416): a study that loads it here,
// instead of keeping its own copy in kairotic/, runs on the package's current code, and is changed by what changes
// it. Tried in order: the copy Kairotic Pages serves (kairotic/packages/<name>/, site/build.mjs) and the repository's
// (packages/<name>/assets/), as the studies' tests serve it and Node reads it.
//
//   const { lexicon } = await load("rules", "bits.mjs");
//
// The studies kept a snapshot until now; the one before this change is in the history. Code that lives only in a
// study stays in its kairotic/ until it moves into a package.

const places = (pkg, file) => [`../../kairotic/packages/${pkg}/${file}`, `../../packages/${pkg}/assets/${file}`];

/** Promise of the module `file` of @kairotic/`pkg`, from the first place that has it. */
export async function load(pkg, file) {
  let last = null;
  for (const at of places(pkg, file)) {
    try { return await import(new URL(at, import.meta.url).href); } catch (e) { last = e; }
  }
  throw new Error(`studies/_shared/packages.mjs: @kairotic/${pkg}'s ${file} not found (${last && last.message})`);
}
