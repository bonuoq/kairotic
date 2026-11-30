// SPDX-License-Identifier: MPL-2.0
// Writes docs/reference.md from the help of the built app: node tests/reference.mjs [url]
// (the app evaluates (reference-md); see .github/workflows/reference.yml)
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";

const url = process.argv[2] || "http://localhost:8000/?embed";
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(url);
await page.waitForFunction(() => {
  try { return typeof scittle !== "undefined" && scittle.core.eval_string("(in-ns 'user) (fn? reference-md)") === true; }
  catch (_) { return false; }
}, null, { timeout: 90000 });
// The classes of the official packages show their own help only once their package is in the work: bring them
// all, so the reference has every class (knob, midiin, share, render, shift~… and not only those whose help the
// core keeps). A package that does not arrive in time is left out, not waited for forever.
await page.evaluate(() => scittle.core.eval_string("(in-ns 'user) (doseq [[n _] kairotic.library/packages] (add-package! n)) :ok"));
const brought = await page.waitForFunction(() => {
  try {
    return scittle.core.eval_string("(in-ns 'user) (every? kairotic.components/lookup (mapcat :classes (vals kairotic.library/packages)))") === true;
  } catch (_) { return false; }
}, null, { timeout: 120000 }).then(() => true, () => false);
if (!brought) {
  const missing = await page.evaluate(() => String(scittle.core.eval_string(
    "(in-ns 'user) (pr-str (vec (remove kairotic.components/lookup (mapcat :classes (vals kairotic.library/packages)))))")));
  console.log("not every package arrived; left out:", missing);
}
const md = await page.evaluate(() => String(scittle.core.eval_string("(in-ns 'user) (reference-md)")));
await browser.close();
writeFileSync("docs/reference.md", md);
console.log("docs/reference.md:", md.length, "characters");
