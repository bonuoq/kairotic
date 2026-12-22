// SPDX-License-Identifier: MPL-2.0
// Study 87 · step B: counts one Faust program against one worklet per box (tools/merge.html) in Chromium, and
// prints the table and the verdict by the rule fixed before counting: one program only if it saves at least 30 %
// of CPU with 4 boxes AND compiling 8 boxes again takes under 150 ms.
//   python3 -m http.server 8000   (in the repository's root)
//   node studies/87-synth/tools/merge.mjs http://localhost:8000/
import { chromium } from "playwright";

const base = process.argv[2] || "http://localhost:8000/";
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const rs = [];
for (const n of [2, 4, 8]) {   // a page of its own for each length (see merge.html)
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error("page error:", e.message));
  await page.goto(base + "studies/87-synth/tools/merge.html?n=" + n);
  await page.waitForFunction(() => window.mergeResults, null, { timeout: 600000 });
  rs.push(...(await page.evaluate(() => window.mergeResults)));
  await page.close();
}
await browser.close();

const f = (x, d = 1) => x.toFixed(d);
console.log("boxes | CPU per box (ms/10 s) | CPU one program | saving | compile one box | compile all | variant cell, worklets | cell, renderer | same sound (max diff)");
for (const r of rs)
  console.log([r.boxes, f(r.cpuSep), f(r.cpuOne), f(100 * r.saving, 0) + " %", f(r.compileBox), f(r.compileAll), f(r.cellSep), f(r.cellOne), r.maxDiff.toExponential(1)].join(" | "));
const four = rs.find((r) => r.boxes === 4), eight = rs.find((r) => r.boxes === 8);
const one = four.saving >= 0.3 && eight.compileAll < 150;
console.log("\nrule: one program if it saves ≥ 30 % of CPU with 4 boxes (" + f(100 * four.saving, 0) + " %) and compiling 8 boxes takes < 150 ms (" + f(eight.compileAll, 0) + " ms)");
console.log("verdict:", one ? "one Faust program" : "one worklet per box");
