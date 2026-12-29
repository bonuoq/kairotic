// SPDX-License-Identifier: MPL-2.0
// Runs the test pages of the studies (studies/*/tests/*.html: the ones that leave window.kairoticResults)
// in a headless Chromium: node tests/studies.mjs [base-url] [part/of] [study…]
// 1/2 runs one page of each two and 2/2 the others, so that two machines can share them (studies.yml).
// With OSC_RELAY=ws://localhost:8765/osc and SIGNAL_RELAY=ws://localhost:8765/signal the pages that need a
// relay run too (see studies.yml).
// The repository must be served at base-url (http://localhost:8000/ by default).
import { chromium } from "playwright";
import { readdirSync, existsSync } from "node:fs";

const base = (process.argv[2] || "http://localhost:8000/").replace(/\/?$/, "/");
const args = process.argv.slice(3), share = args.find((a) => /^\d+\/\d+$/.test(a)), [part, of] = (share || "1/1").split("/").map(Number), only = args.filter((a) => a !== share);
if (part < 1 || part > of) throw new Error(`${share} is not a part of them`);
const pages = readdirSync("studies").filter((s) => !only.length || only.some((o) => s.includes(o))).sort()
  .flatMap((s) => existsSync(`studies/${s}/tests`)
    ? readdirSync(`studies/${s}/tests`).filter((f) => f.endsWith(".html")).sort().map((f) => `studies/${s}/tests/${f}`)
    : [])
  .filter((_, i) => i % of === part - 1);

// WebRTC between two pages of one machine: their real local addresses, not mDNS names a container can't resolve
// and a fake microphone and camera, allowed without asking (Study 36)
const browser = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns", "--autoplay-policy=no-user-gesture-required",
                                               "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
let total = 0, failed = 0;
for (const path of pages) {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e.message || e)));
  // OSC_RELAY: a relay with the OSC bridge running, for the pages that need one (they skip without it)
  // SIGNAL_RELAY: a relay's rooms (/signal), for the pages that open WebRTC channels between them
  const q = new URLSearchParams();
  if (process.env.OSC_RELAY) q.set("relay", process.env.OSC_RELAY);
  if (process.env.SIGNAL_RELAY) q.set("signal", process.env.SIGNAL_RELAY);
  await page.goto(base + path + (q.size ? "?" + q : ""));
  // (a page that compiles Faust from the CDN, as Study 49 does, may take longer; Study 76's kernel tests take about
  // 2 minutes on a fast machine, more on a hosted runner)
  const r = await page.waitForFunction(() => window.kairoticResults, null, { timeout: 300000 })
    .then((h) => h.jsonValue()).catch(() => ({ total: 0, failed: ["no results within 300 s"] }));
  total += r.total; failed += r.failed.length;
  console.log(`${r.failed.length ? "✗" : "✓"} ${path}: ${r.skipped ? "skipped" : `${r.total - r.failed.length} / ${r.total}`}`);
  for (const f of r.failed) console.log(`    ✗ ${f}`);
  for (const e of errors) console.log(`    error: ${e}`);
  await page.close();
}
await browser.close();
console.log(`\n${total - failed} / ${total} pass`);
process.exit(failed || !total ? 1 : 0);
