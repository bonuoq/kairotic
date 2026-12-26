// SPDX-License-Identifier: MPL-2.0
// Makes the example works by using the app, step by step, and saves each as a .kairotic with its whole history (#382):
//   node site/build.mjs && node examples/works/make.mjs out-folder [canon …]
// Between one step and the next, the clock of the page goes on as a person's would; nothing is waited for.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { hands } from "./hands.mjs";

const WORKS = ["canon", "answer", "free-to-written", "tresillo", "drone", "wind", "second-voice", "keys", "one-round"];
const [out, ...only] = process.argv.slice(2);
if (!out) { console.error("node examples/works/make.mjs OUT [work …]"); process.exit(2); }
mkdirSync(out, { recursive: true });

// the site as built, in UTF-8
const SITE = fileURLToPath(new URL("../../_site", import.meta.url));
const TYPES = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer((req, res) => {
  let f = join(SITE, normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)));
  if (f.endsWith("/")) f += "index.html";
  try {
    const b = readFileSync(f), t = TYPES[extname(f)] || "text/plain";
    res.writeHead(200, { "content-type": t === "application/wasm" ? t : `${t}; charset=utf-8` }); res.end(b);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
for (const id of only.length ? only : WORKS) {
  const { default: work } = await import(`./${id}.mjs`);
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
  await page.addInitScript(() => { const now = Date.now.bind(Date); let ahead = 0; Date.now = () => now() + ahead; window.__later = (ms) => { ahead += ms; }; });
  page.on("pageerror", (e) => console.error("page:", e.message));
  await page.goto(new URL("?peer=off", url).href);
  const h = hands(page), w = {};
  await h.until("(some? (resolve 'tx-log))", (x) => x === "true", "the app did not load");
  await page.waitForTimeout(2500);
  await h.cljs(`(open-work! :local "example-${id}" ${JSON.stringify(work.title.en)})`);
  await h.until("(:mode @hist)", (x) => x === ":local", "no local work open");
  await page.waitForTimeout(800);
  await h.cljs("(dismiss-welcome!)");
  try {
    for (const [i, step] of work.steps.entries()) {
      await step.do(h, w);
      // a pause that is always the same for each step, longer after listening
      await page.evaluate((ms) => window.__later(ms), 4000 + ((i * 7919) % 17) * 1000);
      if (process.env.SHOW) console.log(i, step.en);
    }
  } catch (e) { await page.screenshot({ path: join(out, `${id}-error.png`) }); throw e; }
  const b64 = await page.evaluate(async () => {
    const b = await scittle.core.eval_string("(in-ns 'user) (export-bytes {:anonymous true})");
    let s = ""; for (const x of b) s += String.fromCharCode(x); return btoa(s);
  });
  writeFileSync(join(out, `${id}.kairotic`), Buffer.from(b64, "base64"));
  await page.screenshot({ path: join(out, `${id}.png`) });
  console.log(resolve(out, `${id}.kairotic`), await h.cljs("(frequencies (map :type (tx-log)))"));
  if (process.env.SHOW) console.log(await h.cljs("(mapv (juxt :type :via :event) (tx-log))"), await h.cljs("(patch->code (current))"));
  await page.close();
}
await browser.close();
server.close();
