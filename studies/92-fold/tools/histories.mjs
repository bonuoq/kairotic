// SPDX-License-Identifier: MPL-2.0
// Study 92 · writes histories.edn: the histories of the example works (examples/works) and of the tutorials, each
// change as the app tells it (kairotic/reader.cljs).
//   node site/build.mjs && node examples/works/make.mjs OUT
//   node studies/92-fold/tools/histories.mjs OUT [site-url]      (http://localhost:8000/, where _site is served)
import { chromium } from "playwright";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const [out, site = "http://localhost:8000/"] = process.argv.slice(2);
if (!out) { console.error("node studies/92-fold/tools/histories.mjs OUT [site-url]"); process.exit(2); }
const reader = readFileSync(new URL("../kairotic/reader.cljs", import.meta.url), "utf8");
const browser = await chromium.launch();

/** The app in a page of its own, ready. */
async function app() {
  const page = await browser.newPage();
  await page.goto(site + "?peer=off");
  await page.waitForFunction(() => { try { return scittle.core.eval_string("(in-ns 'user) (some? (resolve 'tx-datoms))"); } catch { return false; } }, null, { timeout: 60000 });
  await page.waitForTimeout(1000);
  return page;
}
const cljs = (page, s) => page.evaluate((s) => scittle.core.eval_string(`(in-ns 'user) ${s}`), s);
const history = (page) => page.evaluate((s) => scittle.core.eval_string(s), reader);

const works = readdirSync(out).filter((f) => f.endsWith(".kairotic")).sort().map((f) => async (page) => {
  await page.evaluate(async (a) => { window.__work = new Uint8Array(a); await scittle.core.eval_string("(in-ns 'user) (open-work-bytes! js/window.__work \"w\")"); }, [...readFileSync(`${out}/${f}`)]);
  await page.waitForFunction(() => scittle.core.eval_string("(in-ns 'user) (some? (seq (tx-log)))"));
  return ["work", f.replace(".kairotic", ""), await history(page)];
});
const first = await app();
await cljs(first, "(load-tutorials!)");
await first.waitForFunction(() => scittle.core.eval_string("(in-ns 'user) (sequential? @tutorials)"));
const ids = JSON.parse(await cljs(first, "(js/JSON.stringify (clj->js (map :id @tutorials)))"));
await first.close();
const tutorials = ids.map((id) => async (page) => {
  await cljs(page, "(load-tutorials!)");
  await page.waitForFunction(() => scittle.core.eval_string("(in-ns 'user) (sequential? @tutorials)"));
  await cljs(page, `(open-tutorial! ${JSON.stringify(id)})`);
  await page.waitForFunction(() => scittle.core.eval_string("(in-ns 'user) (some? @lesson)"));
  return ["tutorial", id, await history(page)];
});

const jobs = [...works, ...tutorials], done = [];
await Promise.all([0, 1, 2, 3].map(async () => {
  for (let j; (j = jobs.shift());) {
    const page = await app();
    try { done.push(await j(page)); } catch (e) { console.error(String(e.message || e).slice(0, 300)); }
    await page.close();
  }
}));
await browser.close();
const kept = done.filter(([, , h]) => h && h !== "[]").sort((a, b) => (b[0] + a[1] < a[0] + b[1] ? -1 : 1));
writeFileSync(fileURLToPath(new URL("../histories.edn", import.meta.url)),
  ";; SPDX-License-Identifier: MPL-2.0\n;; Written by tools/histories.mjs: the histories of the example works and the tutorials, as the app tells them.\n[" +
  kept.map(([kind, id, h]) => `{:id ${JSON.stringify(id)} :kind :${kind}\n  :changes ${h}}`).join("\n ") + "]\n");
console.log(kept.map(([k, id, h]) => `${k} ${id} ${(h.match(/\{:i /g) || []).length}`).join("\n"));
